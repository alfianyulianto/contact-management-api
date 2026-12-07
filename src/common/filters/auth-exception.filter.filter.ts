import {ArgumentsHost, Catch, ConsoleLogger, ExceptionFilter, HttpStatus, UnauthorizedException} from "@nestjs/common";
import {Response} from "express";

@Catch(UnauthorizedException)
export class AuthExceptionFilterFilter implements ExceptionFilter {
    constructor(private logger: ConsoleLogger) {
    }

    catch(exception: UnauthorizedException, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        this.logger.setContext("AuthExceptionFilter");
        this.logger.warn("Unauthorized access attempt: " + exception.message, {
            "stack": exception.stack,
            "cause": exception.cause,
        });

        response.status(HttpStatus.UNAUTHORIZED).json({
            message: "Unauthorized",
        });
    }
}
