import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import type {Cache} from "cache-manager";
import {AuthUser} from "../../domain/entities/auth-user.entity";

@Injectable()
export class LogoutUseCase {
    constructor(
        private logger: ConsoleLogger,
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    ) {
    }

    async execute(auth: AuthUser): Promise<void> {
        this.logger.debug(`Logout user: ${auth.username}`);
        await this.cacheManager.del(`access_token:${auth.username}`);
    }
}
