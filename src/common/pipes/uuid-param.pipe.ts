import {
    ArgumentMetadata,
    BadRequestException,
    ConsoleLogger,
    Injectable,
    Optional,
    ParseUUIDPipe,
    PipeTransform,
} from "@nestjs/common";
import {WinstonService} from "../../shared/infrastructure/logging/winston/winston.service";

@Injectable()
export class UUIDParamPipe implements PipeTransform {
    private readonly uuidPipe: ParseUUIDPipe;
    private logger: ConsoleLogger;

    constructor(@Optional() logger?: ConsoleLogger) {
        this.uuidPipe = new ParseUUIDPipe();
        this.logger = logger ?? new WinstonService();
    }

    async transform(value: any, metadata: ArgumentMetadata) {
        try {
            return await this.uuidPipe.transform(value, metadata);
        } catch (err) {
            this.logger?.warn("Invalid UUID format for parameter", {
                "params": {
                    [metadata.data!]: value,
                },

            }, {
                context: UUIDParamPipe.name,
            });

            throw new BadRequestException({
                message: `Invalid UUID format for parameter ${metadata.data}`,
            });
        }
    }
}