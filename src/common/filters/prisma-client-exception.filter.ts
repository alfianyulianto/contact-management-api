import {ArgumentsHost, Catch, ExceptionFilter, HttpStatus} from "@nestjs/common";
import {PrismaClientKnownRequestError} from "../../../generated/prisma/internal/prismaNamespace";
import {Response} from "express";

@Catch(PrismaClientKnownRequestError)
export class PrismaClientExceptionFilter<T> implements ExceptionFilter {
    catch(exception: PrismaClientKnownRequestError, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        switch (exception.code) {
            case "P2000":
                response.status(HttpStatus.BAD_REQUEST).json({
                    message: exception.message,
                });
                break;
            case "P2002":
                response.status(HttpStatus.CONFLICT).json({
                    message: exception.message,
                });
                break;
            case "P2025":
                response.status(HttpStatus.NOT_FOUND).json({
                    message: exception.message,
                });
                break;
            default:
                response.status(500).json({
                    message: "Internal server error",
                });
        }


    }
}
