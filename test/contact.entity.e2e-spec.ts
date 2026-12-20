import {Body, Controller, HttpStatus, INestApplication, Patch, Post} from "@nestjs/common";
import {Test, TestingModule} from "@nestjs/testing";
import request from "supertest";
import {App} from "supertest/types";
import {ContactEntity} from "../src/modules/contact/domain/entities/contact.entity";

interface ContactPayload {
    id?: string;
    first_name: string;
    last_name?: string | null;
    email?: string | null;
    phone: string;
    username: string;
}

interface UpdateContactPayload {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    username: string;
}

@Controller("test-contact-entity")
class ContactEntityTestController {
    @Post()
    create(@Body() body: ContactPayload) {
        const contact = ContactEntity.create(body);

        return {
            id: contact.id,
            first_name: contact.first_name,
            last_name: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            username: contact.username,
        };
    }

    @Post("with-id")
    createWithId(@Body() body: { id: string; props: ContactPayload }) {
        const contact = ContactEntity.create(body.props, body.id);

        return {
            id: contact.id,
            first_name: contact.first_name,
            last_name: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            username: contact.username,
        };
    }

    @Patch()
    update(@Body() body: UpdateContactPayload) {
        const contact = ContactEntity.create({
            first_name: "initial",
            last_name: null,
            email: null,
            phone: "0000000000",
            username: "initial-user",
        });

        contact.first_name = body.first_name;
        contact.last_name = body.last_name;
        contact.email = body.email;
        contact.phone = body.phone;
        contact.username = body.username;

        return {
            id: contact.id,
            first_name: contact.first_name,
            last_name: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            username: contact.username,
        };
    }
}

describe("ContactEntity (e2e)", () => {
    let app: INestApplication<App>;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            controllers: [ContactEntityTestController],
        }).compile();

        app = moduleFixture.createNestApplication();
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    it("should create ContactEntity with generated id and return properties via getters", async () => {
        const payload: ContactPayload = {
            first_name: "John",
            last_name: "Doe",
            email: "john@example.com",
            phone: "081234567890",
            username: "testuser",
        };

        const response = await request(app.getHttpServer())
            .post("/test-contact-entity")
            .send(payload);

        expect(response.statusCode).toBe(HttpStatus.CREATED);
        expect(response.body).toEqual({
            id: expect.any(String),
            ...payload,
        });
    });

    it("should fallback last_name and email to null when omitted or null", async () => {
        const response = await request(app.getHttpServer())
            .post("/test-contact-entity")
            .send({
                first_name: "Jane",
                phone: "081234567891",
                username: "testuser",
            });

        expect(response.statusCode).toBe(HttpStatus.CREATED);
        expect(response.body).toEqual({
            id: expect.any(String),
            first_name: "Jane",
            last_name: null,
            email: null,
            phone: "081234567891",
            username: "testuser",
        });
    });

    it("should preserve props.id or fallback to id parameter", async () => {
        const propsIdResponse = await request(app.getHttpServer())
            .post("/test-contact-entity")
            .send({
                id: "contact-from-props",
                first_name: "Alice",
                phone: "081234567892",
                username: "testuser",
            });

        expect(propsIdResponse.statusCode).toBe(HttpStatus.CREATED);
        expect(propsIdResponse.body.id).toBe("contact-from-props");

        const paramIdResponse = await request(app.getHttpServer())
            .post("/test-contact-entity/with-id")
            .send({
                id: "contact-from-param",
                props: {
                    first_name: "Bob",
                    phone: "081234567893",
                    username: "testuser",
                },
            });

        expect(paramIdResponse.statusCode).toBe(HttpStatus.CREATED);
        expect(paramIdResponse.body.id).toBe("contact-from-param");
    });

    it("should update ContactEntity properties via setters", async () => {
        const payload = {
            first_name: "Updated",
            last_name: "User",
            email: "updated@example.com",
            phone: "089876543210",
            username: "updated-user",
        };

        const response = await request(app.getHttpServer())
            .patch("/test-contact-entity")
            .send(payload);

        expect(response.statusCode).toBe(HttpStatus.OK);
        expect(response.body).toEqual({
            id: expect.any(String),
            ...payload,
        });
    });
});
