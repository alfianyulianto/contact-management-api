import {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {PrismaService} from "../../../../../database/prisma/prisma.service";
import {ContactEntity} from "../../../domain/entities/contact.entity";
import {Injectable} from "@nestjs/common";
import {ContactSearchFilter} from "../../../domain/projections/contact-search.projection";
import {ContactWhereInput} from "../../../../../../generated/prisma/models/Contact";

@Injectable()
export class ContactRepositoryImpl implements ContactRepository {
    constructor(private readonly prismaService: PrismaService) {
    }

    async search(username: string, filter: ContactSearchFilter): Promise<{
        contacts: ContactEntity[];
        count: number;
    }> {
        const filterOptions: Array<object> = [];
        if (filter.q) {
            const terms = filter.q.trim().split(/\s+/).filter(Boolean);

            for (const term of terms) {
                filterOptions.push(
                    {first_name: {contains: term}},
                    {email: {contains: term}},
                    {phone: {contains: term}},
                    {addresses: {some: {city: {contains: term}}}},
                    {addresses: {some: {province: {contains: term}}}},
                );
            }
        }

        const whereCondition: ContactWhereInput = {
            username: username,
            ...(filterOptions.length > 0 ? {OR: filterOptions} : {}),
        };

        const contacts = await this.prismaService.contact.findMany({
            where: whereCondition,
            orderBy: [
                {
                    [filter.order_by!]: filter.order_direction,
                },
            ],
            take: filter.per_page,
            skip: (filter.page - 1) * filter.per_page,
        });

        const count = await this.prismaService.contact.count({
            where: whereCondition,
            take: filter.per_page,
            skip: (filter.page - 1) * filter.per_page,
        });

        return {
            contacts: contacts.map(contact => ContactEntity.create({...contact})),
            count,
        };
    }

    async delete(username: string, contactId: string): Promise<{ count: number }> {
        return this.prismaService.contact.deleteMany({
            where: {
                id: contactId,
                username,
            },
        });
    }

    async findById(username: string, contactId: string): Promise<ContactEntity | null> {
        const result = await this.prismaService.contact.findUnique({
            where: {
                id: contactId,
                username,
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
