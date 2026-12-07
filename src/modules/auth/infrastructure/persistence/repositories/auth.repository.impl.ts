import {Injectable} from "@nestjs/common";
import {AuthUser} from "../../../domain/entities/auth-user.entity";
import {AuthRepository} from "../../../domain/repositories/auth.repository.interface";
import {PrismaService} from "../../../../../database/prisma/prisma.service";

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
    constructor(private readonly prismaService: PrismaService) {
    }

    async findByUsernameWhichCurrentAuthenticatedUsername(currentAuthenticatedUsername: string, inputUsername: string): Promise<AuthUser | null> {
        const result = await this.prismaService.user.findUnique({
            where: {
                username: currentAuthenticatedUsername,
                NOT: {
                    username: inputUsername,
                },
            },
        });

        if (!result) return null;
        return AuthUser.create({...result});
    }

    async register(authUser: AuthUser): Promise<AuthUser> {
        const result = await this.prismaService.user.create({
            data: {
                username: authUser.username,
                password: authUser.password,
                name: authUser.name,
            },
        });

        return AuthUser.create({...result});
    }

    async findByUsername(username: string): Promise<AuthUser | null> {
        const result = await this.prismaService.user.findUnique({
            where: {
                username,
            },
        });

        if (!result) return null;
        return AuthUser.create({...result});
    }

    async update(username: string, authUser: AuthUser): Promise<AuthUser> {
        const result = await this.prismaService.user.update({
            where: {
                username,
            },
            data: {
                username: authUser.username,
                password: authUser.password,
                name: authUser.name,
            },
        });

        return AuthUser.create({...result});
    }
}
