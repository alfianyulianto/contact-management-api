import {Test, TestingModule} from "@nestjs/testing";
import {AddressController} from "./address.controller";
import {BulkCreateAddressUseCase} from "../../../application/usecases/address/bulk.create.address.use-case";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";
import {CreateAddressUseCase} from "../../../application/usecases/address/create.address.use-case";
import {ListAddressUseCase} from "../../../application/usecases/address/list.address.use-case";
import {GetAddressUseCase} from "../../../application/usecases/address/get.address.use-case";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";
import {UpdateAddressUseCase} from "../../../application/usecases/address/update.address.use-case";
import {DeleteAddressUseCase} from "../../../application/usecases/address/delete.address.use-case";
import {CreateAddressInput} from "../../../application/dtos/address.dto";

describe("AddressController", () => {
    let controller: AddressController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [AddressController],
            providers: [
                {
                    provide: BulkCreateAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, inputs: CreateAddressInput[]) => {
                            if (contactId === "test-contact-id") {
                                return Promise.resolve([
                                    ...inputs.map((input, index) => ({
                                        id: `test-address-id-${index + 1}`,
                                        contact_id: contactId,
                                        street: input.street,
                                        city: input.city,
                                        province: input.province,
                                        country: input.country,
                                        postal_code: input.postal_code,
                                    })),
                                ]);
                            }
                            return Promise.reject(new ContactNotFoundException());
                        }),
                    },
                },
                {
                    provide: CreateAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, input: CreateAddressInput) => {
                            if (contactId === "test-contact-id") {
                                return Promise.resolve({
                                    id: "test-address-id",
                                    contact_id: contactId,
                                    street: input.street,
                                    city: input.city,
                                    province: input.province,
                                    country: input.country,
                                    postal_code: input.postal_code,
                                });
                            }
                            return Promise.reject(new ContactNotFoundException());
                        }),
                    },
                },
                {
                    provide: ListAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId) => {
                            if (contactId === "test-contact-id-1") {
                                return Promise.resolve([
                                    {
                                        id: "test-address-id",
                                        contact_id: contactId,
                                        street: "123 Test St",
                                        city: "Test City",
                                        province: "Test Province",
                                        country: "Test Country",
                                        postal_code: "12345",
                                    },
                                ]);
                            } else if (contactId === "test-contact-id-2") {
                                return Promise.resolve([]);
                            }
                            return Promise.reject(new ContactNotFoundException());
                        }),
                    },
                },
                {
                    provide: GetAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, addressId) => {
                            if (contactId === "test-contact-id" && addressId === "test-address-id") {
                                return Promise.resolve({
                                    id: addressId,
                                    contact_id: contactId,
                                    street: "123 Test St",
                                    city: "Test City",
                                    province: "Test Province",
                                    country: "Test Country",
                                    postal_code: "12345",
                                });
                            } else if (contactId === "non-existent-contact") {
                                return Promise.reject(new ContactNotFoundException());
                            }
                            return Promise.reject(new AddressNotFoundException());
                        }),
                    },
                },
                {
                    provide: UpdateAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, addressId, input) => {
                            if (contactId === "test-contact-id" && addressId === "test-address-id") {
                                return Promise.resolve({
                                    id: addressId,
                                    contact_id: contactId,
                                    street: input.street,
                                    city: input.city,
                                    province: input.province,
                                    country: input.country,
                                    postal_code: input.postalCode,
                                });
                            } else if (contactId === "non-existent-contact") {
                                return Promise.reject(new ContactNotFoundException());
                            }
                            return Promise.reject(new AddressNotFoundException());
                        }),
                    },
                },
                {
                    provide: DeleteAddressUseCase,
                    useValue: {
                        execute: jest.fn().mockImplementation((username, contactId, addressId) => {
                            if (contactId === "test-contact-id" && addressId === "test-address-id") {
                                return Promise.resolve();
                            } else if (contactId === "non-existent-contact") {
                                return Promise.reject(new ContactNotFoundException());
                            }
                            return Promise.reject(new AddressNotFoundException());
                        }),
                    },
                },
            ],
        }).compile();

        controller = module.get<AddressController>(AddressController);
    });

    it("should be defined", () => {
        expect(controller).toBeDefined();
    });

    it("should be able to bulk create addresses", async () => {
        const request = [
            {
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                postal_code: "12345",
                country: "Test Country",
            },
        ];

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.bulkCreate(authUser, "test-contact-id", request)).resolves.toEqual({
            "message": "Success bulk create addresses",
            "data": [
                {
                    id: "test-address-id-1",
                    contact_id: "test-contact-id",
                    street: "123 Test St",
                    city: "Test City",
                    province: "Test Province",
                    country: "Test Country",
                    postal_code: "12345",
                },
            ],
        });
    });

    it("should be handle non-existent contact in bulk create address", async () => {
        const request = [
            {
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                postal_code: "12345",
                country: "Test Country",
            },
        ];

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.bulkCreate(authUser, "non-existent-contact", request)).rejects.toThrow(new ContactNotFoundException());
    });

    it("should be able to create a single address", async () => {
        const request = {
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            postal_code: "12345",
            country: "Test Country",
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.create(authUser, "test-contact-id", request)).resolves.toEqual({
            "message": "Success create a new address",
            "data": {
                id: "test-address-id",
                contact_id: "test-contact-id",
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "12345",
            },
        });
    });

    it("should be handle non-existent contact in create address", async () => {
        const request = {
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            postal_code: "12345",
            country: "Test Country",
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.create(authUser, "non-existent-contact", request)).rejects.toThrow(new ContactNotFoundException());
    });

    it("should be list addresses", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.list(authUser, "test-contact-id-1")).resolves.toEqual({
            "message": "Success get all addresses",
            "data": [
                {
                    id: "test-address-id",
                    contact_id: "test-contact-id-1",
                    street: "123 Test St",
                    city: "Test City",
                    province: "Test Province",
                    country: "Test Country",
                    postal_code: "12345",
                },
            ],
        });
    });

    it("should be handle non-existent contact in list address", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.list(authUser, "non-existent-contact-id")).rejects.toThrow(new ContactNotFoundException());
    });

    it("should be able empty list addresses", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.list(authUser, "test-contact-id-2")).resolves.toEqual({
            "message": "Success get all addresses",
            "data": [],
        });
    });

    it("should be able to get a single address", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.findById(authUser, "test-contact-id", "test-address-id")).resolves.toEqual({
            "message": "Success get detail address",
            "data": {
                id: "test-address-id",
                contact_id: "test-contact-id",
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "12345",
            },
        });
    });

    it("should be handle non-existent address in findById", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.findById(authUser, "test-contact-id", "non-existent-address-id")).rejects.toThrow(new AddressNotFoundException());
    });

    it("should be handle non-existent contact in findById", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.findById(authUser, "non-existent-contact", "test-address-id")).rejects.toThrow(new ContactNotFoundException());
    });

    it("should able to update an address", async () => {
        const request = {
            street: "456 Updated St",
            city: "Updated City",
            province: "Updated Province",
            postalCode: "67890",
            country: "Updated Country",
        };

        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.update(authUser, "test-contact-id", "test-address-id", request)).resolves.toEqual({
            "message": "Success update address",
            "data": {
                id: "test-address-id",
                contact_id: "test-contact-id",
                street: "456 Updated St",
                city: "Updated City",
                province: "Updated Province",
                country: "Updated Country",
                postal_code: "67890",
            },
        });
    });

    it("should be able to delete an address", async () => {
        const authUser: AuthUser = AuthUser.create({username: "test", password: "test", name: "test"});

        await expect(controller.delete(authUser, "test-contact-id", "test-address-id")).resolves.toEqual({
            "message": "Success delete address",
        });
    });
});
