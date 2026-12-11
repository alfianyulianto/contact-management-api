import {BadRequestException, ConsoleLogger, Injectable, Optional, ParseUUIDPipe, PipeTransform} from "@nestjs/common";

@Injectable()
export class UUIDParamPipe implements PipeTransform {
    private readonly uuidPipe: ParseUUIDPipe;

    constructor(@Optional() private logger?: ConsoleLogger) {
        this.uuidPipe = new ParseUUIDPipe();
    }

    async transform(value: any, metadata: any) {
        try {
            return await this.uuidPipe.transform(value, metadata);
        } catch (err) {
            this.logger?.setContext("UuidParamPipe");
            this.logger?.warn("Invalid UUID format for parameter", {
                "params": {
                    [metadata.data]: value,
                },

            });

            throw new BadRequestException({
                message: `Invalid UUID format for parameter ${metadata.data}`,
            });
        }
    }
}