import {UpdateAddressUseCase} from "./update.address.use-case";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {Test, TestingModule} from "@nestjs/testing";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {Address} from "../../../domain/entities/address.entity";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";

describe("UpdateAddressUseCase", () => {
    let useCase: UpdateAddressUseCase;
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
                        id: "test-address-id",
                        contact_id: "test-contact-id",
                        street: "123 Test St",
                        city: "Test City",
                        province: "Test Province",
                        country: "Test Country",
                        postal_code: "12345",
                    });
                }
                return Promise.resolve(null);
            }),
            update: jest.fn().mockImplementation((username, contactId, address: Address) => {
                if (username === "test" && contactId === "test-contact-id" && address.id === "test-address-id") {
                    return Promise.resolve({
                        id: "test-address-id",
                        ...address.props,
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
                UpdateAddressUseCase,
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

        useCase = module.get<UpdateAddressUseCase>(UpdateAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to update an address", async () => {
        const input = {
            "street": "456 Updated St",
            "city": "Updated City",
            "province": "Updated Province",
            "country": "Updated Country",
            "postal_code": "67890",
        };

        await expect(useCase.execute("test", "test-contact-id", "test-address-id", input)).resolves.toEqual({
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "456 Updated St",
            city: "Updated City",
            province: "Updated Province",
            country: "Updated Country",
            postal_code: "67890",
        });
        expect(mockLogger.warn).not.toHaveBeenCalled();
        expect(mockAddressRepository.update).toHaveBeenCalled();
    });

    it("should fail when the contact is not found", async () => {
        const input = {
            "street": "456 Updated St",
            "city": "Updated City",
            "province": "Updated Province",
            "country": "Updated Country",
            "postal_code": "67890",
        };

        await expect(useCase.execute("test", "non-existent-contact-id", "test-address-id", input)).rejects.toThrow(ContactNotFoundException);
    });

    it("should fail when the address is not found", async () => {
        const input = {
            "street": "456 Updated St",
            "city": "Updated City",
            "province": "Updated Province",
            "country": "Updated Country",
            "postal_code": "67890",
        };

        await expect(useCase.execute("test", "test-contact-id", "non-existent-address-id", input)).rejects.toThrow(AddressNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Address with id non-existent-address-id not found for contact test-contact-id and user test");
        expect(mockAddressRepository.update).not.toHaveBeenCalled();
    });
});
