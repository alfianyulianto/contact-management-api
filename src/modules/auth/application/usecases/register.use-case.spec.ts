import {RegisterUseCase} from "./register.use-case";
import {Test, TestingModule} from "@nestjs/testing";
import {AUTH_TOKENS} from "../../auth.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {AuthUser} from "../../domain/entities/auth-user.entity";

describe("RegisterUseCase", () => {
    let registerUseCase: RegisterUseCase;

    beforeEach(async () => {

        const mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                if (username === "test") {
                    return Promise.resolve({
                        username: "test",
                        password: "test",
                        name: "test",
                    });
                }
                return Promise.resolve(null);
            }),
            register: jest.fn().mockImplementation((user: AuthUser) => {
                return Promise.resolve(user);
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                RegisterUseCase,
                {
                    provide: AUTH_TOKENS.AUTH_REPOSITORY,
                    useValue: mockAuthRepository,
                },
                {
                    provide: ConsoleLogger,
                    useClass: WinstonService,
                },
            ],
        }).compile();

        registerUseCase = module.get<RegisterUseCase>(RegisterUseCase);
    });

    it("should be defined", () => {
        expect(registerUseCase).toBeDefined();
    });

    it("should register a new user", async () => {
        const input = {
            username: "testnew",
            password: "testnew",
            name: "testnew",
        };

        await expect(registerUseCase.execute(input)).resolves.toEqual({
            username: "testnew",
            name: "testnew",
        });
    });

    it("should not register a user with an existing username", async () => {
        const input = {
            username: "test",
            password: "test",
            name: "test",
        };

        await expect(registerUseCase.execute(input)).rejects.toThrow("User with username test already exists");
    });
});

