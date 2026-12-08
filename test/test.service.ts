import {PrismaService} from "../src/database/prisma/prisma.service";
import {Injectable} from "@nestjs/common";
import bcrypt from "bcrypt";

@Injectable()
export class TestService {
    constructor(
        private readonly prismaService: PrismaService,
    ) {
    }

    async deleteUser(): Promise<void> {
        await this.prismaService.user.deleteMany({
            where: {
                username: "test",
            },
        });
    }

    async createUser(): Promise<void> {
        await this.prismaService.user.create({
            data: {
                username: "test",
                password: await bcrypt.hash("Test123#", 10),
                name: "test",
            },
        });
    }

    async deleteContactByUsername(): Promise<void> {
        await this.prismaService.contact.deleteMany({
            where: {
                user: {
                    username: "test",
                },
            },
        });
    }
}