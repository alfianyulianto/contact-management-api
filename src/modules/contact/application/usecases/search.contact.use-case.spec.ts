import {Test, TestingModule} from "@nestjs/testing";
import {SearchContactUseCase} from "./search.contact.use-case";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import {CONTACT_TOKEN} from "../../contact.token";
import {ConsoleLogger} from "@nestjs/common";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactSearchFilter} from "../../domain/projections/contact-search.projection";
import {WinstonService} from "../../../../shared/infrastructure/logging/winston/winston.service";

describe("SearchContactUseCase", () => {
    let useCase: SearchContactUseCase;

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
            search: jest.fn().mockImplementation((username, filter: ContactSearchFilter) => {
                if (filter.page === 1 && filter.per_page === 10) {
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
                            {
                                id: "test-id-2",
                                first_name: "test2",
                                last_name: "test2",
                                email: "test2@example.com",
                                phone: "1234567890",
                                username: "test",

                            },
                        ],
                        count: 2,
                    });
                } else if (filter.page === 2 && filter.per_page === 1) {
                    return Promise.resolve({
                        contacts: [
                            {
                                id: "test-id-2",
                                first_name: "test2",
                                last_name: "test2",
                                email: "test2@example.com",
                                phone: "1234567890",
                                username: "test",
                            },
                        ],
                        count: 2,
                    });
                }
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

        useCase = module.get<SearchContactUseCase>(SearchContactUseCase);
    });

    it("should be defined", () => {
        expect(useCase).toBeDefined();
    });

    it("should be able to search contacts", async () => {
        const filter = {
            q: "test",
            page: 1,
            per_page: 10,
        };

        await expect(useCase.execute("test", filter)).resolves.toEqual({
            "data": [
                {
                    "id": "test-id",
                    "first_name": "test",
                    "last_name": "test",
                    "email": "test@example.com",
                    "phone": "1234567890",
                    "username": "test",
                },
                {
                    "id": "test-id-2",
                    "first_name": "test2",
                    "last_name": "test2",
                    "email": "test2@example.com",
                    "phone": "1234567890",
                    "username": "test",
                },
            ],
            "pagination": {
                "current_page": 1,
                "per_page": 10,
                "total_item": 2,
                "total_page": 1,
                "has_next": false,
                "has_prev": false,
            },
        });
    });

    it("should be able to serch contacts with filter per_page is 1", async () => {
        const filter = {
            q: "test",
            page: 2,
            per_page: 1,
        };

        await expect(useCase.execute("test", filter)).resolves.toEqual({
            "data": [
                {
                    "id": "test-id-2",
                    "first_name": "test2",
                    "last_name": "test2",
                    "email": "test2@example.com",
                    "phone": "1234567890",
                    "username": "test",
                },
            ],
            "pagination": {
                "current_page": 2,
                "per_page": 1,
                "total_item": 2,
                "total_page": 2,
                "has_next": false,
                "has_prev": true,
            },
        });
    });

    it("should fail to search contacts a non-existent user", async () => {
        const filter = {
            q: "test",
            page: 1,
            per_page: 10,
        };

        await expect(useCase.execute("non-existent-user", filter)).rejects.toThrow(UserNotFoundExceptions);
    });
});

