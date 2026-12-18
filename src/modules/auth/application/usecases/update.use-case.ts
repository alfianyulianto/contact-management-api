import {ConsoleLogger, Inject} from "@nestjs/common";
import {AUTH_TOKENS} from "../../auth.token";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {UserResponse, UserUpdateInput} from "../dtos/user.dto";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import {UserAlreadyExistsExceptions} from "../../domain/exceptions/user-already-exists.exceptions";
import bcrypt from "bcrypt";
import {UserNotFoundExceptions} from "../../domain/exceptions/user-not-found.exceptions";

export class UpdateUseCase {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(username: string, input: UserUpdateInput): Promise<UserResponse> {
        let user = await this.authRepository.findByUsername(username);
        this.logger.setContext("UpdateUseCase");

        if (!user) {
            this.logger.warn(`User with username ${username} not found`);
            throw new UserNotFoundExceptions(username);
        }

        const userPassword = input.password ? bcrypt.hashSync(input.password, 10) : user.password;

        if (username !== input.username) {
            user = await this.authRepository.findOtherByUsername(input.username);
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

        user = await this.authRepository.update(username, authUser);

        return {
            username: user.username,
            name: user.name,
        };
    }
}
