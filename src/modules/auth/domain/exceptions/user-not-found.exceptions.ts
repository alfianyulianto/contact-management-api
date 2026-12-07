import {ConflictException} from "@nestjs/common";

export class UserNotFoundExceptions extends ConflictException {
    constructor(username: string) {
        super({
            message: `User with username ${username} not found`,
        });
    }
}
