import {Test, TestingModule} from "@nestjs/testing";
import {BadRequestException, INestApplication, ValidationPipe} from "@nestjs/common";
import {App} from "supertest/types";
import {AppModule} from "./../src/app.module";
import {TestService} from "./test.service";
import {WinstonService} from "../src/shared/infrastructure/logging/winston/winston.service";
import {PrismaClientExceptionFilter} from "../src/common/filters/prisma-client-exception.filter";
import {AuthExceptionFilter} from "../src/common/filters/auth-exception.filter";
import request from "supertest";

describe("Contact Module (e2e)", () => {
    let app: INestApplication<App>;
    let testService: TestService;

    beforeEach(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
            providers: [TestService],
        }).compile();

        app = moduleFixture.createNestApplication();

        app.setGlobalPrefix("api/v1");

        const logger = app.get(WinstonService);


        app.useGlobalPipes(new ValidationPipe({
            transform: true,
            errorFormat: "grouped",
            exceptionFactory: (errors) => {
                logger.setContext("ValidationPipe");
                logger.log("Validation failed", {
                    "metadata": {
                        errors,
                    },
                });
                return new BadRequestException({
                    message: "Validation failed",
                    errors: errors.reduce((acc: Record<string, string[]>, error) => {
                        acc[error.property] = Object.values(error.constraints || {});
                        return acc;
                    }, {}),
                });
            },
        }));

        app.useGlobalFilters(new PrismaClientExceptionFilter(), new AuthExceptionFilter(logger));

        await app.init();

        testService = app.get(TestService);
    });

    describe("POST /api/v1/contacts", () => {
        let accessToken: string;

        beforeEach(async () => {
            await testService.createUser();

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        it("should be able to create a new contact", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/contacts")
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test",
                    last_name: "test",
                    email: "test@example.com",
                    phone: "081217432366",
                });

            expect(response.status).toBe(201);
            expect(response.body).toEqual({
                "message": "Success create a new contact",
                "data": {
                    "id": expect.any(String),
                    "first_name": "test",
                    "last_name": "test",
                    "email": "test@example.com",
                    "phone": "081217432366",
                    "username": "test",
                },
            });
        });

        it("should be rejected if the request is invalid", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/contacts")
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "",
                    last_name: "",
                    email: "invalid-email",
                    phone: "invalid-phone",
                });

            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });

        it("should be rejected if unauthorized", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/contacts")
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test",
                    last_name: "test",
                    email: "test@example.com",
                    phone: "081217432366",
                });

            expect(response.status).toBe(401);
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    afterEach(async () => {
        await app.close();
    });
});
