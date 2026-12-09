import {NotFoundException} from "@nestjs/common";

export class UserNotFoundExceptions extends NotFoundException {
    constructor(username: string) {
        super({
            message: `User with username ${username} not found`,
        });
    }
}
