import {Test, TestingModule} from "@nestjs/testing";
import {JwtAuthProvider} from "./jwt-auth.provider";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import {AUTH_TOKENS} from "../../auth.token";
import {AuthenticationRegistry, JwtClaims} from "@nestjs/authentication";
import {AuthUser} from "../../domain/entities/auth-user.entity";

describe("JwtAuthProvider", () => {
    let provider: JwtAuthProvider;
    let mockCacheManager: { get: jest.Mock };
    let mockAuthRepository: { findByUsername: jest.Mock };
    let mockAuthenticationRegistry: { registerProvider: jest.Mock };

    const callValidate = (claims: JwtClaims) =>
        (
            provider as unknown as {
                validate: (
                    c: JwtClaims,
                ) => Promise<AuthUser | null | undefined> | null | undefined | AuthUser;
            }
        ).validate(claims);

    beforeEach(async () => {
        mockCacheManager = {
            get: jest.fn(),
        };

        mockAuthRepository = {
            findByUsername: jest.fn().mockImplementation((username: string) => {
                return Promise.resolve({
                    username: "test",
                    password: "test",
                    name: "test",
                });
            }),
        };

        mockAuthenticationRegistry = {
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

    it("should validate a valid JWT", async () => {
        const mockUser = {username: "test"} as AuthUser;
        mockCacheManager.get.mockResolvedValue("session-123");
        mockAuthRepository.findByUsername.mockResolvedValue(mockUser);

        const result = await callValidate({sub: "test"} as JwtClaims);
        expect(mockCacheManager.get).toHaveBeenCalledWith("access_token:test");
        expect(mockAuthRepository.findByUsername).toHaveBeenCalledWith("test");
        expect(result).toBe(mockUser);
    });

    it("should return auth user entity when user is found in cache", async () => {
        const authUser = AuthUser.create({
            username: "test",
            password: "test",
            name: "test",
        });

        mockCacheManager.get.mockResolvedValue(authUser);

        const result = await callValidate({sub: "test"} as JwtClaims);
        expect(mockCacheManager.get).toHaveBeenCalledWith("access_token:test");
        expect(mockAuthRepository.findByUsername).not.toHaveBeenCalled();
        expect(result).toEqual(authUser);
    });

    it("should return null if sub is not provided", async () => {
        const result = await callValidate({sid: "session-123"} as JwtClaims);
        expect(result).toBeNull();
    });
});
