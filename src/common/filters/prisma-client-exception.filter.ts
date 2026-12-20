import {ArgumentsHost, Catch, ConsoleLogger, ExceptionFilter, HttpStatus} from "@nestjs/common";
import {
    PrismaClientInitializationError,
    PrismaClientKnownRequestError,
    PrismaClientValidationError,
} from "../../../generated/prisma/internal/prismaNamespace";
import {Response} from "express";

@Catch(PrismaClientKnownRequestError, PrismaClientInitializationError, PrismaClientValidationError)
export class PrismaClientExceptionFilter implements ExceptionFilter {
    constructor(private logger: ConsoleLogger) {
    }

    catch(exception: PrismaClientKnownRequestError | PrismaClientInitializationError | PrismaClientValidationError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        if (exception instanceof PrismaClientInitializationError) {
            this.logger.error(`Prisma Client initialization error: ${exception.message}`, exception.stack, PrismaClientInitializationError.name);
            return response.status(HttpStatus.SERVICE_UNAVAILABLE).json({
                message: "Database unavailable",
            });
        }

        if (exception instanceof PrismaClientValidationError) {
            this.logger.warn(`Prisma Client validation error: ${exception.message}`, {
                stack: exception.stack,
                context: PrismaClientValidationError.name,
            });
            return response.status(HttpStatus.BAD_REQUEST).json({
                message: "Invalid database request parameters",
            });
        }

        this.logger.setContext(PrismaClientKnownRequestError.name);
        switch (exception.code) {
            case "P1000":
            case "P1001":
            case "P1002":
            case "P1010":
                this.logger.error(`Database connection error: ${exception.message}`, exception.stack);
                response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
                    message: "Database connection error",
                });
                break;
            case "P2000":
                this.logger.warn(`Validation error: ${exception.message}`, exception.stack);
                response.status(HttpStatus.BAD_REQUEST).json({
                    message: exception.message,
                });
                break;
            case "P2002":
            case "P2003":
            case "P2004":
                this.logger.warn(`Validation error: ${exception.message}`, exception.stack);
                response.status(HttpStatus.CONFLICT).json({
                    message: exception.message,
                });
                break;
            case "P2025":
                this.logger.warn(`Record not found: ${exception.message}`, exception.stack);
                response.status(HttpStatus.NOT_FOUND).json({
                    message: exception.message,
                });
                break;
            default:
                this.logger.error(`Unhandled Prisma Client exception: ${exception.message}`, exception.stack);
                response.status(500).json({
                    message: "Internal server error",
                });
        }
    }
}
