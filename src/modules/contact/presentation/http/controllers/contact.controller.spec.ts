import {Test, TestingModule} from "@nestjs/testing";
import {ContactController} from "./contact.controller";
import {CreateContactUseCase} from "../../../application/usecases/contact/create.contact.use-case";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";
import {GetContactUseCase} from "../../../application/usecases/contact/get.contact.use-case";
import {UpdateContactUseCase} from "../../../application/usecases/contact/update.contact.use-case";
import {DeleteContactUseCase} from "../../../application/usecases/contact/delete.contact.use-case";
import {SearchContactUseCase} from "../../../application/usecases/contact/search.contact.use-case";
import {ContactSearchFilter} from "../../../domain/projections/contact-search.projection";
import {UserNotFoundExceptions} from "../../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";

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
                            if (username === "test") {
                                return Promise.resolve({
                                    id: "test-id",
                                    first_name: input.first_name,
                                    last_name: input.last_name,
                                    email: input.email,
                                    phone: input.phone,
                                    username: input.username,
                                });
                            }
                            return Promise.reject(new UserNotFoundExceptions(username));
                        }),
                    },
                },
                {
                    provide: GetContactUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId) => {
                            if (username === "test" && contactId === "test-id") {
                                return Promise.resolve({
                                    id: "test-id",
                                    first_name: "test",
                                    last_name: "test",
                                    email: "test@example.com",
                                    phone: "1234567890",
                                    username: "test",
                                });
                            } else if (contactId !== "test-id") {
                                return Promise.reject(new ContactNotFoundException());
                            }
                            return Promise.reject(new UserNotFoundExceptions(username));
                        }),
                    },
                },
                {
                    provide: UpdateContactUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, input) => {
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
                {
                    provide: DeleteContactUseCase,
                    useValue: {
                        execute: jest.fn(),
                    },
                },
                {
                    provide: SearchContactUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, input: ContactSearchFilter) => {
                            return Promise.resolve({
                                data: [
                                    {
                                        id: "test-id",
                                        first_name: "test",
                                        last_name: "test",
                                        email: "test@example.com",
                                        phone: "1234567890",
                                        username: "test",
                                    },
                                ],
                                pagination: {
                                    current_page: input.page,
                                    per_page: input.per_page,
                                    total_item: 1,
                                    total_page: 1,
                                    has_next: false,
                                    has_prev: false,
                                },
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

    it("should be able to handle user not found exception in create a new contact", async () => {
        const request = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        const authUser: AuthUser = AuthUser.create({username: "not-exist", password: "test", name: "test"});

        await expect(controller.create(authUser, request)).rejects.toThrow(new UserNotFoundExceptions(authUser.username));
    });

    it("should be able to get detail of a contact", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.get(authUser, "test-id")).resolves.toEqual({
            "message": "Success get detail contact",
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

    it("should be able to handle user not found exception in get detail", () => {
        const authUser: AuthUser = AuthUser.create({username: "not-exist", password: "test", name: "test"});

        expect(controller.get(authUser, "test-id")).rejects.toThrow(new UserNotFoundExceptions(authUser.username));
    });

    it("should be able to handle contact not found exception in get detail", () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        expect(controller.get(authUser, "non-existent-id")).rejects.toThrow(new ContactNotFoundException());
        // expect(controller.get(authUser, "non-existent-id")).resolves.toEqual(
        //     {
        //         "data": {
        //             "email": "test@example.com",
        //             "first_name": "test",
        //             "id": "test-id",
        //             "last_name": "test",
        //             "phone": "1234567890",
        //             "username": "test",
        //         }, "message": "Success get detail contact",
        //     },
        // );
    });

    it("should be able to update contact", async () => {
        const request = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.update(authUser, "test-id", request)).resolves.toEqual({
            "message": "Success update contact",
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

    it("should be able to delete a contact", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.delete(authUser, "test-id")).resolves.toEqual({
            "message": "Success delete contact",
        });
    });

    it("should be able to search contacts", async () => {
        const request = {
            q: "test",
            order_by: "first_name",
            order_direction: "asc",
            page: 1,
            per_page: 10,
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.search(authUser, request)).resolves.toEqual({
            "message": "Success search contacts",
            "data": [
                {
                    id: "test-id",
                    first_name: "test",
                    last_name: "test",
                    email: "test@example.com",
                    phone: "1234567890",
                    username: "test",
                },
            ],
            "pagination": {
                "current_page": 1,
                "per_page": 10,
                "total_item": 1,
                "total_page": 1,
                "has_next": false,
                "has_prev": false,
            },
        });
    });
});
