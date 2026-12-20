import {Test, TestingModule} from "@nestjs/testing";
import {BadRequestException, INestApplication, ValidationPipe} from "@nestjs/common";
import request from "supertest";
import {App} from "supertest/types";
import {AppModule} from "./../src/app.module";
import {TestService} from "./test.service";
import {WinstonService} from "../src/shared/infrastructure/logging/winston/winston.service";
import {PrismaClientExceptionFilter} from "../src/common/filters/prisma-client-exception.filter";
import {AuthExceptionFilter} from "../src/common/filters/auth-exception.filter";

describe("Auth Module (e2e)", () => {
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

        afterAll(async () => {
            await testService.deleteUser("alfianyulianto");
        });

        it.each([
            {
                name: "POST /api/v1/auth/register",
                sendRequest: () => request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "alfianyulianto",
                        password: "Rahasia123#",
                        confirm_password: "Rahasia123#",
                        name: "Alfian Yulianto",
                    }),
                expectedStatus: 201,
                expectedBody: {
                    message: "Success register a new user",
                    data: {
                        username: "alfianyulianto",
                        name: "Alfian Yulianto",
                    },
                },
            },
            {
                name: "POST /api/v1/auth/login",
                sendRequest: () => request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "alfianyulianto",
                        password: "Rahasia123#",
                    }),
                expectedStatus: 200,
                expectedBody: {
                    message: "Success login user",
                    data: {
                        access_token: expect.any(String),
                    },
                },
            },
            {
                name: "GET /api/v1/auth/current",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .get("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${token}`),
                expectedStatus: 200,
                expectedBody: {
                    message: "Success get current authenticated user",
                    data: {
                        username: "alfianyulianto",
                        name: "Alfian Yulianto",
                    },
                },
            },
            {
                name: " PATCH /api/v1/auth/current",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${token}`)
                    .set("Content-Type", "application/json")
                    .send({
                        username: "alfianyulianto",
                        name: "Alfian Yulianto Updated",
                    }),
                expectedStatus: 200,
                expectedBody: {
                    message: "Success update current authenticated user",
                    data: {
                        username: "alfianyulianto",
                        name: "Alfian Yulianto Updated",
                    },
                },
            },
            {
                name: "POST /api/v1/auth/logout",
                sendRequest: (token: string) => request(app.getHttpServer())
                    .post("/api/v1/auth/logout")
                    .set("Authorization", `Bearer ${token}`),
                expectedStatus: 200,
                expectedBody: {},
            },
        ])(
            "$name",
            async ({sendRequest, expectedStatus, expectedBody, name}) => {
                const response = await sendRequest(accessToken);

                if (name === "POST /api/v1/auth/login") {
                    accessToken = response.body.data.access_token;
                }

                expect(response.body).toEqual(expectedBody);
                expect(response.statusCode).toBe(expectedStatus);
            },
        );
    });

    describe("Isolated Test", () => {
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

        afterEach(async () => {
            await testService.deleteUser();
        });

        describe("POST /api/v1/auth/register", () => {
            beforeEach(async () => {
                await testService.deleteUser();
            });
            it("should success register a new user", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Test123#",
                        confirm_password: "Test123#",
                        name: "test",
                    });

                expect(response.body).toEqual({
                    message: "Success register a new user",
                    data: {
                        username: "test",
                        name: "test",
                    },
                });
                expect(response.statusCode).toBe(201);
            });

            it("should be rejected if request is invalid", async () => {
                let response = await request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "",
                        password: "",
                        confirm_password: "",
                        name: "",
                    });

                expect(response.statusCode).toBe(400);
                expect(response.body.errors).toBeDefined();

                response = await request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Tes12#",
                        confirm_password: "Tes12#",
                        name: "test",
                    });

                expect(response.statusCode).toBe(400);
                expect(response.body.errors).toBeDefined();
                expect(response.body.errors["password"]).toBeDefined();
            });

            it("should be rejected if username is already exists", async () => {
                await testService.createUser();

                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Test123#",
                        confirm_password: "Test123#",
                        name: "test",
                    });
                expect(response.statusCode).toBe(409);
            });
        });

        describe("POST /api/v1/auth/login", () => {
            it("should be able to login", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Test123#",
                    });
                expect(response.statusCode).toBe(200);
                expect(response.body).toEqual({
                    message: "Success login user",
                    data: {
                        access_token: expect.any(String),
                    },
                });
            });

            it("should be rejected login if invalid credential", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "salah",
                    });

                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Invalid username or password");
            });

            it("should be rejected login if request is invalid", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "",
                        password: "",
                    });
                expect(response.statusCode).toBe(400);
                expect(response.body.errors).toBeDefined();
            });

            it("should be rejected is invalid username or password", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "nonexistent",
                        password: "test",
                    });
                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Invalid username or password");
            });
        });

        describe("GET /api/v1/auth/current", () => {
            it("should be able to get current authenticated user", async () => {
                const loginResponse = await request(app.getHttpServer())
                    .post("/api/v1/auth/login")
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Test123#",
                    });

                const response = await request(app.getHttpServer())
                    .get("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${loginResponse.body.data.access_token}`);
                expect(response.statusCode).toBe(200);
                expect(response.body).toEqual({
                    message: "Success get current authenticated user",
                    data: {
                        username: "test",
                        name: "test",
                    },
                });
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .get("/api/v1/auth/current");
                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Unauthorized");
            });
        });

        describe("PATCH /api/v1/auth/update", () => {
            it("should be able to update current authenticated user", async () => {
                let response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test",
                        password: "Test123#",
                        confirm_password: "Test123#",
                        name: "newtest",
                    });
                expect(response.body).toEqual({
                    message: "Success update current authenticated user",
                    data: {
                        username: "test",
                        name: "newtest",
                    },
                });
                expect(response.statusCode).toBe(200);


                await request(app.getHttpServer())
                    .post("/api/v1/auth/register")
                    .send({
                        username: "alfianyulianto",
                        password: "Rahasia123#",
                        confirm_password: "Rahasia123#",
                        name: "Alfian Yulianto",
                    });
                response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        username: "alfianyulianto",
                        name: "Alfian Yulianto Updated",
                    });
                expect(response.body).toEqual({
                    message: "User with username alfianyulianto already exists",
                });
                expect(response.statusCode).toBe(409);
                await testService.deleteUser("alfianyulianto");


                response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${accessToken}`)
                    .set("Content-Type", "application/json")
                    .send({
                        username: "test1",
                        password: "Test123#",
                        confirm_password: "Test123#",
                        name: "newtest",
                    });
                expect(response.body).toEqual({
                    message: "Success update current authenticated user",
                    data: {
                        username: "test1",
                        name: "newtest",
                    },
                });
                expect(response.statusCode).toBe(200);

                await testService.deleteUser("test1");
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current");
                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Unauthorized");
            });

            it("should be rejected if invalid request", async () => {
                let response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${accessToken}`)
                    .send({
                        username: "",
                        password: "",
                        confirm_password: "",
                        name: "",
                    });

                expect(response.statusCode).toBe(400);
                expect(response.body.errors).toBeDefined();

                response = await request(app.getHttpServer())
                    .patch("/api/v1/auth/current")
                    .set("Authorization", `Bearer ${accessToken}`)
                    .send({
                        username: "test",
                        password: "Tes12#",
                        confirm_password: "Tes12#",
                        name: "test",
                    });

                expect(response.statusCode).toBe(400);
                expect(response.body.errors["password"]).toBeDefined();
            });
        });

        describe("POST /api/v1/auth/logout", () => {
            it("should be able to logout", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/logout")
                    .set("Authorization", `Bearer ${accessToken}`);
                expect(response.statusCode).toBe(200);
            });

            it("should be rejected if not authenticated", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/logout");
                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Unauthorized");
            });

            it("should be rejected if token invalid", async () => {
                const response = await request(app.getHttpServer())
                    .post("/api/v1/auth/logout")
                    .set("Authorization", `Bearer invalid_token`);
                expect(response.statusCode).toBe(401);
                expect(response.body.message).toBe("Unauthorized");
            });
        });

    });

    afterEach(async () => {
        await app.close();
    });
});
