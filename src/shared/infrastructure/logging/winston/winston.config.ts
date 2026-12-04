import winston from "winston";

const {combine, timestamp, printf, errors, metadata} = winston.format;
const customFormat = printf(({level, timestamp, message, context, params, stack, ...metadata}) => {
    return JSON.stringify({
        level,
        timestamp,
        message,
        context,
        params,
        stack,
        ...metadata,
    });
});

export const winstonOptions: winston.LoggerOptions = {
    level: "debug",
    format: combine(
        timestamp({
            format: () => Date.now().toString(),
        }),
        errors({stack: true}),
        customFormat,
    ),
    transports: [
        new winston.transports.File({
            filename: "./logs/application.log",
        }),
        new winston.transports.Console({}),
    ],
};