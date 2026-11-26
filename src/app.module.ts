import {Module} from "@nestjs/common";
import {DatabaseModule} from "./database/database.module";
import {ConfigModule} from "@nestjs/config";
import configuration from "./config/configuration";
import {envValidationSchema} from "./config/env.validation";
import {LoggingModule} from "./shared/infrastructure/logging/logging.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
            validationSchema: envValidationSchema,
        }),
        DatabaseModule,
        LoggingModule.forRoot(),
    ],
    controllers: [],
    providers: [],
})
export class AppModule {
}
