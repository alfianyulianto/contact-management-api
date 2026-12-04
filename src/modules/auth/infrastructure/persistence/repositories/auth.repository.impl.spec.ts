import {AuthRepositoryImpl} from "./auth.repository.impl";
import {DeepMockProxy, mockDeep} from "jest-mock-extended";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {AuthUser} from "../../../domain/entities/auth-user.entity";

describe("AuthRepositoryImpl", () => {
    let authRepositoryImpl: AuthRepositoryImpl;
    let prismaMock: DeepMockProxy<PrismaService>;

    beforeEach(() => {
        prismaMock = mockDeep<PrismaService>();
        authRepositoryImpl = new AuthRepositoryImpl(prismaMock);
    });

    it("should be defined", () => {
        expect(authRepositoryImpl).toBeDefined();
    });

    it("should find user by username", async () => {
        const user = {
            username: "test",
            password: "test",
            name: "test",
        };

        prismaMock.user.findUnique.mockResolvedValue(user);

        await expect(authRepositoryImpl.findByUsername("test")).resolves.toEqual({
            "props": {
                username: "test",
                password: "test",
                name: "test",
            },
        });
    });

    it("should create a new user", async () => {
        const user = {
            username: "test",
            password: "test",
            name: "test",
        };

        prismaMock.user.create.mockResolvedValue(user);


        await expect(authRepositoryImpl.register(AuthUser.create({...user}))).resolves.toEqual({
            "props": {
                username: "test",
                password: "test",
                name: "test",
            },
        });
    });
});

