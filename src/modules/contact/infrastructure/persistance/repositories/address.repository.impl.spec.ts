import {AddressRepositoryImpl} from "./address.repository.impl";
import {DeepMockProxy, mockDeep} from "jest-mock-extended";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {Address} from "../../../domain/entities/address.entity";

describe("AddressRepositoryImplService", () => {
    let addressRepositoryImpl: AddressRepositoryImpl;
    let mockPrisma: DeepMockProxy<PrismaService>;

    beforeEach(async () => {
        mockPrisma = mockDeep<PrismaService>();
        addressRepositoryImpl = new AddressRepositoryImpl(mockPrisma);
    });

    it("should be defined", () => {
        expect(addressRepositoryImpl).toBeDefined();
    });

    it("should be able to create an address", async () => {
        const address = {
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        };

        mockPrisma.address.create.mockResolvedValue(address);

        const result = await addressRepositoryImpl.create(Address.create(address));
        expect(result.props).toEqual({
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });
    });

    it("should be able to create many addresses", async () => {
        const address = [
            {
                id: "test-address-id-1",
                contact_id: "test-contact-id-1",
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "12345",
            },
        ];

        mockPrisma.address.createMany.mockResolvedValue({count: address.length});

        const result = await addressRepositoryImpl.createMany(address.map(addr => Address.create(addr)));
        expect(result).toHaveLength(1);
        expect(result[0].props).toEqual({
            id: "test-address-id-1",
            contact_id: "test-contact-id-1",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });
    });

    it("should be able to find an address by its ID", async () => {
        const address = {
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        };

        mockPrisma.address.findUnique.mockResolvedValue(address);

        const result = await addressRepositoryImpl.findById("test", "test-contact-id", "test-address-id");
        expect(result!.props).toEqual({
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });
    });

    it("should return null when address is not found in find by ID", async () => {
        mockPrisma.address.findUnique.mockResolvedValue(null);

        await expect(addressRepositoryImpl.findById("test", "test-contact-id", "test-address-id")).resolves.toBeNull();
    });

    it("should update an address", async () => {
        const address = {
            id: "test-address-id",
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        };

        mockPrisma.address.update.mockResolvedValue(address);

        const result = await addressRepositoryImpl.update("test", "test-contact-id", Address.create(address));
        expect(result!.props).toEqual(address);
    });

    it("should delete an address", async () => {
        mockPrisma.address.deleteMany.mockResolvedValue({count: 1});

        const result = await addressRepositoryImpl.delete("test", "test-contact-id", "test-address-id");
        expect(result).toEqual({count: 1});
    });

    it("should find all addresses for a contact", async () => {
        const addresses = [
            {
                id: "test-address-id-1",
                contact_id: "test-contact-id",
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "12345",

            },
        ];
        mockPrisma.address.findMany.mockResolvedValue(addresses);

        const results = await addressRepositoryImpl.findByContactId("test", "test-contact-id");
        expect(results.map(result => result.props)).toEqual(addresses);
    });
});
