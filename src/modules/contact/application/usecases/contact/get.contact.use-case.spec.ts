import {Test, TestingModule} from "@nestjs/testing";
import {GetContactUseCase} from "./get.contact.use-case";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";

describe("GetContactUseCase", () => {
    let useCase: GetContactUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;
    let mockLogger: { warn: jest.Mock };

    beforeEach(async () => {
        mockContactRepository = {
            findById: jest.fn().mockImplementation((username: string, contactId: string) => {
                if (username == "test" && contactId == "test-id") {
                    return Promise.resolve({
                        id: "test-id",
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

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GetContactUseCase,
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

        useCase = module.get<GetContactUseCase>(GetContactUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to find a contact by ID", async () => {
        await expect(useCase.execute("test", "test-id")).resolves.toEqual({
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        });
        expect(mockContactRepository.findById).toHaveBeenCalledWith("test", "test-id");
    });

    it("should fail to find a non-existent contact", async () => {
        await expect(useCase.execute("test", "non-existent-id")).rejects.toThrow(ContactNotFoundException);
        expect(mockContactRepository.findById).toHaveBeenCalledWith("test", "non-existent-id");
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact with id non-existent-id not found for user test");
    });
});
