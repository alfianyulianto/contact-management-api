import {NestFactory} from "@nestjs/core";
import {AppModule} from "./app.module";
import {ConfigService} from "@nestjs/config";
import {WinstonService} from "./shared/infrastructure/logging/winston/winston.service";

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        logger: new WinstonService(),
    });


    app.setGlobalPrefix("api/v1");

    const configService: ConfigService = app.get(ConfigService);

    await app.listen(configService.get<number>("app.port", {infer: true}));
}

bootstrap();
