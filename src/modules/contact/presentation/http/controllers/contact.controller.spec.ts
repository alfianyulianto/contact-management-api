import {Test, TestingModule} from "@nestjs/testing";
import {ContactController} from "./contact.controller";
import {CreateContactUseCase} from "../../../application/usecases/create.contact.use-case";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";

describe("ContactController", () => {
    let controller: ContactController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [ContactController],
            providers: [
                {
                    provide: CreateContactUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, input) => {
                            return Promise.resolve({
                                id: "test-id",
                                first_name: input.first_name,
                                last_name: input.last_name,
                                email: input.email,
                                phone: input.phone,
                                username: input.username,
                            });
                        }),
                    },
                },
            ],
        }).compile();

        controller = module.get<ContactController>(ContactController);
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    it("should be able to create a contact", async () => {
        const request = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.create(authUser, request)).resolves.toEqual({
            "message": "Success create a new contact",
            "data": {
                id: "test-id",
                first_name: "test",
                last_name: "test",
                email: "test@example.com",
                phone: "1234567890",
                username: "test",
            },
        });
    });
});
