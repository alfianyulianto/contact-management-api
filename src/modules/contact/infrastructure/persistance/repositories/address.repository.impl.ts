import {Injectable} from "@nestjs/common";
import {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {Address} from "../../../domain/entities/address.entity";
import {PrismaService} from "../../../../../database/prisma/prisma.service";

@Injectable()
export class AddressRepositoryImpl implements AddressRepository {
    constructor(private readonly prismaService: PrismaService) {
    }

    async create(address: Address): Promise<Address> {
        const result = await this.prismaService.address.create({
            data: {
                ...address.props,
            },
        });
        return Address.create({...result});
    }

    async createMany(addresses: Address[]): Promise<Address[]> {
        const data = addresses.map(address => address.props);
        await this.prismaService.address.createMany({
            data,
        });
        return addresses;
    }

    async delete(username: string, contactId: string, addressId: string): Promise<{ count: number }> {
        return this.prismaService.address.deleteMany({
            where: {
                id: addressId,
                contact_id: contactId,
                contact: {
                    username,
                },
            },
        });
    }

    async findById(username: string, contactId: string, addressId: string): Promise<Address | null> {
        const result = await this.prismaService.address.findUnique({
            where: {
                id: addressId,
                contact_id: contactId,
                contact: {
                    username,
                },
            },
        });
        if (!result) return null;
        return Address.create({...result});
    }

    async findByContactId(username: string, contactId: string): Promise<Address[]> {
        const results = await this.prismaService.address.findMany({
            where: {
                contact_id: contactId,
                contact: {
                    username,
                },
            },
        });
        return results.map(result => Address.create({...result}));
    }

    async update(username: string, contactId: string, address: Address): Promise<Address> {
        const result = await this.prismaService.address.update({
            where: {
                id: address.id,
                contact_id: contactId,
                contact: {
                    username,
                },
            },
            data: {
                ...address.props,
            },
        });

        return Address.create({...result});
    }
}
