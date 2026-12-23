import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {AddressRepository} from "../../../domain/repositories/address.repository.interface";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {AddressNotFoundException} from "../../../domain/exceptions/address-not-found.exception";

@Injectable()
export class DeleteAddressUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.ADDRESS_REPOSITORY) private readonly addressRepository: AddressRepository,
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string, addressId: string): Promise<void> {
        const contact = await this.contactRepository.findById(username, contactId);
        if (!contact) {
            this.logger.warn(`Contact with id ${contactId} not found for user ${username}`);
            throw new ContactNotFoundException();
        }

        const {count} = await this.addressRepository.delete(username, contactId, addressId);
        if (!count) {
            this.logger.warn(`Address with id ${addressId} not found for contact ${contactId} and user ${username}`);
            throw new AddressNotFoundException();
        }
    }
}
