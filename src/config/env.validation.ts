import {z} from "zod";

export const envValidationSchema = z.object({
    APP_NAME: z.string().nonempty(),
    APP_PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_USER: z.string().nonempty(),
    DATABASE_PASSWORD: z.string().nonempty(),
    DATABASE_NAME: z.string().nonempty(),
    DATABASE_HOST: z.string().nonempty(),
    DATABASE_PORT: z.coerce.number().int().positive(),
    JWT_SECRET: z.string().nonempty(),
});