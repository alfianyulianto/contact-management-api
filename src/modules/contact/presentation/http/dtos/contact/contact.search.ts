import {IsEnum, IsNumber, IsOptional, IsPositive, IsString, Min} from "class-validator";
import {Type} from "class-transformer";
import "reflect-metadata";

export class ContactSearch {
    @IsOptional()
    @IsString()
    q?: string;

    @IsOptional()
    @IsEnum(["first_name", "email"])
    order_by?: string;

    @IsOptional()
    @IsEnum(["asc", "desc"])
    order_direction?: string;

    @IsOptional()
    @IsNumber()
    @IsPositive()
    @Min(1)
    @Type(() => Number)
    page: number = 1;

    @IsOptional()
    @IsNumber()
    @IsPositive()
    @Min(1)
    @Type(() => Number)
    per_page: number = 10;
}
