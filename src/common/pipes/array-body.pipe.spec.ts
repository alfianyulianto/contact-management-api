import {ArgumentMetadata, BadRequestException, ConsoleLogger} from "@nestjs/common";
import {IsNotEmpty, IsOptional, IsString} from "class-validator";
import {ArrayBodyPipe} from "./array-body.pipe"; // sesuaikan path import

class DummyDto {
    @IsNotEmpty()
    @IsString()
    street: string;

    @IsOptional()
    @IsString()
    city?: string;
}

describe("ArrayBodyPipe", () => {
    let pipe: ArrayBodyPipe<DummyDto>;
    let mockLogger: jest.Mocked<Pick<ConsoleLogger, "warn">>;

    const defaultMetadata: ArgumentMetadata = {
        type: "body",
        metatype: Array,
        data: undefined,
    };

    beforeEach(() => {
        mockLogger = {
            warn: jest.fn(),
        };
        pipe = new ArrayBodyPipe(DummyDto, mockLogger as unknown as ConsoleLogger);
    });

    it("should transform and return an array of DTO instances when all items are valid", async () => {
        const input = [
            {street: "Jl. Pemuda No. 1", city: "Semarang"},
            {street: "Jl. Pandanaran No. 2"},
        ];

        const result = await pipe.transform(input, defaultMetadata);

        expect(result).toHaveLength(2);
        expect(result[0]).toBeInstanceOf(DummyDto);
        expect(result[0]).toEqual({street: "Jl. Pemuda No. 1", city: "Semarang"});
        expect(result[1]).toBeInstanceOf(DummyDto);
        expect(result[1]).toEqual({street: "Jl. Pandanaran No. 2"});
        expect(mockLogger.warn).not.toHaveBeenCalled();
    });

    it("should throw BadRequestException when value is not an array (using default 'body' key)", async () => {
        const invalidInput = {street: "Jl. Pemuda"};

        await expect(pipe.transform(invalidInput, defaultMetadata)).rejects.toThrow(
            BadRequestException,
        );

        try {
            await pipe.transform(invalidInput, defaultMetadata);
        } catch (error: any) {
            expect(error).toBeInstanceOf(BadRequestException);
            expect(error.getResponse()).toEqual({
                message: "Validation failed",
                errors: {
                    body: ["body must be an array"],
                },
            });
            expect(mockLogger.warn).toHaveBeenCalledWith("Validation failed", {
                metadata: {
                    errors: {
                        body: ["body must be an array"],
                    },
                },
                context: ArrayBodyPipe.name,
            });
        }
    });

    it("should use metadata.data as error key when provided", async () => {
        const customMetadata: ArgumentMetadata = {
            type: "body",
            metatype: Array,
            data: "addresses",
        };

        try {
            await pipe.transform("not-an-array", customMetadata);
            fail("Expected BadRequestException to be thrown");
        } catch (error: any) {
            expect(error).toBeInstanceOf(BadRequestException);
            expect(error.getResponse()).toEqual({
                message: "Validation failed",
                errors: {
                    addresses: ["addresses must be an array"],
                },
            });
        }
    });

    it("should throw BadRequestException when array is empty", async () => {
        try {
            await pipe.transform([], defaultMetadata);
            fail("Expected BadRequestException to be thrown");
        } catch (error: any) {
            expect(error).toBeInstanceOf(BadRequestException);
            expect(error.getResponse()).toEqual({
                message: "Validation failed",
                errors: {
                    body: ["body must not be empty"],
                },
            });
            expect(mockLogger.warn).toHaveBeenCalledWith("Validation failed", {
                metadata: {
                    errors: {
                        body: ["body must not be empty"],
                    },
                },
                context: ArrayBodyPipe.name,
            });
        }
    });

    it("should throw BadRequestException with indexed keys when item validation fails", async () => {
        const input = [
            {street: "Jl. Valid No. 1"}, // index 0 valid
            {street: "", city: 12345},   // index 1 invalid
        ];

        try {
            await pipe.transform(input, defaultMetadata);
            fail("Expected BadRequestException to be thrown");
        } catch (error: any) {
            expect(error).toBeInstanceOf(BadRequestException);
            expect(error.getResponse()).toEqual({
                message: "Validation failed",
                errors: {
                    "1.street": ["street should not be empty"],
                    "1.city": ["city must be a string"],
                },
            });
            expect(mockLogger.warn).toHaveBeenCalledWith("Validation failed", {
                metadata: {
                    errors: {
                        "1.street": ["street should not be empty"],
                        "1.city": ["city must be a string"],
                    },
                },
                context: ArrayBodyPipe.name,
            });
        }
    });
});
