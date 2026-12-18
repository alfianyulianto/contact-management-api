import {Test, TestingModule} from "@nestjs/testing";
import {DeleteContactUseCase} from "./delete.contact.use-case";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {ContactNotFoundException} from "../../domain/exceptions/contact-not-found.exception";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactRepository} from "../../domain/repositories/contact.repository.interface";
import {AuthRepository} from "../../../auth/domain/repositories/auth.repository.interface";

describe("DeleteContactUseCase", () => {
    let useCase: DeleteContactUseCase;
    let mockAuthRepository: Partial<jest.Mocked<AuthRepository>>;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;

    beforeEach(async () => {
        mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                if (username === "test") {
                    return Promise.resolve({
                        username: "test",
                        password: "test",
                        name: "test",
                    });
                }
                return Promise.resolve(null);
            }),
        };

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

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DeleteContactUseCase,
                {
                    provide: AUTH_TOKENS.AUTH_REPOSITORY,
                    useValue: mockAuthRepository,
                },
                {
                    provide: CONTACT_TOKEN.CONTACT_REPOSITORY,
                    useValue: mockContactRepository,
                },
                {
                    provide: ConsoleLogger,
                    useClass: WinstonService,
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
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("test");
        expect(mockContactRepository.delete).toHaveBeenCalledWith("test", "test-id");
    });

    it("should fail to delete a non-existent contact", async () => {
        await expect(useCase.execute("test", "non-existent-id")).rejects.toThrow(ContactNotFoundException);
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("test");
        expect(mockContactRepository.delete).toHaveBeenCalledWith("test", "non-existent-id");
    });

    it("should fail to delete a contact for a non-existing user", async () => {
        await expect(useCase.execute("non-existing-user", "test-id")).rejects.toThrow(UserNotFoundExceptions);
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("non-existing-user");
        expect(mockContactRepository.delete).not.toHaveBeenCalled();
    });
});
