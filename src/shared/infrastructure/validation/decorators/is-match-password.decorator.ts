import {registerDecorator, ValidationArguments, ValidationOptions, ValidatorConstraintInterface} from "class-validator";

export class IsMatchPasswordDecoratorConstraint implements ValidatorConstraintInterface {
    validate(value: any, args: ValidationArguments): Promise<boolean> | boolean {
        const [relatedPropertyName] = args.constraints;
        const relatedValue = (args.object as any)[relatedPropertyName];
        return value === relatedValue;
    }
}

export const IsMatchPassword = (property: string, validationOptions?: ValidationOptions) => {
    if (validationOptions === undefined) {
        validationOptions = {
            message: (args: ValidationArguments) => {
                return `${args.property.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase()} must match ${property}`;
            },
        };
    }
    return function (object: Object, propertyName: string) {
        registerDecorator({
            name: "isMatchPassword",
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            validator: new IsMatchPasswordDecoratorConstraint(),
            constraints: [property],
        });
    };
};
