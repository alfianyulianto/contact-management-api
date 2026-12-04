import {IsMatchPasswordDecoratorConstraint} from "./is-match-password.decorator";

describe("IsMatchPasswordDecorator", () => {
    it("should be defined", () => {
        expect(new IsMatchPasswordDecoratorConstraint()).toBeDefined();
    });
});
