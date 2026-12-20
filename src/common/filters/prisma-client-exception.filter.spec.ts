import {PrismaClientExceptionFilter} from "./prisma-client-exception.filter";
import {ArgumentsHost, ConsoleLogger, HttpStatus} from "@nestjs/common";
import {
    PrismaClientInitializationError,
    PrismaClientKnownRequestError,
    PrismaClientValidationError,
} from "../../../generated/prisma/internal/prismaNamespace";
import {Test, TestingModule} from "@nestjs/testing";

describe("PrismaClientExceptionFilter", () => {
    let filter: PrismaClientExceptionFilter;
    let mockLogger: { setContext: jest.Mock; log: jest.Mock; warn: jest.Mock; error: jest.Mock };
    let mockHost: ArgumentsHost;

    beforeAll(async () => {
        mockLogger = {
            setContext: jest.fn(),
            log: jest.fn(),
            warn: jest.fn(),
            error: jest.fn(),
        };

        mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                PrismaClientExceptionFilter,
                {
                    provide: ConsoleLogger,
                    useValue: mockLogger,
                },
            ],
        }).compile();

        filter = module.get<PrismaClientExceptionFilter>(PrismaClientExceptionFilter);
    });
    it("should be defined", () => {
        expect(filter).toBeDefined();
    });

    it("should handle PrismaClientInitializationError", () => {
        const exception = new PrismaClientInitializationError("Prisma Client initialization error", "7.0.0");

        filter.catch(exception, mockHost);
        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(HttpStatus.SERVICE_UNAVAILABLE);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Database unavailable",
        });
        expect(mockLogger.error).toHaveBeenCalledWith(
            `Prisma Client initialization error: ${exception.message}`,
            exception.stack,
            PrismaClientInitializationError.name,
        );
    });

    it("should handle PrismaClientValidationError", () => {
        const exception = new PrismaClientValidationError("Prisma Client validation error", {
            clientVersion: "7.0.0",
        });

        filter.catch(exception, mockHost);
        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(HttpStatus.BAD_REQUEST);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Invalid database request parameters",
        });
        expect(mockLogger.warn).toHaveBeenCalledWith(
            `Prisma Client validation error: ${exception.message}`,
            {
                stack: exception.stack,
                context: PrismaClientValidationError.name,
            },
        );
    });

    it.each([
        {
            name: "PrismaClientKnownRequestError with code P1000",
            exception: new PrismaClientKnownRequestError("Authentication failed against database server", {
                code: "P1000",
                clientVersion: "7.0.0",
            }),
        },
        {
            name: "PrismaClientKnownRequestError with code P1001",
            exception: new PrismaClientKnownRequestError("Database server is not reachable", {
                code: "P1001",
                clientVersion: "7.0.0",
            }),
        },
        {
            name: "PrismaClientKnownRequestError with code P1002",
            exception: new PrismaClientKnownRequestError("Database connection timed out", {
                code: "P1002",
                clientVersion: "7.0.0",
            }),
        },
        {
            name: "PrismaClientKnownRequestError with code P1010",
            exception: new PrismaClientKnownRequestError("Database connection was closed", {
                code: "P1010",
                clientVersion: "7.0.0",
            }),
        },
    ])("should handle $name", ({exception}) => {
        filter.catch(exception, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(HttpStatus.INTERNAL_SERVER_ERROR);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Database connection error",
        });
        expect(mockLogger.error).toHaveBeenCalledWith(`Database connection error: ${exception.message}`, exception.stack);
    });

    it("should handle PrismaClientKnownRequestError with code P2000", () => {
        const exception = new PrismaClientKnownRequestError("Value for the column too long", {
            code: "P2000",
            clientVersion: "7.0.0",
        });

        filter.catch(exception, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(400);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: exception.message,
        });
        expect(mockLogger.warn).toHaveBeenCalledWith(`Validation error: ${exception.message}`, exception.stack);
    });

    it.each([
        {
            name: "PrismaClientKnownRequestError with code P2002",
            exception: new PrismaClientKnownRequestError("Unique constraint failed on the fields: (`email`)", {
                code: "P2002",
                clientVersion: "7.0.0",
            }),
        },
        {
            name: "PrismaClientKnownRequestError with code P2003",
            exception: new PrismaClientKnownRequestError("Foreign key constraint failed on the field: `userId`", {
                code: "P2003",
                clientVersion: "7.0.0",
            }),
        },
        {
            name: "PrismaClientKnownRequestError with code P2004",
            exception: new PrismaClientKnownRequestError("A constraint failed on the database", {
                code: "P2004",
                clientVersion: "7.0.0",
            }),
        },
    ])("should handle $name", ({exception}) => {

        filter.catch(exception, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(409);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: exception.message,
        });
        expect(mockLogger.warn).toHaveBeenCalledWith(`Validation error: ${exception.message}`, exception.stack);
    });

    it("should handle PrismaClientKnownRequestError with exception code P2025", () => {
        const exception = new PrismaClientKnownRequestError("An operation failed because it depends on one or more records that were required but not found", {
            code: "P2025",
            clientVersion: "7.0.0",
        });

        filter.catch(exception, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(404);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: exception.message,
        });
        expect(mockLogger.warn).toHaveBeenCalledWith(`Record not found: ${exception.message}`, exception.stack);
    });

    it("should handle Prisma Client exception default case", () => {
        const mockException = new PrismaClientKnownRequestError("An unexpected error occurred", {
            code: "P9999",
            clientVersion: "7.0.0",
        });

        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(500);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Internal server error",
        });
        expect(mockLogger.error).toHaveBeenCalledWith(`Unhandled Prisma Client exception: ${mockException.message}`, mockException.stack);
    });
});
