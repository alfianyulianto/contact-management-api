import {Test, TestingModule} from "@nestjs/testing";
import {PrismaService} from "./prisma.service";
import {ConfigService} from "@nestjs/config";
import {ConsoleLogger} from "@nestjs/common";
import {LogEvent, QueryEvent} from "../../../generated/prisma/internal/prismaNamespace";

describe("PrismaService", () => {
    let service: PrismaService;
    let logger: ConsoleLogger;
    let configService: ConfigService;


    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [PrismaService, ConfigService, ConsoleLogger],
        }).compile();

        service = module.get<PrismaService>(PrismaService);
        logger = module.get<ConsoleLogger>(ConsoleLogger);
        configService = module.get<ConfigService>(ConfigService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });

    it("should initialize the database connection", () => {
        jest.spyOn(configService, "get").mockImplementation((key: string) => {
            const map: Record<string, unknown> = {
                "database.host": "localhost",
                "database.port": 3306,
                "database.user": "root",
                "database.password": "root",
                "database.name": "test_db",
            };
            return map[key];
        });

        const setContextSpy = jest.spyOn(logger, "setContext");
        const logSpy = jest.spyOn(logger, "log");
        const errorSpy = jest.spyOn(logger, "error");

        service.onModuleInit();

        expect(setContextSpy).toHaveBeenCalledWith("PrismaService");
        expect(logSpy).toHaveBeenCalledWith("Prisma client initialized", {
            "params": {
                "databaseHost": "localhost",
                "databasePort": 3306,
                "databaseUser": "root",
                "databasePassword": "root",
                "databaseName": "test_db",
            },
        });
        expect(errorSpy).not.toHaveBeenCalled();
    });

    it("should destroy the database connection", () => {
        const logSpy = jest.spyOn(logger, "log");
        service.onModuleDestroy();

        expect(logSpy).not.toHaveBeenCalledWith("Prisma client destroyed", "PrismaService");
    });

    it("should log query event when query listener is triggered", () => {
        const onSpy = jest.spyOn(service, "$on").mockImplementation((() => undefined) as never);
        const logSpy = jest.spyOn(logger, "log").mockImplementation(() => undefined);

        service.onModuleInit();

        const queryCall = onSpy.mock.calls.find(([eventName]) => (eventName as string) === "query");
        const queryCallback = queryCall?.[1] as ((event: QueryEvent) => void) | undefined;

        expect(queryCallback).toBeDefined();

        const mockQueryEvent = {
            timestamp: new Date("2026-12-11T00:00:00.000Z"),
            query: "SELECT * FROM `User` WHERE `username` = ?",
            params: "[\"test\"]",
            duration: 5,
            target: "PrismaClient",
        } as QueryEvent;

        queryCallback?.(mockQueryEvent);

        expect(logSpy).toHaveBeenCalledWith("Query from prisma", mockQueryEvent);
    });

    it("should log info event when info listener is triggered", () => {
        const onSpy = jest.spyOn(service, "$on").mockImplementation((() => undefined) as never);
        const logSpy = jest.spyOn(logger, "log").mockImplementation(() => undefined);

        service.onModuleInit();

        const infoCall = onSpy.mock.calls.find(([eventName]) => (eventName as string) === "info");
        const infoCallback = infoCall?.[1] as ((event: LogEvent) => void) | undefined;

        expect(infoCallback).toBeDefined();

        const mockLogEvent = {
            timestamp: new Date("2026-12-11T00:00:00.000Z"),
            message: "Database info message",
            target: "quaint::connector",
        } as LogEvent;

        infoCallback?.(mockLogEvent);

        expect(logSpy).toHaveBeenCalledWith("Info from prisma", {
            cause: "Database info message",
            target: "quaint::connector",
        });
    });

    
});
