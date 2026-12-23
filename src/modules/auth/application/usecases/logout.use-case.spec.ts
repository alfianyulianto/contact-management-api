import {LogoutUseCase} from "./logout.use-case";
import {Test, TestingModule} from "@nestjs/testing";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {AuthUser} from "../../domain/entities/auth-user.entity";

describe("LogoutUseCase", () => {
    let logoutUseCase: LogoutUseCase;

    beforeEach(async () => {
        const mockCacheManager = {
            del: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LogoutUseCase,
                {
                    provide: ConsoleLogger,
                    useClass: WinstonService,
                },
                {
                    provide: CACHE_MANAGER,
                    useValue: mockCacheManager,
                },
            ],
        }).compile();

        logoutUseCase = module.get<LogoutUseCase>(LogoutUseCase);
    });

    it("should be defined", () => {
        expect(LogoutUseCase).toBeDefined();
    });

    it("should be able to logout a user", async () => {
        const authUser = AuthUser.create({
            username: "test",
            password: "Test123#",
            name: "test",
        });
        await expect(logoutUseCase.execute(authUser)).resolves.toBeUndefined();
    });
});
