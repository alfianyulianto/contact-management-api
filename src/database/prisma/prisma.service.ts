import {ConsoleLogger, Injectable} from "@nestjs/common";
import {ConfigService} from "@nestjs/config";
import {PrismaMariaDb} from "@prisma/adapter-mariadb";
import {LogEvent, QueryEvent} from "../../../generated/prisma/internal/prismaNamespace";
import {PrismaClient} from "../../../generated/prisma/client";


@Injectable()
export class PrismaService {

    public readonly client: PrismaClient;

    constructor(
        private configService: ConfigService,
        private logger: ConsoleLogger,
    ) {
        this.client = createPrismaClient(this.configService, this.logger);

        this.logger.setContext(PrismaService.name);

        this.logger.log("Prisma Client initialized", {
            params: {
                databaseHost: configService.get("database.host"),
                databasePort: configService.get("database.port"),
                databaseUser: configService.get("database.user"),
                databasePassword: configService.get("database.password"),
                databaseName: configService.get("database.name"),
            },
        });
    }
}

const createPrismaClient = (configService: ConfigService, logger: ConsoleLogger): PrismaClient => {
    const adapter = new PrismaMariaDb({
        host: configService.get("database.host"),
        port: configService.get("database.port"),
        user: configService.get("database.user"),
        password: configService.get("database.password"),
        database: configService.get("database.name"),
    });

    const prisma = new PrismaClient({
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

    prisma.$on("query", (event: QueryEvent) => {
        logger.log("Query from prisma", event);
    });

    prisma.$on("info", (event: LogEvent) => {
        logger.log(event.message, event);
    });

    prisma.$on("warn", (event: LogEvent) => {
        logger.warn(event.message, event);
    });

    prisma.$on("error", (event: LogEvent) => {
        logger.error(event.message, event);
    });

    return prisma;
};