import {ConsoleLogger, Injectable} from "@nestjs/common";
import winston from "winston";
import {winstonOptions} from "./winston.config";

@Injectable()
export class WinstonService extends ConsoleLogger {
    private logger = winston.createLogger(winstonOptions);

    log(message: any, context?: string): void;
    log(message: any, ...optionalParams: any[]): void;
    log(message: any, ...optionalParams: [...any, string?]): void {
        this.write("info", message, ...optionalParams);
    }

    error(message: any, context?: string): void;
    error(message: any, stack?: string, context?: string): void;
    error(message: any, ...optionalParams: any[]): void;
    error(message: any, ...optionalParams: any[]) {
        this.write("error", message, ...optionalParams);
    }

    debug(message: any, context?: string): void;
    debug(message: any, ...optionalParams: [...any, string?]): void;
    debug(message: any, ...optionalParams: [...any, string?]) {
        this.write("debug", message, ...optionalParams);
    };

    warn(message: any, context?: string): void
    warn(message: any, ...optionalParams: any[]): void;
    warn(message: any, ...optionalParams: any[]) {
        this.write("warn", message, ...optionalParams);
    }

    private write(level: string, message: any, ...optionalParams: any[]): void {
        const meta = {
            context: this.context,
        };

        if (optionalParams.length > 0 && typeof optionalParams[0] === "string" && typeof optionalParams[1] === "undefined") {
            meta.context = optionalParams[0];
        } else if (optionalParams.length > 1 && typeof optionalParams[0] === "string" && typeof optionalParams[1] === "string") {
            Object.assign(meta, {stack: optionalParams[0]});
            meta.context = optionalParams[1];
        } else {
            Object.assign(meta, ...optionalParams);
        }

        this.logger.log(level, message, meta);
    }
}