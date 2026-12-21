import {Inject, Injectable} from "@nestjs/common";
import {CONTACT_TOKEN} from "../../../contact.token";
import type {ContactRepository} from "../../../domain/repositories/contact.repository.interface";
import {ContactSearchFilter} from "../../../domain/projections/contact-search.projection";
import {Pageable} from "../../../../../shared/domain/pagination.projection";
import {ContactResponse} from "../../dtos/contact.dto";

@Injectable()
export class SearchContactUseCase {
    constructor(
        @Inject(CONTACT_TOKEN.CONTACT_REPOSITORY) private readonly contactRepository: ContactRepository,
    ) {
    }

    async execute(username: string, filter: ContactSearchFilter): Promise<Pageable<ContactResponse[]>> {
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
