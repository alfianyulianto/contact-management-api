import {Address} from "./address.entity";

describe("AddressEntity", () => {
    it("should create a new address", () => {
        const address = Address.create({
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });

        expect(address.id).toBeDefined();
        expect(address.props.street).toBeDefined();
        expect(address.props.city).toBeDefined();
        expect(address.props.province).toBeDefined();
        expect(address.props.country).toBeDefined();
        expect(address.props.postal_code).toBeDefined();
    });

    it("should get city, province and postal_code including null fallback", () => {
        const address = Address.create({
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: null,
            province: null,
            country: "Test Country",
            postal_code: null,
        });

        expect(address.city).toBeNull();
        expect(address.province).toBeNull();
        expect(address.postal_code).toBeNull();
    });

    it("should get properties via getter", () => {
        const address = Address.create({
            contact_id: "test-contact-id",
            street: "123 Test St",
            city: "Test City",
            province: "Test Province",
            country: "Test Country",
            postal_code: "12345",
        });

        expect(address.id).toBeDefined();
        expect(address.street).toBe("123 Test St");
        expect(address.city).toBe("Test City");
        expect(address.province).toBe("Test Province");
        expect(address.country).toBe("Test Country");
        expect(address.postal_code).toBe("12345");
        expect(address.contact_id).toBe("test-contact-id");
    });
});
