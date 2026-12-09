import {BaseEntity} from "../../../../shared/domain/base.entity";

interface ContactProps {
    id?: string,
    first_name: string,
    last_name?: string | null,
    email?: string | null,
    phone: string
    username: string
}

export class ContactEntity extends BaseEntity {
    constructor(public props: ContactProps, id?: string) {
        super(props.id ?? id);
    }

    static create(props: ContactProps, id?: string) {
        return new ContactEntity(props, id);
    }

    get first_name(): string {
        return this.props.first_name;
    }

    get last_name(): string | null {
        return this.props.last_name ?? null;
    }

    get email(): string | null {
        return this.props.email ?? null;
    }

    get phone(): string {
        return this.props.phone;
    }

    get username(): string {
        return this.props.username;
    }

    set first_name(first_name: string) {
        this.props.first_name = first_name;
    }

    set last_name(last_name: string) {
        this.props.last_name = last_name;
    }

    set email(email: string) {
        this.props.email = email;
    }

    set phone(phone: string) {
        this.props.phone = phone;
    }

    set username(username: string) {
        this.props.username = username;
    }
}
