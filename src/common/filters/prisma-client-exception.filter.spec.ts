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
});
