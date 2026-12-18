import {ContactRepositoryImpl} from "./contact.repository.impl";
import {DeepMockProxy, mockDeep} from "jest-mock-extended";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {PrismaService} from "../../../../../database/prisma/prisma.service";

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

    it("should be able to find a contact by ID", async () => {
        const contact = {
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        prismaMock.contact.findUnique.mockResolvedValue(contact);

        const result = await contactRepositoryImpl.findById("test", "test-id");

        expect(result!.props).toEqual({
            "id": "test-id",
            "first_name": "test",
            "last_name": "test",
            "email": "test@example.com",
            "phone": "1234567890",
            "username": "test",
        });
    });

    it("should return null when a contact is not found", () => {
        prismaMock.contact.findUnique.mockResolvedValue(null);

        return expect(contactRepositoryImpl.findById("non-existent-id", "test-id")).resolves.toBeNull();
    });

    it("should be able to update a contact", async () => {
        const contact = {
            id: "test-id",
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "test",
        };

        prismaMock.contact.update.mockResolvedValue(contact);

        const result = await contactRepositoryImpl.update(ContactEntity.create(contact));

        expect(result.props).toEqual({
            "id": "test-id",
            "first_name": "test",
            "last_name": "test",
            "email": "test@example.com",
            "phone": "1234567890",
            "username": "test",
        });
    });

    it("should be able to delete a contact", async () => {
        prismaMock.contact.deleteMany.mockResolvedValue({count: 1});

        const result = await contactRepositoryImpl.delete("test", "test-id");
        expect(result).toEqual({count: 1});
    });

    it("should be able to search contacts", async () => {
        const contacts = [
            {
                id: "test-id-1",
                first_name: "test1",
                last_name: "test1",
                email: "test1@example.com",
                phone: "1234567890",
                username: "test1",
            },
            {
                id: "test-id-2",
                first_name: "test2",
                last_name: "test2",
                email: "test2@example.com",
                phone: "1234567890",
                username: "test2",
            },
        ];

        prismaMock.contact.findMany.mockResolvedValue(contacts);

        prismaMock.contact.count.mockResolvedValue(2);

        const result = await contactRepositoryImpl.search("test", {
            page: 1,
            per_page: 10,
            order_by: "first_name",
            order_direction: "asc",
        });

        expect(result).toEqual({
            contacts: expect.any(Array),
            count: 2,
        });

        expect(result.contacts.map(contact => contact.props)).toEqual([
            {
                "id": "test-id-1",
                "first_name": "test1",
                "last_name": "test1",
                "email": "test1@example.com",
                "phone": "1234567890",
                "username": "test1",
            },
            {
                "id": "test-id-2",
                "first_name": "test2",
                "last_name": "test2",
                "email": "test2@example.com",
                "phone": "1234567890",
                "username": "test2",
            },
        ]);
    });

    it("should be able to search contacts with q filter", async () => {
        const contacts = [
            {
                id: "test-id-1",
                first_name: "test1",
                last_name: "test1",
                email: "test1@example.com",
                phone: "1234567890",
                username: "test1",
            },
            {
                id: "test-id-2",
                first_name: "test2",
                last_name: "test2",
                email: "test2@example.com",
                phone: "1234567890",
                username: "test2",
            },
        ];

        prismaMock.contact.findMany.mockResolvedValue(contacts);

        prismaMock.contact.count.mockResolvedValue(2);

        const result = await contactRepositoryImpl.search("test", {
            q: "test",
            page: 1,
            per_page: 10,
            order_by: "first_name",
            order_direction: "asc",
        });

        expect(result).toEqual({
            contacts: expect.any(Array),
            count: 2,
        });

        expect(result.contacts.map(contact => contact.props)).toEqual([
            {
                "id": "test-id-1",
                "first_name": "test1",
                "last_name": "test1",
                "email": "test1@example.com",
                "phone": "1234567890",
                "username": "test1",
            },
            {
                "id": "test-id-2",
                "first_name": "test2",
                "last_name": "test2",
                "email": "test2@example.com",
                "phone": "1234567890",
                "username": "test2",
            },
        ]);
    });
});
