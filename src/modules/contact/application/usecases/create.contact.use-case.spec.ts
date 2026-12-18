import {Test, TestingModule} from "@nestjs/testing";
import {CreateContactUseCase} from "./create.contact.use-case";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {ContactEntity} from "../../domain/entities/contact.entity";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {AuthRepository} from "../../../auth/domain/repositories/auth.repository.interface";
import {ContactRepository} from "../../domain/repositories/contact.repository.interface";

describe("CreateUseCase", () => {
    let useCase: CreateContactUseCase;
    let mockAuthRepository: Partial<jest.Mocked<AuthRepository>>;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;

    beforeEach(async () => {
        mockAuthRepository = {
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

        mockContactRepository = {
            create: jest.fn().mockImplementation((contact: ContactEntity) => {
                return Promise.resolve({
                    id: "test-id",
                    first_name: contact.first_name,
                    last_name: contact.last_name,
                    email: contact.email,
                    phone: contact.phone,
                    username: contact.username,
                });
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                CreateContactUseCase,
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

        useCase = module.get<CreateContactUseCase>(CreateContactUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to create a new contact", async () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        await expect(useCase.execute("test", input)).resolves.toEqual({
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        });
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("test");
        expect(mockContactRepository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                first_name: "test",
                last_name: "test",
                email: "test@example.com",
                phone: "1234567890",
                username: "test",
            }),
        );
    });

    it("should fail to create a new contact if the user is not found", async () => {
        const input = {
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
        };

        await expect(useCase.execute("nonexistent", input)).rejects.toThrow(UserNotFoundExceptions);
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("nonexistent");
        expect(mockContactRepository.create).not.toHaveBeenCalled();
    });
});
