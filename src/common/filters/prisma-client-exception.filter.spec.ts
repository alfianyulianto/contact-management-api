import {PrismaClientExceptionFilter} from "./prisma-client-exception.filter";
import {ArgumentsHost} from "@nestjs/common";
import {PrismaClientKnownRequestError} from "../../../generated/prisma/internal/prismaNamespace";

describe("PrismaClientExceptionFilter", () => {
    it("should be defined", () => {
        expect(new PrismaClientExceptionFilter()).toBeDefined();
    });

    it("should handle Prisma Client exceptions", () => {
        const mockException = new PrismaClientKnownRequestError("Unique constraint failed on the fields: (`email`)", {
            code: "P2002",
            clientVersion: "7.0.0",
        });

        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        const filter = new PrismaClientExceptionFilter();
        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(409);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: mockException.message,
        });
    });

    it("should handle Prisma Client exceptions with exception code \"P2000\"", () => {
        const mockException = new PrismaClientKnownRequestError("Value not found for field : email", {
            code: "P2000",
            clientVersion: "7.0.0",
        });

        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        const filter = new PrismaClientExceptionFilter();
        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(400);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: mockException.message,
        });
    });

    it("should handle Prisma Client exceptions with exception code \"P2025\"", () => {
        const mockException = new PrismaClientKnownRequestError("An operation failed because it depends on one or more records that were required but not found", {
            code: "P2025",
            clientVersion: "7.0.0",
        });

        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        const filter = new PrismaClientExceptionFilter();
        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(404);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: mockException.message,
        });
    });

    it("should handle Prisma Client exception default case", () => {
        const mockException = new PrismaClientKnownRequestError("An unexpected error occurred", {
            code: "P9999",
            clientVersion: "7.0.0",
        });

        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        const filter = new PrismaClientExceptionFilter();
        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(500);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Internal server error",
        });
    });
});
