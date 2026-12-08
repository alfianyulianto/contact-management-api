import {Module} from "@nestjs/common";
import {DatabaseModule} from "./database/database.module";
import {ConfigModule, ConfigService} from "@nestjs/config";
import configuration from "./config/configuration";
import {envValidationSchema} from "./config/env.validation";
import {LoggingModule} from "./shared/infrastructure/logging/logging.module";
import {AuthModule} from "./modules/auth/auth.module";
import {AuthenticationModule} from "@nestjs/authentication";
import {CommonModule} from "./common/common.module";
import {CacheModule} from "@nestjs/cache-manager";
import { ContactModule } from './modules/contact/contact.module';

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
                    ttl: "60m",
                },
                refreshToken: false,
            }),
            inject: [ConfigService],
        }),
        CommonModule,
        CacheModule.register({
            isGlobal: true,
        }),
        ContactModule,
    ],
    controllers: [],
    providers: [],
})
export class AppModule {
}
