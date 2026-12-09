import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {Injectable} from "@nestjs/common";

@Injectable()
export class ContactRepositoryImpl implements ContactRepository {
    constructor(private readonly prismaService: PrismaService) {
    }

    async delete(contactId: string): Promise<{ count: number }> {
        return this.prismaService.contact.deleteMany({
            where: {
                id: contactId,
            },
        });
    }

    async findById(contactId: string): Promise<ContactEntity | null> {
        const result = await this.prismaService.contact.findUnique({
            where: {
                id: contactId,
            },
        });
        if (!result) return null;
        return ContactEntity.create({...result});
    }

    async update(contact: ContactEntity): Promise<ContactEntity> {
        const result = await this.prismaService.contact.update({
            where: {
                id: contact.props.id,
            },
            data: {
                ...contact.props,
            },
        });
        return ContactEntity.create({...result});
    }

    async create(contact: ContactEntity): Promise<ContactEntity> {
        const result = await this.prismaService.contact.create({
            data: {
                ...contact.props,
            },
        });
        return ContactEntity.create({...result});
    }
}
