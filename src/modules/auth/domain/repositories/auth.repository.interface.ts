import {AuthUser} from "../entities/auth-user.entity";

export interface AuthRepository {
    register(authUser: AuthUser): Promise<AuthUser>;

    findByUsername(username: string): Promise<AuthUser | null>;

    findByUsernameWhichCurrentAuthenticatedUsername(currentAuthenticatedUsername: string, inputUsername: string): Promise<AuthUser | null>;

    update(username: string, authUser: AuthUser): Promise<AuthUser>;
}
