import {Module} from "@nestjs/common";
import {DatabaseModule} from "./database/database.module";
import {ConfigModule, ConfigService} from "@nestjs/config";
import configuration from "./config/configuration";
import {envValidationSchema} from "./config/env.validation";
import {LoggingModule} from "./shared/infrastructure/logging/logging.module";
import {AuthModule} from "./modules/auth/auth.module";
import {AuthenticationModule} from "@nestjs/authentication";
import {CommonModule} from "./common/common.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [configuration],
            validationSchema: envValidationSchema,
        }),
        DatabaseModule,
        LoggingModule.forRoot(),
        AuthModule,
        AuthenticationModule.forRootAsync({
            useFactory: (configService: ConfigService) => ({
                session: {
                    // ...
                },
                accessToken: {
                    key: configService.getOrThrow<string>("jwt.secret"),
                    algorithm: "HS256",
                    expiresIn: "60m",
                },
                refreshToken: {
                    ttl: "7d",
                },
            }),
            inject: [ConfigService],
        }),
        CommonModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {
}
