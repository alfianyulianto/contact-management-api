import {ConflictException} from "@nestjs/common";

export class UserAlreadyExistsExceptions extends ConflictException {
    constructor(username: string) {
        super({
            message: `User with username ${username} already exists`,
        });
    }
}
