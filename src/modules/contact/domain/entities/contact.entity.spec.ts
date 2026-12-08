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
});
