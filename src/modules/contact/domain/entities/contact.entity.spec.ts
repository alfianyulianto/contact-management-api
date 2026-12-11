import {ContactEntity} from "./contact.entity";

describe("ContactEntity", () => {
    it("should create a new contact", () => {
        const contact = ContactEntity.create({
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "123-456-7890",
            username: "testuser",
        });
        expect(contact.id).toBeDefined();
        expect(contact.props.first_name).toBeDefined();
        expect(contact.props.last_name).toBeDefined();
        expect(contact.props.email).toBeDefined();
        expect(contact.props.phone).toBeDefined();
    });

    it("should get the first name", () => {
        const contact = ContactEntity.create({
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "testuser",
        });
        expect(contact.props.first_name).toBe("test");
    });

    it("should get last_name and email including null fallback", () => {
        const contactWithNull = ContactEntity.create({
            first_name: "test",
            last_name: null,
            email: null,
            phone: "1234567890",
            username: "testuser",
        });

        expect(contactWithNull.last_name).toBeNull();
        expect(contactWithNull.email).toBeNull();

        const contactWithValue = ContactEntity.create({
            first_name: "test",
            last_name: "test",
            email: "test@example.com",
            phone: "1234567890",
            username: "testuser",
        });

        expect(contactWithValue.last_name).toBe("test");
        expect(contactWithValue.email).toBe("test@example.com");
    });

    it("should update properties via setter", () => {
        const contact = ContactEntity.create({
            first_name: "test",
            last_name: null,
            email: null,
            phone: "1234567890",
            username: "testuser",
        });

        contact.first_name = "test-updated";
        contact.last_name = "test-updated";
        contact.email = "test-updated@example.com";
        contact.phone = "0987654321";
        contact.username = "test-updated";

        expect(contact.first_name).toBe("test-updated");
        expect(contact.last_name).toBe("test-updated");
        expect(contact.email).toBe("test-updated@example.com");
        expect(contact.phone).toBe("0987654321");
        expect(contact.username).toBe("test-updated");
    });
});
