import {Test, TestingModule} from "@nestjs/testing";
import {SearchContactUseCase} from "./search.contact.use-case";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";

describe("SearchContactUseCase", () => {
    let provider: SearchContactUseCase;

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
            search: jest.fn().mockImplementation((username, filter) => {
                return Promise.resolve({
                    contacts: [
                        {
                            id: "test-id",
                            first_name: "test",
                            last_name: "test",
                            email: "test@example.com",
                            phone: "1234567890",
                            username: "test",
                        },
                    ],
                    count: 1,
                });
            }),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                SearchContactUseCase,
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

        provider = module.get<SearchContactUseCase>(SearchContactUseCase);
    });

    it("should be defined", () => {
        expect(provider).toBeDefined();
    });
});

