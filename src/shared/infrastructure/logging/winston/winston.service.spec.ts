import {Test, TestingModule} from "@nestjs/testing";
import {WinstonService} from "./winston.service";
import winston from "winston";

describe("WinstonService", () => {
    let service: WinstonService;
    let logSpy: jest.Mock;

    beforeEach(async () => {
        logSpy = jest.fn();
        jest.spyOn(winston, "createLogger").mockReturnValue({
            log: logSpy,
        } as unknown as winston.Logger);

        const module: TestingModule = await Test.createTestingModule({
            providers: [WinstonService],
        }).compile();

        service = module.get<WinstonService>(WinstonService);
    });

    it("should be defined", () => {
        expect(service).toBeDefined();
    });

    it("should override the log method", () => {
        service.log("Test Message", "Test Context");
        expect(logSpy).toHaveBeenCalledWith("info", "Test Message", {context: "Test Context"});
    });

    it("should override the log error method", () => {
        service.error("Test Error", "Test Context");
        expect(logSpy).toHaveBeenCalledWith("error", "Test Error", {context: "Test Context"});
    });

    it("should override the log error method with a stack trace", () => {
        service.error("Test Error", "Error stack...", "Test Context");
        expect(logSpy).toHaveBeenCalledWith("error", "Test Error", {context: "Test Context", stack: "Error stack..."});
    });

    it("should override the log warn method", () => {
        service.warn("Test Warning", "Test Context");
        expect(logSpy).toHaveBeenCalledWith("warn", "Test Warning", {context: "Test Context"});
    });

    it("should override the log debug method", () => {
        service.debug("Test Debug", "Test Context");
        expect(logSpy).toHaveBeenCalledWith("debug", "Test Debug", {context: "Test Context"});
    });

    it("should override the write log method", () => {
    });
});
