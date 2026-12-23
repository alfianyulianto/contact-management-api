import {Body, Controller, Delete, Get, Param, Patch, Post} from "@nestjs/common";
import {BulkCreateAddressUseCase} from "../../../application/usecases/address/bulk.create.address.use-case";
import {CreateAddressUseCase} from "../../../application/usecases/address/create.address.use-case";
import {UpdateAddressUseCase} from "../../../application/usecases/address/update.address.use-case";
import {DeleteAddressUseCase} from "../../../application/usecases/address/delete.address.use-case";
import {ListAddressUseCase} from "../../../application/usecases/address/list.address.use-case";
import {GetAddressUseCase} from "../../../application/usecases/address/get.address.use-case";
import {CurrentUser} from "@nestjs/authentication";
import {AuthUser} from "../../../../auth/domain/entities/auth-user.entity";
import {CreateAddressRequest} from "../dtos/address/create.address.request";
import {UpdateAddressRequest} from "../dtos/address/update.address.request";
import {ArrayBodyPipe} from "../../../../../common/pipes/array-body.pipe";

@Controller("contacts/:contactId/addresses")
export class AddressController {
    constructor(
        private readonly bulkCreateAddressUseCase: BulkCreateAddressUseCase,
        private readonly createAddressUseCase: CreateAddressUseCase,
        private readonly findAllAddressUseCase: ListAddressUseCase,
        private readonly findByIdAddressUseCase: GetAddressUseCase,
        private readonly updateAddressUseCase: UpdateAddressUseCase,
        private readonly deleteAddressUseCase: DeleteAddressUseCase,
    ) {
    }

    @Post("bulk")
    async bulkCreate(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
        @Body(new ArrayBodyPipe(CreateAddressRequest)) request: CreateAddressRequest[],
    ) {
        const data = await this.bulkCreateAddressUseCase.execute(username, contactId, request);
        return {
            message: "Success bulk create addresses",
            data,
        };
    }

    @Post()
    async create(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
        @Body() request: CreateAddressRequest,
    ) {
        const data = await this.createAddressUseCase.execute(username, contactId, request);
        return {
            "message": "Success create a new address",
            data,
        };
    }

    @Get(":addressId")
    async findById(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
        @Param("addressId") addressId: string,
    ) {
        const data = await this.findByIdAddressUseCase.execute(username, contactId, addressId);
        return {
            message: "Success get detail address",
            data,
        };
    }

    @Get()
    async list(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
    ) {
        const data = await this.findAllAddressUseCase.execute(username, contactId);
        return {
            message: "Success get all addresses",
            data,
        };
    }

    @Patch(":addressId")
    async update(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
        @Param("addressId") addressId: string,
        @Body() request: UpdateAddressRequest,
    ) {
        const data = await this.updateAddressUseCase.execute(username, contactId, addressId, request);
        return {
            message: "Success update address",
            data,
        };
    }

    @Delete(":addressId")
    async delete(
        @CurrentUser() {username}: AuthUser,
        @Param("contactId") contactId: string,
        @Param("addressId") addressId: string,
    ) {
        await this.deleteAddressUseCase.execute(username, contactId, addressId);
        return {
            message: "Success delete address",
        };
    }
}
