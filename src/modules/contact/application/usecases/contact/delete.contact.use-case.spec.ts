import {Test, TestingModule} from "@nestjs/testing";
import {DeleteContactUseCase} from "./delete.contact.use-case";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";

describe("DeleteContactUseCase", () => {
    let useCase: DeleteContactUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;
    let mockLogger: { warn: jest.Mock };

    beforeEach(async () => {
        mockContactRepository = {
            delete: jest.fn().mockImplementation((username: string, contactId: string) => {
                if (contactId === "test-id") {
                    return Promise.resolve({
                        count: 1,
                    });
                }
                return Promise.resolve({count: 0});
            }),
        };

        mockLogger = {
            warn: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DeleteContactUseCase,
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

        useCase = module.get<DeleteContactUseCase>(DeleteContactUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to delete a contact", async () => {
        await expect(useCase.execute("test", "test-id")).resolves.toBeUndefined();
        expect(mockContactRepository.delete).toHaveBeenCalledWith("test", "test-id");
    });

    it("should fail to delete a non-existent contact", async () => {
        await expect(useCase.execute("test", "non-existent-id")).rejects.toThrow(ContactNotFoundException);
        expect(mockContactRepository.delete).toHaveBeenCalledWith("test", "non-existent-id");
        expect(mockLogger.warn).toHaveBeenCalledWith("Contact non-existent-id not found for user test");
    });
});
