import {ConsoleLogger, HttpStatus, INestApplication, Injectable, ValidationPipe} from "@nestjs/common";
import {Test, TestingModule} from "@nestjs/testing";
import {
    AuthenticationModule,
    AuthenticationProvider,
    AuthenticationRegistry,
    AuthenticationResult,
} from "@nestjs/authentication";
import request from "supertest";
import {App} from "supertest/types";
import {ContactModule} from "../src/modules/contact/contact.module";
import {AUTH_TOKENS} from "../src/modules/auth/auth.token";
import {CONTACT_TOKEN} from "../src/modules/contact/contact.token";
import {PrismaService} from "../src/database/prisma/prisma.service";
import {AuthUser} from "../src/modules/auth/domain/entities/auth-user.entity";
import {LoggingModule} from "../src/shared/infrastructure/logging/logging.module";
import {AuthModule} from "../src/modules/auth/auth.module";
import {CACHE_MANAGER, CacheModule} from "@nestjs/cache-manager";
import {JwtAuthProvider} from "../src/modules/auth/infrastructure/jwt/jwt-auth.provider";

const MISSING_USERNAME = "missing-user";
const CONTACT_ID = "f252c7d4-6de6-4dd4-b8cf-b594ed9d5747";

@Injectable()
class StubAuthProvider extends AuthenticationProvider<AuthUser> {
    constructor(register: AuthenticationRegistry) {
        super();
        register.registerProvider(this);
    }

    authenticate(): AuthenticationResult<AuthUser> {
        return {
            user: AuthUser.create({
                username: MISSING_USERNAME,
                password: "",
                name: "Missing User",
            }),
        };
    }
}

describe("Contact UseCases UserNotFoundExceptions (e2e)", () => {
    let app: INestApplication<App>;
    let mockAuthRepository: { findByUsername: jest.Mock };
    let mockLogger: { setContext: jest.Mock; log: jest.Mock; warn: jest.Mock; error: jest.Mock };
    let mockCacheManager: { set: jest.Mock };

    beforeAll(async () => {
        mockAuthRepository = {
            findByUsername: jest.fn().mockResolvedValue(null),
        };
        mockLogger = {
            setContext: jest.fn(),
            log: jest.fn(),
            warn: jest.fn(),
            error: jest.fn(),
        };

        mockCacheManager = {
            set: jest.fn(),
        };

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [
                LoggingModule.forRoot(),
                CacheModule.register({isGlobal: true}),
                AuthenticationModule.forRoot({}),
                AuthModule,
                ContactModule,
            ],
            providers: [StubAuthProvider],
        })
            .overrideProvider(JwtAuthProvider)
            .useValue(StubAuthProvider)
            .overrideProvider(ConsoleLogger)
            .useValue(mockLogger)
            .overrideProvider(AUTH_TOKENS.AUTH_REPOSITORY)
            .useValue(mockAuthRepository)
            .overrideProvider(CONTACT_TOKEN.CONTACT_REPOSITORY)
            .useValue({})
            .overrideProvider(CACHE_MANAGER)
            .useValue(mockCacheManager)
            .overrideProvider(PrismaService)
            .useValue({})
            .compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix("api/v1");
        app.useGlobalPipes(new ValidationPipe({transform: true}));
        await app.init();
    });

    beforeEach(() => {
        jest.clearAllMocks();
        mockAuthRepository.findByUsername.mockResolvedValue(null);
    });

    afterAll(async () => {
        await app.close();
    });

    it.each([
        {
            name: "POST /api/v1/contacts (CreateContactUseCase)",
            expectedWarning: `User ${MISSING_USERNAME} not found`,
            sendRequest: () =>
                request(app.getHttpServer())
                    .post("/api/v1/contacts")
                    .send({
                        first_name: "test",
                        phone: "081234567890",
                    }),
        },
        {
            name: "GET /api/v1/contacts/:contactId (GetContactUseCase)",
            expectedWarning: `User ${MISSING_USERNAME} not found`,
            sendRequest: () =>
                request(app.getHttpServer()).get(`/api/v1/contacts/${CONTACT_ID}`),
        },
        {
            name: "PATCH /api/v1/contacts/:contactId (UpdateContactUseCase)",
            expectedWarning: `User ${MISSING_USERNAME} not found`,
            sendRequest: () =>
                request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${CONTACT_ID}`)
                    .send({
                        first_name: "test",
                        phone: "081234567890",
                    }),
        },
        {
            name: "DELETE /api/v1/contacts/:contactId (DeleteContactUseCase)",
            expectedWarning: `User ${MISSING_USERNAME} not found`,
            sendRequest: () =>
                request(app.getHttpServer()).delete(`/api/v1/contacts/${CONTACT_ID}`),
        },
        {
            name: "GET /api/v1/contacts (SearchContactUseCase)",
            expectedWarning: `User with username ${MISSING_USERNAME} not found`,
            sendRequest: () =>
                request(app.getHttpServer()).get("/api/v1/contacts"),
        },
        {
            name: "PATCH /api/v1/auth/current (Update Current User ID)",
            expectedWarning: `User with username ${MISSING_USERNAME} not found`,
            sendRequest: () => request(app.getHttpServer())
                .patch("/api/v1/auth/current")
                .send({
                    username: "alfianyulianto",
                    name: "Alfian Yulianto",
                }),
        },
    ])(
        "should log warning and return 404 UserNotFoundExceptions on $name",
        async ({sendRequest, expectedWarning}) => {
            const response = await sendRequest();

            expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
            expect(response.body).toEqual({
                message: `User with username ${MISSING_USERNAME} not found`,
            });
            expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith(MISSING_USERNAME);
            expect(mockLogger.warn).toHaveBeenCalledWith(expectedWarning);
        },
    );
});
