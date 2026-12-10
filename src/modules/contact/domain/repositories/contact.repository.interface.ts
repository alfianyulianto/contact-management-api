import {ContactEntity} from "../entities/contact.entity";
import {ContactSearchFilter} from "../projections/contact-search.projection";

export interface ContactRepository {
    create(contact: ContactEntity): Promise<ContactEntity>;

    findById(contactId: string): Promise<ContactEntity | null>;

    update(contact: ContactEntity): Promise<ContactEntity>;

    delete(contactId: string): Promise<{ count: number }>;

    search(username: string, filter: ContactSearchFilter): Promise<{ contacts: ContactEntity[], count: number }>;
}
