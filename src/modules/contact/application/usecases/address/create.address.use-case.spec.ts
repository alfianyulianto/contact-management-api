import {CreateAddressUseCase} from "./create.address.use-case";
import {Test, TestingModule} from "@nestjs/testing";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {Address} from "../../../domain/entities/address.entity";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";

describe("CreateAddressUseCaseService", () => {
    let useCase: CreateAddressUseCase;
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
            create: jest.fn().mockImplementation((address: Address) => {
                return Promise.resolve({
                    id: "test-address-id",
                    ...address.props,
                });
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CreateAddressUseCase,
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

        useCase = module.get<CreateAddressUseCase>(CreateAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to create a new address", async () => {
        const input = {
            street: "Jl. Test No. 123",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        };

        await expect(useCase.execute("test", "test-contact-id", input)).resolves.toEqual({
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "Jl. Test No. 123",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should fail to create a new contact when the contact is not found", async () => {
        const input = {
            street: "Jl. Test No. 123",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        };

        await expect(useCase.execute("test", "non-existing-contact-id", input)).rejects.toThrow(ContactNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id non-existing-contact-id not found for user test");
    });
});
