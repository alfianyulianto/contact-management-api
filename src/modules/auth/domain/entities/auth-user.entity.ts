interface AuthUserProps {
    username: string;
    password: string;
    name: string;
}

export class AuthUser {

    constructor(public props: AuthUserProps) {
    }

    static create(props: AuthUserProps) {
        return new AuthUser(props);
    }

    get username(): string {
        return this.props.username;
    }

    get password(): string {
        return this.props.password;
    }

    get name(): string {
        return this.props.name;
    }
}
