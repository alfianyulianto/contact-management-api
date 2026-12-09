export interface ContactResponse {
    id: string;
    first_name: string;
    last_name?: string | null;
    email?: string | null;
    phone: string;
    username: string;
}

export interface CreateContactInput {
    first_name: string;
    last_name?: string;
    email?: string;
    phone: string;
}

export interface UpdateContactInput {
    first_name: string;
    last_name?: string;
    email?: string;
    phone: string;
}
