import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import type {ContactRepository} from "../../domain/repositories/contact.repository.interface";
import {CONTACT_TOKEN} from "../../contact.token";
import {ContactResponse, CreateContactInput} from "../dtos/contact.dto";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import type {AuthRepository} from "../../../auth/domain/repositories/auth.repository.interface";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";
import {ContactEntity} from "../../domain/entities/contact.entity";

@Injectable()
export class CreateContactUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, input: CreateContactInput): Promise<ContactResponse> {
        const user = await this.authRepository.findByUsername(username);
        if (!user) {
            this.logger.warn(`User ${username} not found`);
            throw new UserNotFoundExceptions(username);
        }

        const contact = await this.contactRepository.create(ContactEntity.create({username: username, ...input}));
        
        return {
            id: contact.id,
            first_name: contact.first_name,
            last_name: contact.last_name,
            email: contact.email,
            phone: contact.phone,
            username: contact.username,
        };
    }
}
