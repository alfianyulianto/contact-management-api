import {Body, Controller, Post} from "@nestjs/common";
import {CreateContactUseCase} from "../../../application/usecases/create.contact.use-case";
import {CreateContactRequest} from "../dtos/create.contact.request";
import {CurrentUser} from "@nestjs/authentication";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";

@Controller("contacts")
export class ContactController {
    constructor(
        private readonly createContactUseCase: CreateContactUseCase,
    ) {
    }

    @Post()
    async create(@CurrentUser() {username}: AuthUser, @Body() request: CreateContactRequest) {
        const data = await this.createContactUseCase.execute(username, request);
        return {
            "message": "Success create a new contact",
            data,
        };
    }
}
