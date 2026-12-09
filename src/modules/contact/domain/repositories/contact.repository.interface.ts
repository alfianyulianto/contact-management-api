import {ContactEntity} from "../entities/contact.entity";

export interface ContactRepository {
    create(contact: ContactEntity): Promise<ContactEntity>;

    findById(contactId: string): Promise<ContactEntity | null>;

    update(contact: ContactEntity): Promise<ContactEntity>;

    delete(contactId: string): Promise<{ count: number }>;
}
