import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {ContactNotFoundException} from "../../../domain/exceptions/contact-not-found.exception";

@Injectable()
export class DeleteContactUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string): Promise<void> {
        const {count} = await this.contactRepository.delete(username, contactId);
        if (!count) {
            this.logger.warn(`Contact ${contactId} not found for user ${username}`);
            throw new ContactNotFoundException();
        }
    }
}
