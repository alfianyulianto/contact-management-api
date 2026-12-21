import {Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query} from "@nestjs/common";
import {CreateContactUseCase} from "../../../application/usecases/contact/create.contact.use-case";
import {CreateContactRequest} from "../dtos/contact/create.contact.request";
import {CurrentUser} from "@nestjs/authentication";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";
import {UpdateContactUseCase} from "../../../application/usecases/contact/update.contact.use-case";
import {UpdateContactRequest} from "../dtos/contact/update.contact.request";
import {GetContactUseCase} from "../../../application/usecases/contact/get.contact.use-case";
import {DeleteContactUseCase} from "../../../application/usecases/contact/delete.contact.use-case";
import {SearchContactUseCase} from "../../../application/usecases/contact/search.contact.use-case";
import {ContactSearch} from "../dtos/contact/contact.search";
import {UUIDParamPipe} from "../../../../../common/pipes/uuid-param.pipe";

@Controller("contacts")
export class ContactController {
    constructor(
        private readonly createContactUseCase: CreateContactUseCase,
        private readonly getContactUseCase: GetContactUseCase,
        private readonly updateContactUseCase: UpdateContactUseCase,
        private readonly deleteContactUseCase: DeleteContactUseCase,
        private readonly searchContactUseCase: SearchContactUseCase,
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
    async get(@CurrentUser() {username}: AuthUser, @Param("contactId", UUIDParamPipe) contactId: string) {
        const data = await this.getContactUseCase.execute(username, contactId);
        return {
            "message": "Success get detail contact",
            data,
        };
    }

    @Patch(":contactId")
    async update(@CurrentUser() {username}: AuthUser, @Param("contactId", UUIDParamPipe) contactId: string, @Body() request: UpdateContactRequest) {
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

    @Get()
    async search(@CurrentUser() {username}: AuthUser, @Query() request: ContactSearch) {
        const {data, pagination} = await this.searchContactUseCase.execute(username, request);
        return {
            "message": "Success search contacts",
            data,
            pagination,
        };
    }
}