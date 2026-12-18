import {Test, TestingModule} from "@nestjs/testing";
import {ArgumentsHost, ConsoleLogger, HttpStatus, UnauthorizedException} from "@nestjs/common";
import {AuthExceptionFilter} from "./auth-exception.filter";
import {AuthenticationError} from "@nestjs/authentication";

describe("AuthExceptionFilterFilter", () => {
    let filter: AuthExceptionFilter;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [AuthExceptionFilter, ConsoleLogger],
        }).compile();

        filter = module.get<AuthExceptionFilter>(AuthExceptionFilter);
    });
    it("should be defined", () => {
        expect(filter).toBeDefined();
    });

    it("should handle authentication exceptions", () => {
        const mockException = new UnauthorizedException("Unauthorized access");
        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Unauthorized access",
        });
    });

    it("should handle authentication errors with cause", () => {
        const mockException = new UnauthorizedException("Unauthorized access", {
            cause: new AuthenticationError("Authentication failed"),
        });
        const mockHost = {
            switchToHttp: jest.fn().mockReturnValue({
                getResponse: jest.fn().mockReturnValue({
                    status: jest.fn().mockReturnThis(),
                    json: jest.fn(),
                }),
            }),
        } as unknown as ArgumentsHost;

        filter.catch(mockException, mockHost);

        expect(mockHost.switchToHttp).toHaveBeenCalled();
        expect(mockHost.switchToHttp().getResponse().status).toHaveBeenCalledWith(HttpStatus.UNAUTHORIZED);
        expect(mockHost.switchToHttp().getResponse().json).toHaveBeenCalledWith({
            message: "Unauthorized",
        });
    });
});
