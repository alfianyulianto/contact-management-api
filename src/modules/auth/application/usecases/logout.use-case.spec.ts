import {LogoutUseCase} from "./logout.use-case";
import {Test, TestingModule} from "@nestjs/testing";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";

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
        await expect(logoutUseCase.execute("test")).resolves.toBeUndefined();
    });
});
