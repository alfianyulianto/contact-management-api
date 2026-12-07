import {AuthExceptionFilterFilter} from "./auth-exception.filter.filter";
import {Test, TestingModule} from "@nestjs/testing";
import {ArgumentsHost, ConsoleLogger, HttpStatus, UnauthorizedException} from "@nestjs/common";

describe("AuthExceptionFilterFilter", () => {
    let filter: AuthExceptionFilterFilter;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [AuthExceptionFilterFilter, ConsoleLogger],
        }).compile();

        filter = module.get<AuthExceptionFilterFilter>(AuthExceptionFilterFilter);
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
            message: "Unauthorized",
        });
    });
});
