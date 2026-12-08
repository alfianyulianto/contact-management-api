import {Test, TestingModule} from "@nestjs/testing";
import {JwtAuthProvider} from "./jwt-auth.provider";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import {AUTH_TOKENS} from "../../auth.token";
import {AuthenticationRegistry} from "@nestjs/authentication";

describe("JwtAuthProvider", () => {
    let provider: JwtAuthProvider;

    beforeEach(async () => {
        const mockCacheManager = {
            get: jest.fn(),
        };

        const mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                return Promise.resolve({
                    username: "test",
                    password: "test",
                    name: "test",
                });
            }),
        };

        const mockAuthenticationRegistry = {
            registerProvider: jest.fn(),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                JwtAuthProvider,
                {
                    provide: CACHE_MANAGER,
                    useValue: mockCacheManager,
                },
                {
                    provide: AUTH_TOKENS.AUTH_REPOSITORY,
                    useValue: mockAuthRepository,
                },
                {
                    provide: AuthenticationRegistry,
                    useValue: mockAuthenticationRegistry,
                },
            ],
        }).compile();

        provider = module.get<JwtAuthProvider>(JwtAuthProvider);
    });

    it("should be defined", () => {
        expect(provider).toBeDefined();
    });
});
