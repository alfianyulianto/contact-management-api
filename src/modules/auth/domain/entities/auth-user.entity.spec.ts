import {AuthUser} from "./auth-user.entity";

describe("AuthUser", () => {
    it("should create a new auth user", () => {
        expect(AuthUser.create({"username": "test", "password": "test", "name": "test"})).toEqual({
            "props": {
                username: "test",
                password: "test",
                name: "test",
            },
        });
    });

    it("should get the username", () => {
        const authUser = AuthUser.create({"username": "test", "password": "test", "name": "test"});
        expect(authUser.props.username).toBe("test");
    });
});
