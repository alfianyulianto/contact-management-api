import {
    IsNotEmpty,
    IsOptional,
    IsString,
    IsStrongPassword,
    MaxLength,
    ValidateIf,
    ValidationArguments,
} from "class-validator";
import {Expose} from "class-transformer";
import {IsMatchPassword} from "../../../../../shared/infrastructure/validation/decorators/is-match-password.decorator";

export class UserUpdateRequest {
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    username: string;

    @IsOptional()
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
    password?: string;

    @ValidateIf((obj: UserUpdateRequest) => obj.password !== undefined, {
        message: "confirm password is required when password is present",
    })
    @IsNotEmpty({message: "confirm password is required when password is present"})
    @Expose({
        name: "confirm_password",
    })
    @IsMatchPassword("password")
    @MaxLength(100)
    confirm_password?: string;

    @IsString()
    @MaxLength(100)
    name: string;
}
