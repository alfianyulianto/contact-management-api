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

    beforeAll(async () => {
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
                    phone: "081234567890",
                });

            expect(response.status).toBe(201);
            expect(response.body).toEqual({
                "message": "Success create a new contact",
                "data": {
                    "id": expect.any(String),
                    "first_name": "test",
                    "last_name": "test",
                    "email": "test@example.com",
                    "phone": "081234567890",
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

        it("should be rejected if not authenticated", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/contacts")
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test",
                    last_name: "test",
                    email: "test@example.com",
                    phone: "081234567890",
                });

            expect(response.status).toBe(401);
        });

        it("should be able to create a new contact with last_name and email be null", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/v1/contacts")
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test",
                    phone: "081234567890",
                });

            expect(response.status).toBe(201);
            expect(response.body).toEqual({
                "message": "Success create a new contact",
                "data": {
                    "id": expect.any(String),
                    "first_name": "test",
                    "last_name": null,
                    "email": null,
                    "phone": "081234567890",
                    "username": "test",
                },
            });
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    describe("GET /api/v1/contacts/:contactId", () => {
        let accessToken: string;
        let contact: Record<string, any>;

        beforeEach(async () => {
            await testService.createUser();

            contact = await testService.createContact();

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        it("should be able to get a contact by ID", async () => {
            const response = await request(app.getHttpServer())
                .get(`/api/v1/contacts/${contact.id}`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            // expect(response.status).toBe(200);
            expect(response.body).toEqual({
                "message": "Success get detail contact",
                "data": {
                    "id": contact.id,
                    "first_name": "test",
                    "last_name": "test",
                    "email": "test@example.com",
                    "phone": "081234567890",
                    "username": "test",
                },
            });
        });

        it("should be rejected if the contact ID is invalid", async () => {
            const response = await request(app.getHttpServer())
                .get(`/api/v1/contacts/invalid-contact-id`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(400);

        });

        it("should be rejected if contact not found", async () => {
            const response = await request(app.getHttpServer())
                .get(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(404);
            expect(response.body.message).toContain("Contact not found");
        });

        it("should be rejected if not authenticated", async () => {
            const response = await request(app.getHttpServer())
                .get(`/api/v1/contacts/${contact.id}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(401);
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    describe("PATCH /api/v1/contacts/:contactId", () => {
        let accessToken: string;
        let contact: Record<string, any>;

        beforeEach(async () => {
            await testService.createUser();

            contact = await testService.createContact();

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        it("should be able to update a contact", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/v1/contacts/${contact.id}`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test-updated",
                    last_name: "test-updated",
                    email: "test-updated@example.com",
                    phone: "0897654321",
                });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                "message": "Success update contact",
                "data": {
                    "id": contact.id,
                    "first_name": "test-updated",
                    "last_name": "test-updated",
                    "email": "test-updated@example.com",
                    "phone": "0897654321",
                    "username": "test",
                },
            });
        });

        it("should be rejected if the request is invalid", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/v1/contacts/${contact.id}`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "",
                    last_name: "",
                    email: "",
                    phone: "",
                });
            expect(response.status).toBe(400);
            expect(response.body.errors).toBeDefined();
        });

        it("should be rejected if contact not found", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test-updated",
                    last_name: "test-updated",
                    email: "test-updated@example.com",
                    phone: "0897654321",
                });
            expect(response.status).toBe(404);
            expect(response.body.message).toContain("Contact not found");
        });

        it("should be rejected if not authenticated", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/v1/contacts/${contact.id}`)
                .set("Content-Type", "application/json")
                .send({
                    first_name: "test-updated",
                    last_name: "test-updated",
                    email: "test-updated@example.com",
                    phone: "0897654321",
                });
            expect(response.status).toBe(401);
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    describe("DELETE /api/v1/contacts/:contactId", () => {
        let accessToken: string;
        let contact: Record<string, any>;

        beforeEach(async () => {
            await testService.createUser();

            contact = await testService.createContact();

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        it("should be rejected if contact not found", async () => {
            const response = await request(app.getHttpServer())
                .delete(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(404);
        });

        it("should be able to delete a contact", async () => {
            const response = await request(app.getHttpServer())
                .delete(`/api/v1/contacts/${contact.id}`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                "message": "Success delete contact",
            });
        });

        it("should be rejected if contact not found", async () => {
            const response = await request(app.getHttpServer())
                .delete(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(404);
        });

        it("should be rejected if not authenticated", async () => {
            const response = await request(app.getHttpServer())
                .delete(`/api/v1/contacts/${contact.id}`)
                .set("Content-Type", "application/json");

            expect(response.status).toBe(401);
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    describe("GET /api/v1/contacts", () => {
        let accessToken: string;
        let contact: Record<string, any>;

        beforeEach(async () => {
            await testService.createUser();

            contact = await testService.createContact();

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        it("should be able to search contacts", async () => {
            const response = await request(app.getHttpServer())
                .get(`/api/v1/contacts`)
                .set("Authorization", `Bearer ${accessToken}`)
                .set("Content-Type", "application/json")
                .query({
                    q: "test",
                    order_by: "first_name",
                    order_direction: "asc",
                    page: 1,
                    per_page: 10,
                });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                "message": "Success search contacts",
                "data": [
                    {...contact},
                ],
                "pagination": {
                    "current_page": 1,
                    "per_page": 10,
                    "total_item": 1,
                    "total_page": 1,
                    "has_next": false,
                    "has_prev": false,
                },
            });
        });

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });
    });

    afterAll(async () => {
        await app.close();
    });
});
