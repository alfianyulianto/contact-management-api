import {Controller, Get, HttpStatus, INestApplication, Param} from "@nestjs/common";
import {Test, TestingModule} from "@nestjs/testing";
import request from "supertest";
import {App} from "supertest/types";
import {PrismaClientExceptionFilter} from "../src/common/filters/prisma-client-exception.filter";
import {
    PrismaClientInitializationError,
    PrismaClientKnownRequestError,
    PrismaClientValidationError,
} from "../generated/prisma/internal/prismaNamespace";
import {WinstonService} from "../src/shared/infrastructure/logging/winston/winston.service";

const PRISMA_ERROR_MESSAGES: Record<string, string> = {
    P1000: "Database connection error",
    P1001: "Database connection error",
    P1002: "Database connection error",
    P1010: "Database connection error",
    P2000: "The provided value for the column is too long for the column's type.",
    P2002: "Unique constraint failed on the fields: (`email`)",
    P2025: "An operation failed because it depends on one or more records that were required but not found.",
};

@Controller("test-prisma-errors")
class PrismaErrorTestController {
    @Get("initialization")
    throwInitializationError(): never {
        throw new PrismaClientInitializationError(
            "Prisma Client initialization error",
            "7.0.0",
        );
    }

    @Get("validation")
    throwValidationError(): never {
        throw new PrismaClientValidationError("Prisma Client validation error", {
            clientVersion: "7.0.0",
        });
    }

    @Get(":code")
    throwPrismaError(@Param("code") code: string): never {
        const message = PRISMA_ERROR_MESSAGES[code] ?? "Unexpected Prisma error";
        throw new PrismaClientKnownRequestError(message, {
            code,
            clientVersion: "7.0.0",
        });
    }
}

describe("PrismaClientExceptionFilter (e2e)", () => {
    let app: INestApplication<App>;
    let logger: WinstonService;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            controllers: [PrismaErrorTestController],
            providers: [WinstonService],
        }).compile();

        app = moduleFixture.createNestApplication();

        logger = app.get(WinstonService);

        app.useGlobalFilters(new PrismaClientExceptionFilter(logger));

        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });


    it("should return 503 when Prisma throws PrismaClientInitializationError", async () => {
        const errorSpy = jest.spyOn(logger, "error");

        try {
            const response = await request(app.getHttpServer()).get(
                "/test-prisma-errors/initialization",
            );

            expect(response.statusCode).toBe(HttpStatus.SERVICE_UNAVAILABLE);
            expect(response.body).toEqual({
                message: "Database unavailable",
            });
            expect(errorSpy).toHaveBeenCalledWith(
                "Prisma Client initialization error: Prisma Client initialization error",
                expect.any(String),
                PrismaClientInitializationError.name,
            );
        } finally {
            errorSpy.mockRestore();
        }
    });

    it("should return 400 when Prisma throws PrismaClientValidationError", async () => {
        const warnSpy = jest.spyOn(logger, "warn");

        try {
            const response = await request(app.getHttpServer()).get(
                "/test-prisma-errors/validation",
            );

            expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toEqual({
                message: "Invalid database request parameters",
            });
            expect(warnSpy).toHaveBeenCalledWith(
                "Prisma Client validation error: Prisma Client validation error",
                {
                    stack: expect.any(String),
                    context: PrismaClientValidationError.name,
                },
            );
        } finally {
            warnSpy.mockRestore();
        }
    });

    it.each([
        {
            code: "P1000",
            expectedStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            expectedMessage: PRISMA_ERROR_MESSAGES.P1000,
        },
        {
            code: "P1001",
            expectedStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            expectedMessage: PRISMA_ERROR_MESSAGES.P1001,
        },
        {
            code: "P1002",
            expectedStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            expectedMessage: PRISMA_ERROR_MESSAGES.P1002,
        },
        {
            code: "P1010",
            expectedStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            expectedMessage: PRISMA_ERROR_MESSAGES.P1010,
        },
        {
            code: "P2000",
            expectedStatus: HttpStatus.BAD_REQUEST,
            expectedMessage: PRISMA_ERROR_MESSAGES.P2000,
        },
        {
            code: "P2002",
            expectedStatus: HttpStatus.CONFLICT,
            expectedMessage: PRISMA_ERROR_MESSAGES.P2002,
        },
        {
            code: "P2025",
            expectedStatus: HttpStatus.NOT_FOUND,
            expectedMessage: PRISMA_ERROR_MESSAGES.P2025,
        },
        {
            code: "P9999",
            expectedStatus: HttpStatus.INTERNAL_SERVER_ERROR,
            expectedMessage: "Internal server error",
        },
    ])(
        "should return $expectedStatus when Prisma throws $code",
        async ({code, expectedStatus, expectedMessage}) => {
            const response = await request(app.getHttpServer()).get(
                `/test-prisma-errors/${code}`,
            );

            expect(response.statusCode).toBe(expectedStatus);
            expect(response.body).toEqual({
                message: expectedMessage,
            });
        },
    );
});
