import {ConsoleLogger, Inject} from "@nestjs/common";
import {AUTH_TOKENS} from "../../auth.token";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {UserResponse, UserUpdateInput} from "../dtos/user.dto";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import {UserAlreadyExistsExceptions} from "../../domain/exceptions/user-already-exists.exceptions";
import bcrypt from "bcrypt";

export class UpdateUseCase {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
    ) {
        logger.setContext(UpdateUseCase.name);
    }

    async execute(auth: AuthUser, input: UserUpdateInput): Promise<UserResponse> {
        const userPassword = input.password ? bcrypt.hashSync(input.password, 10) : auth.password;

        if (auth.username !== input.username) {
            const user = await this.authRepository.findByUsername(input.username);
            if (user) {
                this.logger.warn(`User with username ${input.username} already exists`);
                throw new UserAlreadyExistsExceptions(input.username);
            }
        }

        const authUser = AuthUser.create({
            username: input.username,
            password: userPassword,
            name: input.name,
        });

        const user = await this.authRepository.update(auth.username, authUser);

        return {
            username: user.username,
            name: user.name,
        };
    }
}
