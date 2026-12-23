import {Test, TestingModule} from "@nestjs/testing";
import {BulkCreateAddressUseCase} from "./bulk.create.address.use-case";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {CONTACT_TOKEN} from "../../../contact.token";
import {Address} from "../../../domain/entities/address.entity";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";

describe("BulkCreateAddressUseCase", () => {
    let useCase: BulkCreateAddressUseCase;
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
                        "username": "test",
                    });
                }
                return Promise.resolve(null);
            }),
        };

        mockAddressRepository = {
            createMany: jest.fn().mockImplementation((addresses: Address[]) => {

                return Promise.resolve(addresses.map((address) => ({
                    ...address.props,
                })));
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                BulkCreateAddressUseCase,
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

        useCase = module.get<BulkCreateAddressUseCase>(BulkCreateAddressUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to bulk create addresses", async () => {
        const input = [
            {
                "street": "Jl. Apple No. 1",
                "city": "Jakarta Selatan",
                "province": "DKI Jakarta",
                "country": "Indonesia",
                "postal_code": "12345",
            },
            {
                "street": "Jl. Banana No. 2",
                "city": "Solo",
                "province": "Jawa Tengah",
                "country": "Indonesia",
                "postal_code": "67890",
            },
        ];

        await expect(useCase.execute("test", "test-contact-id", input)).resolves.toEqual([
            {
                "id": expect.any(String),
                "contact_id": "test-contact-id",
                "street": "Jl. Apple No. 1",
                "city": "Jakarta Selatan",
                "province": "DKI Jakarta",
                "country": "Indonesia",
                "postal_code": "12345",
            },
            {
                "id": expect.any(String),
                "contact_id": "test-contact-id",
                "street": "Jl. Banana No. 2",
                "city": "Solo",
                "province": "Jawa Tengah",
                "country": "Indonesia",
                "postal_code": "67890",
            },
        ]);
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should fail to bulk create addresses when contact is not found", async () => {
        const input = [
            {
                "street": "Jl. Apple No. 1",
                "city": "Jakarta Selatan",
                "province": "DKI Jakarta",
                "country": "Indonesia",
                "postal_code": "12345",
            },
            {
                "street": "Jl. Banana No. 2",
                "city": "Solo",
                "province": "Jawa Tengah",
                "country": "Indonesia",
                "postal_code": "67890",
            },
        ];

        await expect(useCase.execute("test", "non-existent-contact-id", input)).rejects.toThrow(ContactNotFoundException);
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id non-existent-contact-id not found for user test", BulkCreateAddressUseCase.name);
    });
});
