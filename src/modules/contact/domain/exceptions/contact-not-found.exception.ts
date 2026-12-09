import {NotFoundException} from "@nestjs/common";

export class ContactNotFoundException extends NotFoundException {
    constructor() {
        super({
            message: "Contact not found",
        });
    }
}
