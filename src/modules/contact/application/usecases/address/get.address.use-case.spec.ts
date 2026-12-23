import {Test, TestingModule} from "@nestjs/testing";
import {GetAddressUseCase} from "./get.address.use-case";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";

describe("GetAddressUseCase", () => {
    let useCase: GetAddressUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;
    let mockAddressRepository: Partial<jest.Mocked<AddressRepository>>;
    let mockLogger: { warn: jest.Mock };

    beforeEach(async () => {
        mockContactRepository = {
            findById: jest.fn().mockImplementation((username, contactId) => {
                if (username === "test" && contactId === "test-contact-id") {
                    return Promise.resolve({
                        id: "test-contact-id",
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
            findById: jest.fn().mockImplementation((username, contactId, addressId) => {
                if (username === "test" && contactId === "test-contact-id" && addressId === "test-address-id") {
                    return Promise.resolve({
                        id: addressId,
                        contact_id: contactId,
                        street: "123 Test St",
                        city: "Test City",
                        province: "Test Province",
                        country: "Test Country",
                        postal_code: "12345",
                    });
                }
                return Promise.resolve(null);
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GetAddressUseCase,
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

        useCase = module.get<GetAddressUseCase>(GetAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to get an address", async () => {
        await expect(useCase.execute("test", "test-contact-id", "test-address-id")).resolves.toEqual({
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should fail to delete a address when contact is not found", async () => {
        await expect(useCase.execute("test", "not-existing-contact-id", "test-address-id")).rejects.toThrow(ContactNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id not-existing-contact-id not found for user test");
    });

    it("should fail to delete a address when address is not found", async () => {
        await expect(useCase.execute("test", "test-contact-id", "not-existing-address-id")).rejects.toThrow(AddressNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Address with id not-existing-address-id not found for contact test-contact-id and user test");
    });
});
