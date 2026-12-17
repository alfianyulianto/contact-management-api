import {UserUpdateRequest} from "./user.update.request";
import {Validator} from "class-validator";

const validator = new Validator();
describe("UserUpdateRequest", () => {
    it("should be defined", () => {
        expect(new UserUpdateRequest()).toBeDefined();
    });

    it("should validate required fields", () => {
        const request = new UserUpdateRequest();

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
            expect(errors[0].property).toBe("username");
            expect(errors[1].property).toBe("name");
        });
    });

    it("should failed validation when password not long enough, not containing a number, and not containing a special character", () => {
        const request = new UserUpdateRequest();
        request.username = "test";
        request.password = "Test";
        request.confirm_password = "Test123!";
        request.name = "test";

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
        });
    });

    it("should failed validation when password not contain uppercase letter", () => {
        const request = new UserUpdateRequest();
        request.username = "test";
        request.password = "testaja1#";
        request.confirm_password = "Test123!";
        request.name = "test";

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
        });
    });

    it("should failed validation when password is empty", () => {
        const request = new UserUpdateRequest();
        request.username = "test";
        request.password = "";
        request.confirm_password = "";
        request.name = "test";

        return validator.validate(request).then((errors) => {
            expect(errors.length).toBe(2);
        });
    });
});
