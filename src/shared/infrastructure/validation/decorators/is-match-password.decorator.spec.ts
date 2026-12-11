import {IsMatchPassword, IsMatchPasswordDecoratorConstraint} from "./is-match-password.decorator";
import {ValidationArguments} from "class-validator";

describe("IsMatchPasswordDecorator", () => {
    it("should be valid when passwords match", () => {
        const decorator = new IsMatchPasswordDecoratorConstraint();
        const value = "rahasia";
        const args: ValidationArguments = {
            value: value,
            constraints: ["password"],
            targetName: "TestClass",
            object: {password: "rahasia"},
            property: "password",
        };
        expect(decorator.validate(value, args)).toBe(true);
    });

    it("should be invalid when passwords do not match", () => {
        const decorator = new IsMatchPasswordDecoratorConstraint();
        const value = "rahasia";
        const args: ValidationArguments = {
            value: value,
            constraints: ["password"],
            targetName: "TestClass",
            object: {password: "rahasia2"},
            property: "password",
        };
        expect(decorator.validate(value, args)).toBe(false);
    });
});

const registerDecoratorMock = jest.fn();

jest.mock("class-validator", () => {
    const actual = jest.requireActual("class-validator");
    return {
        ...actual,
        registerDecorator: (...args: unknown[]) => registerDecoratorMock(...args),
    };
});

describe("IsMatchPassword function", () => {
    beforeEach(() => {
        registerDecoratorMock.mockClear();
    });

    it("should register decorator when validationOptions is undefined", () => {
        class DummyForm {
            password!: string;
            confirmPassword!: string;
        }

        const dummy = new DummyForm();
        const decoratorFn = IsMatchPassword("password");
        decoratorFn(dummy, "confirmPassword");

        expect(registerDecoratorMock).toHaveBeenCalledTimes(1);

        const callArg = registerDecoratorMock.mock.calls[0][0];
        expect(callArg.name).toBe("isMatchPassword");
        expect(callArg.target).toBe(DummyForm);
        expect(callArg.propertyName).toBe("confirmPassword");
        expect(callArg.constraints).toEqual(["password"]);
        expect(callArg.validator).toBeInstanceOf(IsMatchPasswordDecoratorConstraint);

        const messageFn = callArg.options?.message as (args: ValidationArguments) => string;
        expect(
            messageFn({
                property: "confirmPassword",
                value: "abc",
                constraints: ["password"],
                targetName: "DummyForm",
                object: dummy,
            }),
        ).toBe("confirm password must match password");
    });

    it("should register decorator when validationOptions is provided", () => {
        class DummyForm {
            password!: string;
            confirmPassword!: string;
        }

        const dummy = new DummyForm();
        const decoratorFn = IsMatchPassword("password", {message: "password dan konfirmasi password harus sama"});
        decoratorFn(dummy, "confirmPassword");

        expect(registerDecoratorMock).toHaveBeenCalledTimes(1);

        const callArg = registerDecoratorMock.mock.calls[0][0];
        expect(callArg.name).toBe("isMatchPassword");
        expect(callArg.target).toBe(DummyForm);
        expect(callArg.propertyName).toBe("confirmPassword");
        expect(callArg.constraints).toEqual(["password"]);
        expect(callArg.validator).toBeInstanceOf(IsMatchPasswordDecoratorConstraint);
        expect(callArg.options?.message).toBe("password dan konfirmasi password harus sama");
    });
});
