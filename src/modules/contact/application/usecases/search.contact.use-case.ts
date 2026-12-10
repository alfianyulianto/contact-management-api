import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../contact.token";
import type {ContactRepository} from "../../domain/repositories/contact.repository.interface";
import {AUTH_TOKENS} from "../../../auth/auth.token";
import type {AuthRepository} from "../../../auth/domain/repositories/auth.repository.interface";
import {ContactSearchFilter} from "../../domain/projections/contact-search.projection";
import {Pageable} from "../../../../shared/domain/pagination.projection";
import {ContactResponse} from "../dtos/contact.dto";
import {UserNotFoundExceptions} from "../../../auth/domain/exceptions/user-not-found.exceptions";

@Injectable()
export class SearchContactUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, filter: ContactSearchFilter): Promise<Pageable<ContactResponse[]>> {
        const user = await this.authRepository.findByUsername(username);
        if (!user) {
            this.logger.warn(`User with username ${username} not found`);
            throw new UserNotFoundExceptions(username);
        }

        const {contacts, count} = await this.contactRepository.search(username, filter);

        return {
            data: contacts.map(contact => ({
                    id: contact.id,
                    first_name: contact.first_name,
                    last_name: contact.last_name,
                    email: contact.email,
                    phone: contact.phone,
                    username: contact.username,
                }),
            ),
            pagination: {
                current_page: filter.page,
                per_page: filter.per_page,
                total_item: count,
                total_page: Math.ceil(count / filter.per_page),
                has_next: filter.page < Math.ceil(count / filter.per_page),
                has_prev: filter.page > 1 && filter.page <= Math.ceil(count / filter.per_page),
            },
        };
    }
}
