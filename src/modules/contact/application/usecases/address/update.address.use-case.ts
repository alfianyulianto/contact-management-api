import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import type {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {AddressResponse, UpdateAddressInput} from "../../dtos/address.dto";
import {Address} from "../../../domain/entities/address.entity";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";

@Injectable()
export class UpdateAddressUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.ADDRESS_REPOSITORY) private readonly addressRepository: AddressRepository,
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string, addressId: string, input: UpdateAddressInput): Promise<AddressResponse> {
        const contact = await this.contactRepository.findById(username, contactId);
        if (!contact) {
            this.logger.warn(`Contact with id ${contactId} not found for user ${username}`);
            throw new ContactNotFoundException();
        }

        let address = await this.addressRepository.findById(username, contactId, addressId);
        if (!address) {
            this.logger.warn(`Address with id ${addressId} not found for contact ${contactId} and user ${username}`);
            throw new AddressNotFoundException();
        }

        address = await this.addressRepository.update(username, contactId, Address.create({
            id: addressId,
            contact_id: contactId,
            ...input,
        }));

        return {
            id: address.id,
            street: address.street,
            city: address.city,
            province: address.province,
            country: address.country,
            postal_code: address.postal_code,
            contact_id: address.contact_id,
        };
    }
}
