import {UpdateUseCase} from "./update.use-case";
import {Test} from "@nestjs/testing";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import {AUTH_TOKENS} from "../../auth.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {UserAlreadyExistsExceptions} from "../../domain/exceptions/user-already-exists.exceptions";

describe("UpdateUseCase", () => {
    let updateUseCase: UpdateUseCase;

    beforeEach(async () => {
        const mockAuthRepository = {
            findOtherByUsername: jest.fn().mockImplementation((inputUsername: string) => {
                if (inputUsername === "existing") {
                    return Promise.resolve({username: "existing", name: "Existing User"});
                }
                return Promise.resolve(null);
            }),
            findByUsername: jest.fn().mockImplementation((username: string) => {
                if (username === "test") {
                    return Promise.resolve({username: "test", name: "Test User"});
                }
                return Promise.resolve(null);
            }),
            update: jest.fn().mockImplementation((username: string, user: AuthUser) => {
                return Promise.resolve(user);
            }),
        };

        const module = await Test.createTestingModule({
            providers: [
                UpdateUseCase,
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

        updateUseCase = module.get<UpdateUseCase>(UpdateUseCase);
    });
    it("should be defined", () => {
        expect(UpdateUseCase).toBeDefined();
    });

    it("should update a current authenticated user", async () => {
        const input = {
            username: "test",
            password: "test",
            name: "test",
        };

        await expect(updateUseCase.execute("test", input)).resolves.toEqual({
            username: "test",
            name: "test",
        });
    });

    it("should be rejected if username existing", async () => {
        const input = {
            username: "existing",
            name: "test",
        };

        await expect(updateUseCase.execute("test", input)).rejects.toThrow(UserAlreadyExistsExceptions);
    });

    it("should be rejected if user not found", async () => {
        const input = {
            username: "nonexistent",
            name: "test",
        };
        await expect(updateUseCase.execute("nonexistent", input)).rejects.toThrow("User with username nonexistent not found");
    });
});
