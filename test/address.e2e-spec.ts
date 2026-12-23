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
        let addressId: string;

        beforeAll(async () => {
            await testService.createUser();

            const contact = await testService.createContact();
            contactId = contact.id;

            const address = await testService.createAddress(contactId);
            addressId = address.id;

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
            await testService.deleteAddressByContactId(contactId);
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });

        it.each([
            {
                name: "POST /api/v1/contacts/:contactId/addresses",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contactId}/addresses`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Apple No. 1",
                        city: "Jakarta Selatan",
                        province: "DKI Jakarta",
                        country: "Indonesia",
                        postal_code: "12345",
                    }),
                expectedStatus: 201,
                expectedBody: (contactId: string) => ({
                    "message": "Success create a new address",
                    "data": {
                        "id": expect.any(String),
                        "street": "Jl. Apple No. 1",
                        "city": "Jakarta Selatan",
                        "province": "DKI Jakarta",
                        "country": "Indonesia",
                        "postal_code": "12345",
                        "contact_id": contactId,
                    },
                }),
            },
            {
                name: "POST /api/v1/contacts/:contactId/addresses/bulk",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contactId}/addresses/bulk`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send([
                        {
                            street: "Jl. Banana No. 2",
                            city: "Solo",
                            province: "Jawa Tengah",
                            country: "Indonesia",
                            postal_code: "67890",
                        },
                        {
                            street: "Jl. Orange No. 3",
                            city: "Solo",
                            province: "Jawa Tengah",
                            country: "Indonesia",
                            postal_code: "67891",
                        },
                    ]),
                expectedStatus: 201,
                expectedBody: (contactId: string) => ({
                    "message": "Success bulk create addresses",
                    "data": [
                        {
                            "id": expect.any(String),
                            "street": "Jl. Banana No. 2",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67890",
                            "contact_id": contactId,
                        },
                        {
                            "id": expect.any(String),
                            "street": "Jl. Orange No. 3",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67891",
                            "contact_id": contactId,
                        },
                    ],
                }),
            },
            {
                name: "GET /api/v1/contacts/:contactId/addresses",
                sendRequest: (token: string, contactId: string) => request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contactId}/addresses`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: (contactId: string) => ({
                    "message": "Success get all addresses",
                    "data": expect.arrayContaining([
                        expect.objectContaining({
                            "id": expect.any(String),
                            "street": "Jl. Apple No. 1",
                            "city": "Jakarta Selatan",
                            "province": "DKI Jakarta",
                            "country": "Indonesia",
                            "postal_code": "12345",
                            "contact_id": contactId,
                        }),
                        expect.objectContaining({
                            "id": expect.any(String),
                            "street": "Jl. Banana No. 2",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67890",
                            "contact_id": contactId,
                        }),
                        expect.objectContaining({
                            "id": expect.any(String),
                            "street": "Jl. Orange No. 3",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67891",
                            "contact_id": contactId,
                        }),
                    ]),
                }),
            },
            {
                name: "GET /api/v1/contacts/:contactId/addresses/:addressId",
                sendRequest: (token: string, contactId: string, addressId: string) => request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contactId}/addresses/${addressId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: (contactId: string, addressId: string) => ({
                    "message": "Success get detail address",
                    "data": {
                        "id": addressId,
                        "street": "123 Test St",
                        "city": "Test City",
                        "province": "Test Province",
                        "country": "Test Country",
                        "postal_code": "54321",
                        "contact_id": contactId,
                    },
                }),
            },
            {
                name: "PATCH /api/v1/contacts/:contactId/addresses/:addressId",
                sendRequest: (token: string, contactId: string, addressId: string) => request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contactId}/addresses/${addressId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Updated No. 4",
                        city: "Bandung",
                        province: "Jawa Barat",
                        country: "Indonesia",
                        postal_code: "54322",
                    }),
                expectedStatus: 200,
                expectedBody: (contactId: string, addressId: string) => ({
                    "message": "Success update address",
                    "data": {
                        "id": addressId,
                        "street": "Jl. Updated No. 4",
                        "city": "Bandung",
                        "province": "Jawa Barat",
                        "country": "Indonesia",
                        "postal_code": "54322",
                        "contact_id": contactId,
                    },
                }),
            },
            {
                name: "DELETE /api/v1/contacts/:contactId/addresses/:addressId",
                sendRequest: (token: string, contactId: string, addressId: string) => request(app.getHttpServer())
                    .delete(`/api/v1/contacts/${contactId}/addresses/${addressId}`)
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json"),
                expectedStatus: 200,
                expectedBody: () => ({
                    "message": "Success delete address",
                }),
            },
        ])(
            "$name",
            async ({sendRequest, expectedStatus, expectedBody}) => {
                const response = await sendRequest(accessToken, contactId, addressId);

                expect(response.body).toEqual(expectedBody(contactId, addressId));
                expect(response.status).toBe(expectedStatus);
            },
        );
    });

    describe("Isolated Test", () => {
        let accessToken: string;
        let contact: Record<string, any>;
        let address: Record<string, any>;

        beforeEach(async () => {
            await testService.createUser();

            contact = await testService.createContact();

            address = await testService.createAddress(contact.id);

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
            await testService.deleteAddressByContactId(contact.id);
            await testService.deleteContactByUsername();
            await testService.deleteUser();
        });

        describe("POST /api/v1/contacts/:contactId/addresses", () => {

            it("should be able to create a new address", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Apple No. 1",
                        city: "Jakarta Selatan",
                        province: "DKI Jakarta",
                        country: "Indonesia",
                        postal_code: "12345",
                    });

                expect(response.status).toBe(201);
                expect(response.body).toEqual({
                    "message": "Success create a new address",
                    "data": {
                        "id": expect.any(String),
                        "street": "Jl. Apple No. 1",
                        "city": "Jakarta Selatan",
                        "province": "DKI Jakarta",
                        "country": "Indonesia",
                        "postal_code": "12345",
                        "contact_id": contact.id,
                    },
                });
            });

            it("should be rejected if the request is invalid", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "",
                        city: "",
                        province: "",
                        country: "",
                        postal_code: "",
                    });

                expect(response.status).toBe(400);
                expect(response.body.errors).toBeDefined();
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Apple No. 1",
                        city: "Jakarta Selatan",
                        province: "DKI Jakarta",
                        country: "Indonesia",
                        postal_code: "12345",
                    });

                expect(response.status).toBe(401);
            });

            it("should be able to create a new address with city, province and postal_code be null", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Apple No. 1",
                        city: null,
                        province: null,
                        country: "Indonesia",
                        postal_code: null,
                    });

                expect(response.status).toBe(201);
                expect(response.body).toEqual({
                    "message": "Success create a new address",
                    "data": {
                        "id": expect.any(String),
                        "contact_id": contact.id,
                        "street": "Jl. Apple No. 1",
                        "city": null,
                        "province": null,
                        "country": "Indonesia",
                        "postal_code": null,
                    },
                });
            });

            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Apple No. 1",
                        city: "Jakarta Selatan",
                        province: "DKI Jakarta",
                        country: "Indonesia",
                        postal_code: "12345",
                    });

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });
        });

        describe("POST /api/v1/contacts/:contactId/address/bulk", () => {

            it("should be able to create a new address", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send([
                        {
                            street: "Jl. Banana No. 2",
                            city: "Solo",
                            province: "Jawa Tengah",
                            country: "Indonesia",
                            postal_code: "67890",
                        },
                        {
                            street: "Jl. Orange No. 3",
                            city: "Solo",
                            province: "Jawa Tengah",
                            country: "Indonesia",
                            postal_code: "67891",
                        },
                    ]);

                expect(response.status).toBe(201);
                expect(response.body).toEqual({
                    "message": "Success bulk create addresses",
                    "data": expect.arrayContaining([
                        expect.objectContaining({
                            "id": expect.any(String),
                            "street": "Jl. Banana No. 2",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67890",
                            "contact_id": contact.id,
                        }),
                        expect.objectContaining({
                            "id": expect.any(String),
                            "street": "Jl. Orange No. 3",
                            "city": "Solo",
                            "province": "Jawa Tengah",
                            "country": "Indonesia",
                            "postal_code": "67891",
                            "contact_id": contact.id,
                        }),
                    ]),
                });
            });

            it("should be rejected if the request is invalid", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send([
                        {
                            street: "",
                            city: "",
                            province: "",
                            country: "",
                            postal_code: "",
                        },
                        {
                            street: "",
                            city: "",
                            province: "",
                            country: "",
                            postal_code: "",
                        },
                    ]);

                expect(response.status).toBe(400);
                expect(response.body.errors).toBeDefined();
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Content-Type", "application/json")
                    .send([
                        {
                            street: "Jl. Apple No. 1",
                            city: "Jakarta Selatan",
                            province: "DKI Jakarta",
                            country: "Indonesia",
                            postal_code: "12345",
                        },
                    ]);

                expect(response.status).toBe(401);
            });

            it("should be able to create a new address with city, province and postal code be null", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send([
                        {
                            street: "Jl. Leci No. 4",
                            city: null,
                            province: null,
                            country: "Indonesia",
                            postal_code: null,
                        },
                    ]);

                expect(response.status).toBe(201);
                expect(response.body).toEqual({
                    "message": "Success bulk create addresses",
                    "data": [
                        {
                            "id": expect.any(String),
                            "contact_id": contact.id,
                            "street": "Jl. Leci No. 4",
                            "city": null,
                            "province": null,
                            "country": "Indonesia",
                            "postal_code": null,
                        },
                    ],
                });
            });

            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json").send([
                        {
                            street: "Jl. Apple No. 1",
                            city: "Jakarta Selatan",
                            province: "DKI Jakarta",
                            country: "Indonesia",
                            postal_code: "12345",
                        },
                    ]);

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });

            it("should rejected if body is invalid", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Leci No. 4",
                        city: null,
                        province: null,
                        country: "Indonesia",
                        postal_code: null,
                    });
                
                expect(response.status).toBe(400);
                expect(response.body.errors).toEqual({
                    "body": ["body must be an array"],
                });
            });

            it("should rejected if body is empty array", async () => {
                const response = await request(app.getHttpServer())
                    .post(`/api/v1/contacts/${contact.id}/addresses/bulk`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send([]);

                expect(response.status).toBe(400);
                expect(response.body.errors).toEqual({
                    "body": ["body must not be empty"],
                });
            });

        });

        describe("GET /api/v1/contacts/:contactId/addresses", () => {
            it("should be able to list addresses", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(200);
                expect(response.body).toEqual({
                    "message": "Success get all addresses",
                    "data": expect.arrayContaining([
                        expect.objectContaining({
                            "id": address.id,
                            "street": "123 Test St",
                            "city": "Test City",
                            "province": "Test Province",
                            "country": "Test Country",
                            "postal_code": "54321",
                            "contact_id": contact.id,
                        }),
                    ]),
                });
            });

            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(401);
            });
        });

        describe("GET /api/v1/contacts/:contactId/addresses/:addressId", () => {
            it("should be able to get address by ID", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(200);
                expect(response.body).toEqual({
                    "message": "Success get detail address",
                    "data": {
                        "id": address.id,
                        "street": "123 Test St",
                        "city": "Test City",
                        "province": "Test Province",
                        "country": "Test Country",
                        "postal_code": "54321",
                        "contact_id": contact.id,
                    },
                });
            });

            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });

            it("should be rejected if address not found", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}/addresses/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Address not found");
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .get(`/api/v1/contacts/${contact.id}/addresses`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(401);
            });
        });

        describe("PATCH /api/v1/contacts/:contactId/addresses/:addressId", () => {
            it("should be able to update a contact", async () => {
                const response = await request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        "street": "Jl. Test Updated",
                        "city": "Solo",
                        "province": "Jawa Tengah",
                        "country": "Indonesia",
                        "postal_code": "67891",
                    });

                expect(response.status).toBe(200);
                expect(response.body).toEqual({
                    "message": "Success update address",
                    "data": {
                        "id": address.id,
                        "street": "Jl. Test Updated",
                        "city": "Solo",
                        "province": "Jawa Tengah",
                        "country": "Indonesia",
                        "postal_code": "67891",
                        "contact_id": contact.id,
                    },
                });
            });

            it("should be rejected if the request is invalid", async () => {
                const response = await request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "",
                        city: "",
                        province: "",
                        country: "",
                        postal_code: "",
                    });
                expect(response.status).toBe(400);
                expect(response.body.errors).toBeDefined();
            });

            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .patch(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Test Updated",
                        city: "Solo",
                        province: "Jawa Tengah",
                        country: "Indonesia",
                        postal_code: "67891",
                    });
                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });

            it("should be rejected if address not found", async () => {
                const response = await request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contact.id}/addresses/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Test Updated",
                        city: "Solo",
                        province: "Jawa Tengah",
                        country: "Indonesia",
                        postal_code: "67891",
                    });
                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Address not found");
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .patch(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Content-Type", "application/json")
                    .send({
                        street: "Jl. Test Updated",
                        city: "Solo",
                        province: "Jawa Tengah",
                        country: "Indonesia",
                        postal_code: "67891",
                    });
                expect(response.status).toBe(401);
            });
        });

        describe("DELETE /api/v1/contacts/:contactId/addresses/:addressId", () => {
            it("should be rejected if contact not found", async () => {
                const response = await request(app.getHttpServer())
                    .delete(`/api/v1/contacts/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Contact not found");
            });

            it("should be rejected if address not found", async () => {
                const response = await request(app.getHttpServer())
                    .delete(`/api/v1/contacts/${contact.id}/addresses/f252c7d4-6de6-4dd4-b8cf-b594ed9d5747`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(404);
                expect(response.body.message).toContain("Address not found");
            });

            it("should be able to delete a contact", async () => {
                const response = await request(app.getHttpServer())
                    .delete(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(200);
                expect(response.body).toEqual({
                    "message": "Success delete address",
                });
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .delete(`/api/v1/contacts/${contact.id}/addresses/${address.id}`)
                    .set("Content-Type", "application/json");

                expect(response.status).toBe(401);
            });
        });

    });

    afterAll(async () => {
        await app.close();
    });
});
