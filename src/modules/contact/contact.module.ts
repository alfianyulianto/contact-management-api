import {Module} from "@nestjs/common";
import {CreateContactUseCase} from "./application/usecases/contact/create.contact.use-case";
import {ContactController} from "./presentation/http/controllers/contact.controller";
import {AUTH_TOKENS} from "../auth/auth.token";
import {AuthRepositoryImpl} from "../auth/infrastructure/persistence/repositories/auth.repository.impl";
import {PrismaService} from "../../database/prisma/prisma.service";
import {CONTACT_TOKEN} from "./contact.token";
import {ContactRepositoryImpl} from "./infrastructure/persistance/repositories/contact.repository.impl";
import {UpdateContactUseCase} from "./application/usecases/contact/update.contact.use-case";
import {GetContactUseCase} from "./application/usecases/contact/get.contact.use-case";
import {DeleteContactUseCase} from "./application/usecases/contact/delete.contact.use-case";
import {SearchContactUseCase} from "./application/usecases/contact/search.contact.use-case";
import {AddressRepositoryImpl} from "./infrastructure/persistance/repositories/address.repository.impl";
import {AddressController} from "./presentation/http/controllers/address.controller";
import {BulkCreateAddressUseCase} from "./application/usecases/address/bulk.create.address.use-case";
import {CreateAddressUseCase} from "./application/usecases/address/create.address.use-case";
import {GetAddressUseCase} from "./application/usecases/address/get.address.use-case";
import {ListAddressUseCase} from "./application/usecases/address/list.address.use-case";
import {UpdateAddressUseCase} from "./application/usecases/address/update.address.use-case";
import {DeleteAddressUseCase} from "./application/usecases/address/delete.address.use-case";

@Module({
    controllers: [ContactController, AddressController],
    providers: [
        CreateContactUseCase,
        {
            provide: AUTH_TOKENS.AUTH_REPOSITORY,
            useClass: AuthRepositoryImpl,
        },
        {
            provide: CONTACT_TOKEN.CONTACT_REPOSITORY,
            useClass: ContactRepositoryImpl,
        },
        BulkCreateAddressUseCase,
        CreateAddressUseCase,
        GetAddressUseCase,
        ListAddressUseCase,
        UpdateAddressUseCase,
        DeleteAddressUseCase,
        {
            provide: CONTACT_TOKEN.ADDRESS_REPOSITORY,
            useClass: AddressRepositoryImpl,
        },
        PrismaService,
        UpdateContactUseCase,
        GetContactUseCase,
        DeleteContactUseCase,
        SearchContactUseCase,
    ],
})
export class ContactModule {
}
