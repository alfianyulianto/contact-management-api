import {Test, TestingModule} from "@nestjs/testing";
import {ListAddressUseCase} from "./list.address.use-case";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";

describe("ListAddressUseCase", () => {
    let useCase: ListAddressUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;
    let mockAddressRepository: Partial<jest.Mocked<AddressRepository>>;
    let mockLogger: { warn: jest.Mock };

    beforeEach(async () => {
        mockContactRepository = {
            findById: jest.fn().mockImplementation((username, contactId) => {
                if (username === "test" && contactId === "test-contact-id-1" || contactId === "test-contact-id-2") {
                    return Promise.resolve({
                        id: contactId,
                        first_name: "test",
                        last_name: "test",
                        email: "test@example.com",
                        phone: "1234567890",
                        username: "test",
                    });
                }
                return Promise.resolve(null);
            }),
        };

        mockAddressRepository = {
            findByContactId: jest.fn().mockImplementation((username, contactId) => {
                if (contactId === "test-contact-id-1") {
                    return Promise.resolve([
                        {
                            id: "test-address-id-1",
                            contact_id: contactId,
                            street: "123 Test St",
                            city: "Test City",
                            province: "Test Province",
                            country: "Test Country",
                            postal_code: "12345",
                        },
                        {
                            id: "test-address-id-2",
                            contact_id: contactId,
                            street: "456 Test Ave",
                            city: "Test City",
                            province: "Test Province",
                            country: "Test Country",
                            postal_code: "67890",
                        },
                    ]);
                }
                return Promise.resolve([]);
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ListAddressUseCase,
                {
                    provide: CONTACT_TOKEN.CONTACT_REPOSITORY,
                    useValue: mockContactRepository,
                },
                {
                    provide: CONTACT_TOKEN.ADDRESS_REPOSITORY,
                    useValue: mockAddressRepository,
                },
                {
                    provide: ConsoleLogger,
                    useValue: mockLogger,
                },
            ],
        }).compile();

        useCase = module.get<ListAddressUseCase>(ListAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to list addresses for a contact", async () => {
        await expect(useCase.execute("test", "test-contact-id-1")).resolves.toEqual([
            {
                id: "test-address-id-1",
                contact_id: "test-contact-id-1",
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "12345",
            },
            {
                id: "test-address-id-2",
                contact_id: "test-contact-id-1",
                street: "456 Test Ave",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "67890",
            },
        ]);
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should be able to empty list when no addresses are found", async () => {
        await expect(useCase.execute("test", "test-contact-id-2")).resolves.toEqual([]);
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should fail when contact is not found", async () => {
        await expect(useCase.execute("test", "non-existent-contact-id")).rejects.toThrow(ContactNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id non-existent-contact-id not found for user test");
    });
});
