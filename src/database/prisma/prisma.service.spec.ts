import {Test, TestingModule} from "@nestjs/testing";
import {PrismaService} from "./prisma.service";
import {ConfigService} from "@nestjs/config";
import {ConsoleLogger} from "@nestjs/common";

describe("PrismaService", () => {
    let service: PrismaService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [PrismaService, ConfigService, ConsoleLogger],
        }).compile();

        service = module.get<PrismaService>(PrismaService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });
});
