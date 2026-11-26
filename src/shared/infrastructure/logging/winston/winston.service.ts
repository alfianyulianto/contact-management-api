import {ConsoleLogger, Injectable, OnModuleDestroy} from "@nestjs/common";
import winston from "winston";
import {winstonOptions} from "./winston.config";

const loggerInstance = winston.createLogger(winstonOptions);

@Injectable()
export class WinstonService extends ConsoleLogger implements OnModuleDestroy {
    private logger = loggerInstance;

    private static _context?: string;

    setContext(context: string) {
        WinstonService._context = context;
        super.setContext(context);
    }

    // log(message: any, context?: string): void;
    log(message: any, ...optionalParams: any[]) {
        WinstonService.write("info", message, ...optionalParams);
    }

    // error(message: any, context?: string): void;
    error(message: any, stack?: string, context?: string): void;
    error(message: any, ...optionalParams: any[]) {
        WinstonService.write("error", message, ...optionalParams);
    }

    // warn(message: any, context?: string): void
    warn(message: any, ...optionalParams: any[]) {
        WinstonService.write("warn", message, ...optionalParams);
    }

    static write(level: string, message: any, ...optionalParams: any[]): void {

        const winston = new WinstonService();

        const meta = {
            context: this._context,
        };

        if (optionalParams.length > 0 && typeof optionalParams[0] === "string" && typeof optionalParams[1] === "undefined") {
            meta.context = optionalParams[0];
        } else if (optionalParams.length > 1 && typeof optionalParams[0] === "string" && typeof optionalParams[1] === "string") {
            Object.assign(meta, {stack: optionalParams[0]});
            meta.context = optionalParams[1];
        } else {
            Object.assign(meta, ...optionalParams);
        }

        winston.logger.log(level, message, meta);
    }

    onModuleDestroy() {
        this.logger.close();
    }
}