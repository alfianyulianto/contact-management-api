import {Test, TestingModule} from "@nestjs/testing";
import {GetContactUseCase} from "./get.contact.use-case";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {ContactNotFoundException} from "../../domain/exceptions/contact-not-found.exception";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";

describe("GetContactUseCase", () => {
    let useCase: GetContactUseCase;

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
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                GetContactUseCase,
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
    });

    it("should fail to find a non-existent contact", async () => {
        await expect(useCase.execute("test", "non-existent-id")).rejects.toThrow(ContactNotFoundException);
    });

    it("should fail to find a contact for a non-existent user", async () => {
        await expect(useCase.execute("non-existent-user", "test-id")).rejects.toThrow(UserNotFoundExceptions);
    });
});
