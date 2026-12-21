import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {ContactResponse, UpdateContactInput} from "../../dtos/contact.dto";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";
import {ContactEntity} from "../../../domain/entities/contact.entity";

@Injectable()
export class UpdateContactUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string, input: UpdateContactInput): Promise<ContactResponse> {
        let contact = await this.contactRepository.findById(username, contactId);
        if (!contact) {
            this.logger.warn(`Contact with id ${contactId} not found for user ${username}`);
            throw new ContactNotFoundException();
        }

        contact = await this.contactRepository.update(ContactEntity.create({
            id: contactId,
            username: username,
            ...input,
        }));

        return {
            id: contactId,
            first_name: contact.first_name,
            last_name: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            username: contact.username,
        };
    }
}
