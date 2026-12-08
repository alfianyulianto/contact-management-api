import {Test, TestingModule} from "@nestjs/testing";
import {AuthController} from "./auth.controller";
import {RegisterUseCase} from "../../../application/usecases/register.use-case";
import {UserResponse} from "../../../application/dtos/user.dto";
import {UpdateUseCase} from "../../../application/usecases/update.use-case";
import {LoginUseCase} from "../../../application/usecases/login-use-case";
import {AuthUser} from "../../../domain/entities/auth-user.entity";
import {LogoutUseCase} from "../../../application/usecases/logout.use-case";

describe("AuthController", () => {
    let controller: AuthController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                {
                    provide: RegisterUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((input): Promise<UserResponse> => {
                            return Promise.resolve({
                                username: input.username,
                                name: input.name,
                            });
                        }),
                    },
                },
                {
                    provide: LoginUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, password): Promise<{
                            access_token: string
                        }> => {
                            return Promise.resolve({
                                access_token: "test-access-token",
                            });
                        }),
                    },
                },
                {
                    provide: UpdateUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, input): Promise<UserResponse> => {
                            return Promise.resolve({
                                username: input.username,
                                name: input.name,
                            });
                        }),
                    },
                },
                {
                    provide: LogoutUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username): Promise<void> => {
                            return Promise.resolve();
                        }),
                    },
                },
            ],
        }).compile();

        controller = module.get<AuthController>(AuthController);
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    it("should register a new user", async () => {
        const request = {
            username: "testnew",
            password: "testnew",
            confirm_password: "testnew",
            name: "testnew",
        };

        await expect(controller.register(request)).resolves.toEqual({
            "message": "Success register a new user",
            "data": {
                username: "testnew",
                name: "testnew",
            },
        });
    });

    it("should be able to login", async () => {
        const request = {
            username: "test",
            password: "test",
        };

        await expect(controller.login(request)).resolves.toEqual({
            message: "Success login user",
            data: {
                access_token: "test-access-token",
            },
        });
    });

    it("should be able to get current authenticated user", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});
        await expect(controller.current(authUser)).resolves.toEqual({
            message: "Success get current authenticated user",
            data: {
                username: "test",
                name: "test",
            },
        });
    });

    it("should be able to update current authenticated user", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});
        const request = {
            username: "test",
            name: "test",
        };

        await expect(controller.update(authUser, request)).resolves.toEqual({
            message: "Success update current authenticated user",
            data: {
                username: "test",
                name: "test",
            },
        });
    });

    it("should be able to logout", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.logout(authUser)).resolves.toBeUndefined();
    });
});
