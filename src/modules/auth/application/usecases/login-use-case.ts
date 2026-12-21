import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {AUTH_TOKENS} from "../../auth.token";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {LoginInput} from "../dtos/login.dto";
import bcrypt from "bcrypt";
import {InvalidCredentialExceptions} from "../../domain/exceptions/invalid-credential.exceptions";
import {TokenService} from "@nestjs/authentication";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import type {Cache} from "cache-manager";

@Injectable()
export class LoginUseCase {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
        private readonly tokenService: TokenService,
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    ) {
    }

    async execute(input: LoginInput): Promise<{ access_token: string }> {
        const user = await this.authRepository.findByUsername(input.username);

        if (!user) {
            this.logger.warn("Invalid username or password");
            throw new InvalidCredentialExceptions();
        }

        const isMatch = await bcrypt.compare(input.password, user.password);
        if (!isMatch) {
            this.logger.warn("Invalid username or password");
            throw new InvalidCredentialExceptions();
        }

        const pair = await this.tokenService.issue(user.username, {
            method: "password",
            claims: {amr: ["pwd"]},
        });

        await this.cacheManager.set(`access_token:${user.username}`, true, pair.expiresIn * 1000);

        return {
            access_token: pair.accessToken,
        };
    }
}
