import {LoginUseCase} from "./login-use-case";
import {Test, TestingModule} from "@nestjs/testing";
import {AUTH_TOKENS} from "../../auth.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {TokenService} from "@nestjs/authentication";
import bcrypt from "bcrypt";

describe("LoginUseCase", () => {
    let loginUseCase: LoginUseCase;

    beforeEach(async () => {
        const mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation(async (username) => {
                if (username === "test") {
                    return Promise.resolve({
                        username: "test",
                        password: await bcrypt.hash("test", 10),
                        name: "test",
                    });
                }
                return Promise.resolve(null);
            }),
        };

        const mockTokenService = {
            issue: jest.fn().mockImplementation((username, options): Promise<{
                accessToken: string,
            }> => {
                return Promise.resolve({
                    accessToken: "test-access-token",
                });
            }),
        };

        const mockCacheManager = {
            set: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                LoginUseCase,
                {
                    provide: AUTH_TOKENS.AUTH_REPOSITORY,
                    useValue: mockAuthRepository,
                },
                {
                    provide: TokenService,
                    useValue: mockTokenService,
                },
                {
                    provide: ConsoleLogger,
                    useClass: WinstonService,
                },
                {
                    provide: "CACHE_MANAGER",
                    useValue: mockCacheManager,
                },
            ],
        }).compile();

        loginUseCase = module.get<LoginUseCase>(LoginUseCase);
    });
    it("should be defined", () => {
        expect(LoginUseCase).toBeDefined();
    });

    it("should be able to login with valid credentials", async () => {
        const input = {
            username: "test",
            password: "test",
        };

        await expect(loginUseCase.execute(input)).resolves.toBeTruthy();
    });

    it("should be rejected with invalid credentials", async () => {
        const input = {
            username: "test",
            password: "invalid",
        };

        await expect(loginUseCase.execute(input)).rejects.toThrow();
    });

    it("should be rejected if the user is not found", async () => {
        const input = {
            username: "nonexistent",
            password: "test",
        };

        await expect(loginUseCase.execute(input)).rejects.toThrow();
    });
});
