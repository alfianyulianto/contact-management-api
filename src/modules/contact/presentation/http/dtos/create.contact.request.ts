import {IsEmail, IsNotEmpty, IsPhoneNumber, MaxLength} from "class-validator";

export class CreateContactRequest {
    @IsNotEmpty()
    @MaxLength(100)
    first_name: string;

    @IsNotEmpty()
    @MaxLength(100)
    last_name?: string;

    @IsNotEmpty()
    @IsEmail()
    @MaxLength(100)
    email?: string;

    @IsNotEmpty()
    @IsPhoneNumber("ID")
    @MaxLength(20)
    phone: string;
}
