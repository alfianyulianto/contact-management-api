import {IsNotEmpty, IsString, IsStrongPassword, MaxLength, ValidationArguments} from "class-validator";
import {IsMatchPassword} from "../../../../../shared/infrastructure/validation/decorators/is-match-password.decorator";
import {Expose} from "class-transformer";

export class RegisterRequest {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    username: string;

    @IsNotEmpty()
    @IsStrongPassword({
        minLength: 8,
        minLowercase: 1,
        minUppercase: 1,
        minNumbers: 1,
        minSymbols: 1,
    }, {
        message: (args: ValidationArguments) => {
            let message: string[] = [];
            const {minLength} = args.constraints[0];
            
            args.value = args.value || "";
            if (args.value.length < minLength) {
                message.push(" must be at least " + minLength + " characters long");
            }
            if (/[a-z]/.test(args.value) === false) {
                message.push(" must contain at least one lowercase letter");
            }
            if (/[A-Z]/.test(args.value) === false) {
                message.push(" must contain at least one uppercase letter");
            }
            if (/\d/.test(args.value) === false) {
                message.push(" must contain at least one number");
            }
            if (/[!@#$%^&*(),.?":{}|<>]/.test(args.value) === false) {
                message.push(" must contain at least one symbol");
            }
            return args.property + message.join(",");
        },
    })
    @MaxLength(100)
    password: string;

    @Expose({
        name: "confirm_password",
    })
    @IsMatchPassword("password")
    @MaxLength(100)
    confirm_password: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    name: string;
}
