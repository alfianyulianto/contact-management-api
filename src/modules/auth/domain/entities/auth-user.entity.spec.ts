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

    it("should update properties via setter", () => {
        const authUser = AuthUser.create({"username": "test", "password": "test", "name": "test"});
        authUser.username = "test-updated";
        authUser.password = "test-updated";
        authUser.name = "test-updated";
        expect(authUser.username).toBe("test-updated");
        expect(authUser.password).toBe("test-updated");
        expect(authUser.name).toBe("test-updated");
    });
});
