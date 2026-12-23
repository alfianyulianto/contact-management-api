import {
    ArgumentMetadata,
    BadRequestException,
    ConsoleLogger,
    Injectable,
    Optional,
    PipeTransform,
    type Type,
} from "@nestjs/common";
import {plainToInstance} from "class-transformer";
import {validate} from "class-validator";
import {WinstonService} from "../../shared/infrastructure/logging/winston/winston.service";

@Injectable()
export class ArrayBodyPipe<T extends object> implements PipeTransform<unknown, Promise<T[]>> {
    private readonly logger: ConsoleLogger;

    constructor(
        private readonly itemType: Type<T>,
        @Optional() logger?: ConsoleLogger,
    ) {
        this.logger = logger ?? new WinstonService();
    }

    async transform(value: unknown, metadata: ArgumentMetadata): Promise<T[]> {
        const fieldKey = metadata.data ?? "body";
        if (!Array.isArray(value)) {
            this.logger.warn("Validation failed", {
                metadata: {
                    errors: {
                        [fieldKey]: [`${fieldKey} must be an array`],
                    },
                },
                context: ArrayBodyPipe.name,
            });
            throw new BadRequestException({
                message: "Validation failed",
                errors: {
                    [fieldKey]: [`${fieldKey} must be an array`],
                },
            });
        }

        if (value.length === 0) {
            this.logger.warn("Validation failed", {
                metadata: {
                    errors: {
                        [fieldKey]: [`${fieldKey} must not be empty`],
                    },
                },
                context: ArrayBodyPipe.name,
            });
            throw new BadRequestException({
                message: "Validation failed",
                errors: {
                    [fieldKey]: [`${fieldKey} must not be empty`],
                },
            });
        }

        const instances: T[] = [];
        const errors: Record<string, string[]> = {};

        for (let i = 0; i < value.length; i++) {
            const object = plainToInstance(this.itemType, value[i]);
            const itemErrors = await validate(object);

            if (itemErrors.length > 0) {
                for (const err of itemErrors) {
                    const key = `${i}.${err.property}`;
                    errors[key] = Object.values(err.constraints || {});
                }
            } else {
                instances.push(object);
            }
        }

        if (Object.keys(errors).length > 0) {
            this.logger.warn("Validation failed", {
                metadata: {
                    errors,
                },
                context: ArrayBodyPipe.name,
            });
            throw new BadRequestException({
                message: "Validation failed",
                errors,
            });
        }

        return instances;
    }
}
