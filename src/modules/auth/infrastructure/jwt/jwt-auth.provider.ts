import {Inject, Injectable} from "@nestjs/common";
import {AuthenticationRegistry, JwtBearerProvider, JwtClaims} from "@nestjs/authentication";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {AUTH_TOKENS} from "../../auth.token";

@Injectable()
export class JwtAuthProvider extends JwtBearerProvider<AuthUser> {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        register: AuthenticationRegistry
        ,
    ) {
        super({realm: "MyApp"});
        register.registerProvider(this);
    }

    protected validate({sub}: JwtClaims): Promise<AuthUser | null | undefined> | null | undefined | AuthUser {
        return sub ? this.authRepository.findByUsername(sub) : null;
    }
}
