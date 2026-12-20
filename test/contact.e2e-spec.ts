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

        app.useGlobalFilters(new PrismaClientExceptionFilter(logger), new AuthExceptionFilter(logger));

        await app.init();

        testService = app.get(TestService);
    });

    describe("Smock Test", () => {
        let accessToken: string;
        let contactId: string;

        beforeAll(async () => {
            await testService.createUser();

            const contact = await testService.createContact();
            contactId = contact.id;

            const loginResponse = await request(app.getHttpServer())
                .post("/api/v1/auth/login")
                .set("Content-Type", "application/json")
                .send({
                    username: "test",
                    password: "Test123#",
                });
            accessToken = loginResponse.body.data.access_token;
        });

        afterAll(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });

        it.each([
            {
                name: "POST /api/v1/contacts",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .post("/api/v1/contacts")
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send({
                        first_name: "Alfian",
                        last_name: "Yulianto",
                        email: "alfianyulianto36@gmail.com",
                        phone: "081234567890",
                    }),
                expectedStatus: 201,
                expectedBody: {
                    "message": "Success create a new contact",
                    "data": {
                        "id": expect.any(String),
                        "first_name": "Alfian",
                        "last_name": "Yulianto",
                        "email": "alfianyulianto36@gmail.com",
                        "phone": "081234567890",
                        "username": "test",
                    },
                },
            },
            {
                name: "GET /api/v1/contacts",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .get("/api/v1/contacts")
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: {
                    "message": "Success search contacts",
                    "data": expect.arrayContaining([
                        expect.objectContaining({
                            "id": expect.any(String),
                            "first_name": "test",
                            "last_name": "test",
                            "email": "test@example.com",
                            "phone": "081234567890",
                            "username": "test",
                        }),
                        expect.objectContaining({
                            "id": expect.any(String),
                            "first_name": "Alfian",
                            "last_name": "Yulianto",
                            "email": "alfianyulianto36@gmail.com",
                            "phone": "081234567890",
                            "username": "test",
                        }),
                    ]),
                    "pagination": {
                        "current_page": 1,
                        "per_page": 10,
                        "total_item": 2,
                        "total_page": 1,
                        "has_next": false,
                        "has_prev": false,
                    },
                },
            },
            {
                name: "GET /api/v1/contacts with query params",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .get("/api/v1/contacts")
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .query({
                        q: "Alfian",
                    }),
                expectedStatus: 200,
                expectedBody: {
                    "message": "Success search contacts",
                    "data": expect.arrayContaining([
                        expect.objectContaining({
                            "id": expect.any(String),
                            "first_name": "Alfian",
                            "last_name": "Yulianto",
                            "email": "alfianyulianto36@gmail.com",
                            "phone": "081234567890",
                            "username": "test",
                        }),
                    ]),
                    "pagination": {
                        "current_page": 1,
                        "per_page": 10,
                        "total_item": 1,
                        "total_page": 1,
                        "has_next": false,
                        "has_prev": false,
                    },
                },
            },
            {
                name: "GET /api/v1/contacts/:contactId",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contactId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: {
                    "message": "Success get detail contact",
                    "data": {
                        "id": expect.any(String),
                        "first_name": "test",
                        "last_name": "test",
                        "email": "test@example.com",
                        "phone": "081234567890",
                        "username": "test",
                    },
                },
            },
            {
                name: "PATCH /api/v1/contacts/:contactId",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contactId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send({
                        first_name: "test",
                        last_name: "test",
                        email: "test@example.com",
                        phone: "081234567891",
                    }),
                expectedStatus: 200,
                expectedBody: {
                    "message": "Success update contact",
                    "data": {
                        "id": expect.any(String),
                        "first_name": "test",
                        "last_name": "test",
                        "email": "test@example.com",
                        "phone": "081234567891",
                        "username": "test",
                    },
                },
            },
            {
                name: "DELETE /api/v1/contacts/:contactId",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .delete(`/api/v1/contacts/${contactId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: {
                    "message": "Success delete contact",
                },
            },
        ])(
            "$name",
            async ({sendRequest, expectedStatus, expectedBody}) => {
                const response = await sendRequest(accessToken, contactId);

                expect(response.body).toEqual(expectedBody);
                expect(response.status).toBe(expectedStatus);
            },
        );
    });

    describe("Isolated Test", () => {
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

        afterEach(async () => {
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });

        describe("POST /api/v1/contacts", () => {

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
        });

        describe("GET /api/v1/contacts/:contactId", () => {
            it("should be able to get a contact by ID", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(200);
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
        });

        describe("PATCH /api/v1/contacts/:contactId", () => {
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
        });

        describe("DELETE /api/v1/contacts/:contactId", () => {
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
        });

        describe("GET /api/v1/contacts", () => {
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
        });

    });

    afterAll(async () => {
        await app.close();
    });
});
