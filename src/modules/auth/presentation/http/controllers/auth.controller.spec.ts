import {Test, TestingModule} from "@nestjs/testing";
import {AuthController} from "./auth.controller";
import {RegisterUseCase} from "../../../application/usecases/register.use-case";
import {RegisterResponse} from "../../../application/dtos/register.dto";

describe("AuthController", () => {
    let controller: AuthController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AuthController],
            providers: [
                RegisterUseCase,
                {
                    provide: RegisterUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((input): Promise<RegisterResponse> => {
                            return Promise.resolve({
                                username: input.username,
                                name: input.name,
                            });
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
        const input = {
            username: "testnew",
            password: "testnew",
            confirm_password: "testnew",
            name: "testnew",
        };

        await expect(controller.register(input)).resolves.toEqual({
            "message": "Success register new user",
            "data": {
                username: "testnew",
                name: "testnew",
            },
        });
    });
});

