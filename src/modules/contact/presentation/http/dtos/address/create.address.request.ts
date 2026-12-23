import {IsNotEmpty, IsOptional, IsString, MaxLength} from "class-validator";

export class CreateAddressRequest {
    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    street: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    city?: string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    province?: string;

    @IsNotEmpty()
    @IsString()
    @MaxLength(255)
    country: string;
    
    @IsOptional()
    @IsString()
    @MaxLength(255)
    postal_code?: string;
}
