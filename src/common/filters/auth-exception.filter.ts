import {ArgumentsHost, Catch, ConsoleLogger, ExceptionFilter, HttpStatus, UnauthorizedException} from "@nestjs/common";
import {Response} from "express";
import {AuthenticationError, JwtError} from "@nestjs/authentication";

@Catch(UnauthorizedException)
export class AuthExceptionFilter implements ExceptionFilter {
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

        if (exception.cause instanceof AuthenticationError || exception.cause instanceof JwtError) {
            return response.status(HttpStatus.UNAUTHORIZED).json({
                message: "Unauthorized",
            });
        }

        return response.status(exception.getStatus()).json({
            message: exception.message,
        });
    }
}
