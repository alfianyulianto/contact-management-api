import {ConsoleLogger, Injectable, OnModuleDestroy, OnModuleInit} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import {PrismaMariaDb} from "@prisma/adapter-mariadb";
import {LogEvent, LogLevel, PrismaClientOptions, QueryEvent} from "../../../generated/prisma/internal/prismaNamespace";
import {PrismaClient} from "../../../generated/prisma/client";


@Injectable()
//@ts-ignore
export class PrismaService extends PrismaClient<PrismaClientOptions, LogLevel> implements OnModuleInit, OnModuleDestroy {

    public readonly client: PrismaClient;

    constructor(
        private configService: ConfigService,
        private logger: ConsoleLogger,
    ) {
        const adapter = new PrismaMariaDb({
            host: configService.get("database.host"),
            port: configService.get("database.port"),
            user: configService.get("database.user"),
            password: configService.get("database.password"),
            database: configService.get("database.name"),
            allowPublicKeyRetrieval: true,
        });

        super({
            adapter,
            log: [
                {
                    emit: "event",
                    level: "query",
                },
                {
                    emit: "event",
                    level: "info",
                },
                {
                    emit: "event",
                    level: "warn",
                },
                {
                    emit: "event",
                    level: "error",
                },
            ],
        });
    }

    onModuleInit() {
        this.logger.setContext("PrismaService");

        this.logger.log("Prisma client initialized", {
            "params": {
                "databaseHost": this.configService.get("database.host"),
                "databasePort": this.configService.get("database.port"),
                "databaseUser": this.configService.get("database.user"),
                "databasePassword": this.configService.get("database.password"),
                "databaseName": this.configService.get("database.name"),
            },
        });

        this.$on("query", (event: QueryEvent) => {
            this.logger.log("Query from prisma", event);
        });

        this.$on("info", (event: LogEvent) => {
            this.logger.log("Info from prisma", {
                "cause": event.message,
                "target": event.target,
            });
        });

        this.$on("warn", (event: LogEvent) => {
            this.logger.warn("Warning from prisma", {
                "cause": event.message,
                "target": event.target,
            });
        });

        this.$on("error", (event: LogEvent) => {
            this.logger.error("Prisma client error", {
                "cause": event.message,
                "target": event.target,
            });
        });
    }

    async onModuleDestroy() {
        await this.$disconnect();
        this.logger.log("Prisma client destroyed", "PrismaService");
    }
}