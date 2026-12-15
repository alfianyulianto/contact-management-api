import {RegisterRequest} from "./register.request";
import {Validator} from "class-validator";

const validator = new Validator();

describe("RegisterRequest", () => {
    it("should be defined", () => {
        expect(new RegisterRequest()).toBeDefined();
    });

    it("should validate required fields", () => {
        const request = new RegisterRequest();

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(4);
            expect(errors[0].property).toBe("username");
            expect(errors[1].property).toBe("password");
            expect(errors[2].property).toBe("confirm_password");
            expect(errors[3].property).toBe("name");
        });
    });

    it("should failed validation when password not long enough, not containing a number, and not containing a special character", () => {
        const request = new RegisterRequest();
        request.username = "test";
        request.password = "Test";
        request.confirm_password = "Test123!";
        request.name = "test";

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
        });
    });

    it("should failed validation when password not contain uppercase letter", () => {
        const request = new RegisterRequest();
        request.username = "test";
        request.password = "testaja1#";
        request.confirm_password = "Test123!";
        request.name = "test";

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
        });
    });
});
