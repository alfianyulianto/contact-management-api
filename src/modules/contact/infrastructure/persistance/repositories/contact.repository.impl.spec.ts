import {ContactRepositoryImpl} from "./contact.repository.impl";
import {DeepMockProxy, mockDeep} from "jest-mock-extended";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {ContactEntity} from "../../../domain/entities/contact.entity";

describe("ContactRepositoryImpl", () => {
    let contactRepositoryImpl: ContactRepositoryImpl;
    let prismaMock: DeepMockProxy<PrismaService>;

    beforeEach(() => {
        prismaMock = mockDeep<PrismaService>();
        contactRepositoryImpl = new ContactRepositoryImpl(prismaMock);
    });

    it("should be defined", () => {
        expect(ContactRepositoryImpl).toBeDefined();
    });

    it("should be able to create a contact", async () => {
        const contact = {
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        prismaMock.contact.create.mockResolvedValue(contact);

        const result = await contactRepositoryImpl.create(ContactEntity.create(contact));

        expect(result.props).toEqual({
            "id": "test-id",
            "first_name": "test",
            "last_name": "test",
            "email": "test@example.com",
            "phone": "1234567890",
            "username": "test",
        });
    });
});
