import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressResponse, CreateAddressInput} from "../../dtos/address.dto";
import {Address} from "../../../domain/entities/address.entity";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {v4 as uuid} from "uuid";

@Injectable()
export class BulkCreateAddressUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.ADDRESS_REPOSITORY) private readonly addressRepository: AddressRepository,
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string, inputs: CreateAddressInput[]): Promise<AddressResponse[]> {
        const contact = await this.contactRepository.findById(username, contactId);
        if (!contact) {
            this.logger.warn(`Contact with id ${contactId} not found for user ${username}`, BulkCreateAddressUseCase.name);
            throw new ContactNotFoundException();
        }

        let addresses = inputs.map(address => Address.create({id: uuid(), contact_id: contactId, ...address}));

        addresses = await this.addressRepository.createMany(addresses);

        return addresses.map(address => ({
            id: address.id,
            contact_id: address.contact_id,
            street: address.street,
            city: address.city,
            province: address.province,
            country: address.country,
            postal_code: address.postal_code,
        }));
    }
}
