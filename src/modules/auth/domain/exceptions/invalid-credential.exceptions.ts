import {UnauthorizedException} from "@nestjs/common";

export class InvalidCredentialExceptions extends UnauthorizedException {
    constructor() {
        super({
            message: `Invalid username or password`,
        });
    }
}
