import {ContactEntity} from "../entities/contact.entity";

export interface ContactRepository {
    create(contact: ContactEntity): Promise<ContactEntity>;
}
