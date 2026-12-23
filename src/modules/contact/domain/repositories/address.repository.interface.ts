import {Address} from "../entities/address.entity";

export interface AddressRepository {
    create(address: Address): Promise<Address>;

    createMany(addresses: Address[]): Promise<Address[]>;

    findById(username: string, contactId: string, addressId: string): Promise<Address | null>;

    findByContactId(username: string, contactId: string): Promise<Address[]>;

    update(username: string, contactId: string, address: Address): Promise<Address>;

    delete(username: string, contactId: string, addressId: string): Promise<{ count: number }>;
}
