import {UpdateUseCase} from "./update.use-case";
import {Test} from "@nestjs/testing";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import {AUTH_TOKENS} from "../../auth.token";
import {ConsoleLogger} from "@nestjs/common";
import {UserAlreadyExistsExceptions} from "../../domain/exceptions/user-already-exists.exceptions";
import {CACHE_MANAGER} from "@nestjs/cache-manager";

describe("UpdateUseCase", () => {
    let updateUseCase: UpdateUseCase;
    let mockLogger: { warn: jest.Mock };
    let mockCacheManager: { set: jest.Mock };

    beforeEach(async () => {
        const mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                if (username === "test") {
                    return Promise.resolve({username: "test", name: "Test User"});
                } else if (username === "existing") {
                    return Promise.resolve({username: "existing", name: "Existing User"});
                }
                return Promise.resolve(null);
            }),
            update: jest.fn().mockImplementation((username: string, user: AuthUser) => {
                return Promise.resolve(user);
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        mockCacheManager = {
            set: jest.fn(),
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
                    useValue: mockLogger,
                },
                {
                    provide: CACHE_MANAGER,
                    useValue: mockCacheManager,
                },
            ],
        }).compile();

        updateUseCase = module.get<UpdateUseCase>(UpdateUseCase);
    });
    it("should be defined", () => {
        expect(UpdateUseCase).toBeDefined();
    });

    it("should update a current authenticated user", async () => {
        const authUser = AuthUser.create({
            username: "test",
            password: "Test123#",
            name: "test",
        });

        const input = {
            username: "test",
            password: "test",
            name: "test",
        };

        await expect(updateUseCase.execute(authUser, input)).resolves.toEqual({
            username: "test",
            name: "test",
        });

        expect(mockCacheManager.set).toHaveBeenCalledWith("access_token:test", {
            props: {
                username: "test",
                password: expect.any(String),
                name: "test",
            },
        }, 3600000);
    });

    it("should be rejected if input username existing", async () => {
        const authUser = AuthUser.create({
            username: "test",
            password: "Test123#",
            name: "test",
        });

        const input = {
            username: "existing",
            name: "test",
        };

        await expect(updateUseCase.execute(authUser, input)).rejects.toThrow(UserAlreadyExistsExceptions);
        expect(mockLogger.warn).toHaveBeenCalledWith("User with username existing already exists", "UpdateUseCase");
    });
});
