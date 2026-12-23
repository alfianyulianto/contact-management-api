import {Test, TestingModule} from "@nestjs/testing";
import {DeleteAddressUseCase} from "./delete.address.use-case";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";

describe("DeleteAddressUseCase", () => {
    let useCase: DeleteAddressUseCase;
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
            delete: jest.fn().mockImplementation((username, contactId, addressId) => {
                if (username === "test" && contactId === "test-contact-id" && addressId === "test-address-id") {
                    return Promise.resolve({count: 1});
                }
                return Promise.resolve({count: 0});
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DeleteAddressUseCase,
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

        useCase = module.get<DeleteAddressUseCase>(DeleteAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to delete a address", async () => {
        await expect(useCase.execute("test", "test-contact-id", "test-address-id")).resolves.toBeUndefined();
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
