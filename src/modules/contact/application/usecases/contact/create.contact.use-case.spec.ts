import {Test, TestingModule} from "@nestjs/testing";
import {CreateContactUseCase} from "./create.contact.use-case";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {CONTACT_TOKEN} from "../../../contact.token";
import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";

describe("CreateUseCase", () => {
    let useCase: CreateContactUseCase;
    let mockContactRepository: Partial<jest.Mocked<ContactRepository>>;

    beforeEach(async () => {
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
                    provide: CONTACT_TOKEN.CONTACT_REPOSITORY,
                    useValue: mockContactRepository,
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
});
