import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, JwtBearerProvider, JwtClaims} from "@nestjs/authentication";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {AUTH_TOKENS} from "../../auth.token";
import {CACHE_MANAGER} from "@nestjs/cache-manager";
import type {Cache} from "cache-manager";

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<AuthUser> {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        register: AuthenticationRegistry,
        @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    ) {
        super();
        register.registerProvider(this);
    }

    protected validate({sub, sid}: JwtClaims): Promise<AuthUser | null | undefined> | null | undefined | AuthUser {
        console.log("sub", sub);
        if (sub) {
            return this.cacheManager.get(`access_token:${sub}`).then((sessionId) => {
                if (sid == sessionId) {
                    return this.authRepository.findByUsername(sub);
                }
            });
        }
        return null;
    }
}
