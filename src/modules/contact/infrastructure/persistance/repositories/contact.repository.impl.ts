import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {Injectable} from "@nestjs/common";

@Injectable()
export class ContactRepositoryImpl implements ContactRepository {
    constructor(private readonly prismaService: PrismaService) {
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
