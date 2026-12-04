import {Module} from "@nestjs/common";
import {AuthController} from "./presentation/http/controllers/auth.controller";
import {RegisterUseCase} from "./application/usecases/register.use-case";
import {AuthRepositoryImpl} from "./infrastructure/persistence/repositories/auth.repository.impl";
import {AUTH_TOKENS} from "./auth.token";
import {PrismaService} from "../../database/prisma/prisma.service";

@Module({
    controllers: [AuthController],
    providers: [
        RegisterUseCase,
        {
            provide: AUTH_TOKENS.AUTH_REPOSITORY,
            useClass: AuthRepositoryImpl,
        },
        PrismaService,
    ],
})
export class AuthModule {
}
