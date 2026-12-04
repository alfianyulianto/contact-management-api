import {Module} from "@nestjs/common";
import {AuthController} from "./presentation/http/controllers/auth.controller";
import {RegisterUseCase} from "./application/usecases/register.use-case";
import {AuthRepositoryImpl} from "./infrastructure/persistence/repositories/auth.repository.impl";
import {AUTH_TOKENS} from "./auth.token";
import {PrismaService} from "../../database/prisma/prisma.service";
import {LoginUseCase} from "./application/usecases/login-use-case";
import {JwtAuthProvider} from "./infrastructure/jwt/jwt-auth.provider";

@Module({
    controllers: [AuthController],
    providers: [
        RegisterUseCase,
        {
            provide: AUTH_TOKENS.AUTH_REPOSITORY,
            useClass: AuthRepositoryImpl,
        },
        PrismaService,
        LoginUseCase,
        JwtAuthProvider,
    ],
})
export class AuthModule {
}
