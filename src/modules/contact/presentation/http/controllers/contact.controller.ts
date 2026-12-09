import {Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post} from "@nestjs/common";
import {CreateContactUseCase} from "../../../application/usecases/create.contact.use-case";
import {CreateContactRequest} from "../dtos/create.contact.request";
import {CurrentUser} from "@nestjs/authentication";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";
import {UpdateContactUseCase} from "../../../application/usecases/update.contact.use-case";
import {UpdateContactRequest} from "../dtos/update.contact.request";
import {GetContactUseCase} from "../../../application/usecases/get.contact.use-case";
import {DeleteContactUseCase} from "../../../application/usecases/delete.contact.use-case";

@Controller("contacts")
export class ContactController {
    constructor(
        private readonly createContactUseCase: CreateContactUseCase,
        private readonly getContactUseCase: GetContactUseCase,
        private readonly updateContactUseCase: UpdateContactUseCase,
        private readonly deleteContactUseCase: DeleteContactUseCase,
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

    @Get(":contactId")
    async get(@CurrentUser() {username}: AuthUser, @Param("contactId", ParseUUIDPipe) contactId: string) {
        const data = await this.getContactUseCase.execute(username, contactId);
        return {
            "message": "Success get detail contact",
            data,
        };
    }

    @Patch(":contactId")
    async update(@CurrentUser() {username}: AuthUser, @Param("contactId", ParseUUIDPipe) contactId: string, @Body() request: UpdateContactRequest) {
        const data = await this.updateContactUseCase.execute(username, contactId, request);
        return {
            "message": "Success update contact",
            data,
        };
    }

    @Delete(":contactId")
    async delete(@CurrentUser() {username}: AuthUser, @Param("contactId", ParseUUIDPipe) contactId: string) {
        await this.deleteContactUseCase.execute(username, contactId);
        return {
            "message": "Success delete contact",
        };
    }
}
