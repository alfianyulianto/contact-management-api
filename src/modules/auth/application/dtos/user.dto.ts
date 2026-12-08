export interface UserResponse {
    username: string;
    name: string;
}

export interface UserUpdateInput {
    username: string;
    password?: string;
    name: string;
}