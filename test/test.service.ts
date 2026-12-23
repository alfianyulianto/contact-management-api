import {PrismaService} from "../src/database/prisma/prisma.service";
import {Injectable} from "@nestjs/common";
import bcrypt from "bcrypt";

@Injectable()
export class TestService {
    constructor(
        private readonly prismaService: PrismaService,
    ) {
    }

    async deleteUser(username: string = "test"): Promise<void> {
        await this.prismaService.user.deleteMany({
            where: {
                username,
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

    async createContact(): Promise<Record<string, any>> {
        return this.prismaService.contact.create({
            data: {
                first_name: "test",
                last_name: "test",
                email: "test@example.com",
                phone: "081234567890",
                user: {
                    connect: {
                        username: "test",
                    },
                },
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

    async createAddress(contactId: string): Promise<Record<string, any>> {
        return await this.prismaService.address.create({
            data: {
                street: "123 Test St",
                city: "Test City",
                province: "Test Province",
                country: "Test Country",
                postal_code: "54321",
                contact_id: contactId,
            },
        });
    }

    async deleteAddressByContactId(contactId: string): Promise<void> {
        await this.prismaService.address.deleteMany({
            where: {
                contact_id: contactId,
            },
        });
    }
}