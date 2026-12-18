import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import type {AuthRepository} from "../../../auth/domain/repositories/auth.repository.interface";
import {CONTACT_TOKEN} from "../../contact.token";
import type {ContactRepository} from "../../domain/repositories/contact.repository.interface";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactNotFoundException} from "../../domain/exceptions/contact-not-found.exception";

@Injectable()
export class DeleteContactUseCase {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, contactId: string): Promise<void> {
        const user = await this.authRepository.findByUsername(username);
        if (!user) {
            this.logger.warn(`User ${username} not found`);
            throw new UserNotFoundExceptions(username);
        }

        const {count} = await this.contactRepository.delete(username, contactId);
        if (!count) {
            this.logger.warn(`Contact ${contactId} not found for user ${username}`);
            throw new ContactNotFoundException();
        }
    }
}
