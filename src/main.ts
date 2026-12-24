import {NestFactory} from "@nestjs/core";
import {AppModule} from "./app.module";
import {ConfigService} from "@nestjs/config";
import {WinstonService} from "./shared/infrastructure/logging/winston/winston.service";
import {BadRequestException, ValidationPipe} from "@nestjs/common";
import {PrismaClientExceptionFilter} from "./common/filters/prisma-client-exception.filter";
import {AuthExceptionFilter} from "./common/filters/auth-exception.filter";

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        logger: new WinstonService(),
    });

    const logger = app.get(WinstonService);

    app.setGlobalPrefix("api/v1");

    app.useGlobalPipes(new ValidationPipe({
        transform: true,
        errorFormat: "grouped",
        exceptionFactory: (errors) => {
            logger.log("Validation failed", {
                "metadata": {
                    errors,
                },
                "context": ValidationPipe.name,
            });
            return new BadRequestException({
                message: "Validation failed",
                errors: errors.reduce((acc: Record<string, string[]>, error) => {
                    acc[error.property] = Object.values(error.constraints || {});
                    return acc;
                }, {}),
            });
        },
    }));

    app.useGlobalFilters(new PrismaClientExceptionFilter(logger), new AuthExceptionFilter(logger));

    const configService: ConfigService = app.get(ConfigService);

    await app.listen(configService.get<number>("app.port", {infer: true}));
}

bootstrap().then(r => console.log("Application is running...")).catch(e => console.error("Application failed to start", e));
