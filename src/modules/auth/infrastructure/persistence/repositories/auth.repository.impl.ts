import {HttpException, HttpStatus, Injectable} from "@nestjs/common";
import {AuthUser} from "../../../domain/entities/auth-user.entity";
import {AuthRepository} from "../../../domain/repositories/auth.repository.interface";
import {PrismaService} from "../../../../../database/prisma/prisma.service";

@Injectable()
export class AuthRepositoryImpl implements AuthRepository {
    constructor(private readonly prismaService: PrismaService) {
    }

    async register(authUser: AuthUser): Promise<AuthUser> {
        try {
            const result = await this.prismaService.user.create({
                data: {
                    username: authUser.username,
                    password: authUser.password,
                    name: authUser.name,
                },
            });

            return AuthUser.create({...result});
        } catch (error) {
            throw new HttpException("Error occurred while registering user", HttpStatus.INTERNAL_SERVER_ERROR, {
                cause: error,
            });
        }

    }

    async findByUsername(username: string): Promise<AuthUser | null> {
        try {
            const result = await this.prismaService.user.findUnique({
                where: {
                    username,
                },
            });

            if (!result) return null;
            return AuthUser.create({...result});
        } catch (error) {
            throw new HttpException("Error occurred while registering user", HttpStatus.INTERNAL_SERVER_ERROR, {
                cause: error,
            });
        }
    }

}
