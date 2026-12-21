import {Test, TestingModule} from "@nestjs/testing";
import {UpdateContactUseCase} from "./update.contact.use-case";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";

describe("UpdateContactUseCase", () => {
    let useCase: UpdateContactUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;
    let mockLogger: { warn: jest.Mock };

    beforeEach(async () => {
        mockContactRepository = {
            findById: jest.fn().mockImplementation((username: string, contactId: string) => {
                if (contactId == "test-id") {
                    return Promise.resolve({
                        id: "test-id",
                        first_name: "test",
                        last_name: "test",
                        email: "test@example.com",
                        phone: "1234567890",
                        username: username,
                    });
                }
                return Promise.resolve(null);
            }),
            update: jest.fn().mockImplementation((contact: ContactEntity) => {
                if (contact.id == "test-id") {
                    return Promise.resolve({
                        id: contact.id,
                        first_name: contact.first_name,
                        last_name: contact.last_name,
                        email: contact.email,
                        phone: contact.phone,
                        username: contact.username,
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
                UpdateContactUseCase,
                {
                    provide: CONTACT_TOKEN.CONTACT_REPOSITORY,
                    useValue: mockContactRepository,
                },
                {
                    provide: ConsoleLogger,
                    useValue: mockLogger,
                },
            ],
        }).compile();

        useCase = module.get<UpdateContactUseCase>(UpdateContactUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to update a contact", async () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        await expect(useCase.execute("test", "test-id", input)).resolves.toEqual({
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        });
        expect(mockContactRepository.findById).toHaveBeenCalledWith("test", "test-id");
        expect(mockContactRepository.update).toHaveBeenCalledWith(
            expect.objectContaining({
                id: "test-id",
                first_name: "test",
                last_name: "test",
                email: "test@example.com",
                phone: "1234567890",
                username: "test",
            }),
        );
    });

    it("should fail to update a non-existent contact", async () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        await expect(useCase.execute("test", "non-existent-id", input)).rejects.toThrow(ContactNotFoundException);
        expect(mockContactRepository.findById).toHaveBeenCalledWith("test", "non-existent-id");
        expect(mockContactRepository.update).not.toHaveBeenCalled();
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id non-existent-id not found for user test");
    });
});
