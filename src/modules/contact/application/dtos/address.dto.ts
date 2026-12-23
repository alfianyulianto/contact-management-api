export interface AddressResponse {
    id: string;
    street: string;
    city?: string | null;
    province?: string | null;
    country: string;
    postal_code?: string | null;
    contact_id: string;
}

export interface CreateAddressInput {
    street: string;
    city?: string;
    province?: string;
    country: string;
    postal_code?: string;
}

export interface UpdateAddressInput {
    street: string;
    city?: string;
    province?: string;
    country: string;
    postal_code?: string;
}
