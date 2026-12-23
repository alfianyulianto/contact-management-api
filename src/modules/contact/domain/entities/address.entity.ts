import {BaseEntity} from "../../../../shared/domain/base.entity";

interface AddressProps {
    id?: string,
    street: string,
    city?: string | null,
    province?: string | null,
    country: string,
    postal_code?: string | null,
    contact_id: string
}

export class Address extends BaseEntity {

    constructor(public props: AddressProps, id?: string) {
        super(props.id || id);
    }

    static create(props: AddressProps, id?: string) {
        return new Address(props, id);
    }

    get street(): string {
        return this.props.street;
    }

    get city(): string | null {
        return this.props.city ?? null;
    }

    get province(): string | null {
        return this.props.province ?? null;
    }

    get country(): string {
        return this.props.country;
    }

    get postal_code(): string | null {
        return this.props.postal_code ?? null;
    }

    get contact_id(): string {
        return this.props.contact_id;
    }
}
