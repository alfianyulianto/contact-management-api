import {ConsoleLogger, DynamicModule, Module} from "@nestjs/common";
import {WinstonService} from "./winston/winston.service";

@Module({})
export class LoggingModule {
    static forRoot(): DynamicModule {
        return {
            global: true,
            module: LoggingModule,
            providers: [
                WinstonService,
                {
                    provide: ConsoleLogger,
                    useExisting: WinstonService,
                },
            ],
            exports: [ConsoleLogger],
        };
    }
}
