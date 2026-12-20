import {Body, Controller, HttpStatus, INestApplication, Patch, Post} from "@nestjs/common";
import {Test, TestingModule} from "@nestjs/testing";
import request from "supertest";
import {App} from "supertest/types";
import {AuthUser} from "../src/modules/auth/domain/entities/auth-user.entity";

interface AuthUserPayload {
    username: string;
    password: string;
    name: string;
}

@Controller("test-auth-user")
class AuthUserTestController {
    @Post()
    create(@Body() body: AuthUserPayload) {
        const user = AuthUser.create(body);

        return {
            username: user.username,
            password: user.password,
            name: user.name,
        };
    }

    @Patch()
    update(@Body() body: AuthUserPayload) {
        const user = AuthUser.create({
            username: "initial",
            password: "initial-password",
            name: "Initial Name",
        });

        user.username = body.username;
        user.password = body.password;
        user.name = body.name;

        return {
            username: user.username,
            password: user.password,
            name: user.name,
        };
    }
}

describe("AuthUser Entity (e2e)", () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            controllers: [AuthUserTestController],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it("should create AuthUser and return properties via getters", async () => {
        const payload: AuthUserPayload = {
            username: "testuser",
            password: "hashed-password",
            name: "Test User",
        };

        const response = await request(app.getHttpServer())
            .post("/test-auth-user")
            .send(payload);

        expect(response.statusCode).toBe(HttpStatus.CREATED);
        expect(response.body).toEqual(payload);
    });

    it("should update AuthUser properties via setters", async () => {
        const payload: AuthUserPayload = {
            username: "updateduser",
            password: "updated-password",
            name: "Updated User",
        };

        const response = await request(app.getHttpServer())
            .patch("/test-auth-user")
            .send(payload);

        expect(response.statusCode).toBe(HttpStatus.OK);
        expect(response.body).toEqual(payload);
    });
});
