import {Controller, Get, HttpStatus, INestApplication, Param} from "@nestjs/common";
import {Test, TestingModule} from "@nestjs/testing";
import request from "supertest";
import {App} from "supertest/types";
import {PrismaClientExceptionFilter} from "../src/common/filters/prisma-client-exception.filter";
import {PrismaClientKnownRequestError} from "../generated/prisma/internal/prismaNamespace";

const PRISMA_ERROR_MESSAGES: Record<string, string> = {
    P2000: "The provided value for the column is too long for the column's type.",
    P2002: "Unique constraint failed on the fields: (`email`)",
    P2025: "An operation failed because it depends on one or more records that were required but not found.",
};

@Controller("test-prisma-errors")
class PrismaErrorTestController {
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

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            controllers: [PrismaErrorTestController],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalFilters(new PrismaClientExceptionFilter());
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it.each([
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
