import {Test, TestingModule} from "@nestjs/testing";
import {UpdateContactUseCase} from "./update.contact.use-case";
import {ContactEntity} from "../../domain/entities/contact.entity";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactNotFoundException} from "../../domain/exceptions/contact-not-found.exception";

describe("UpdateContactUseCase", () => {
    let useCase: UpdateContactUseCase;

    beforeEach(async () => {
        const mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                if (username == "test") {
                    return Promise.resolve({
                        username: "test",
                        password: "test",
                        name: "test",
                    });
                }
                return Promise.resolve(null);
            }),
        };

        const mockContactRepository = {
            findById: jest.fn().mockImplementation((contactId: string) => {
                if (contactId == "test-id") {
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

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UpdateContactUseCase,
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
    });

    it("should fail to update a non-existent contact", () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        return expect(useCase.execute("test", "non-existent-id", input)).rejects.toThrow(ContactNotFoundException);
    });

    it("should fail to update a contact for a non-existent user", async () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        await expect(useCase.execute("non-existent-user", "test-id", input)).rejects.toThrow(UserNotFoundExceptions);
    });
});
