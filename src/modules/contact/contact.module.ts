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

@Module({
    controllers: [ContactController],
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
        PrismaService,
        UpdateContactUseCase,
        GetContactUseCase,
        DeleteContactUseCase,
        SearchContactUseCase,
    ],
})
export class ContactModule {
}
