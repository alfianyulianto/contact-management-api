import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import bcrypt from "bcrypt";
import {AUTH_TOKENS} from "../../auth.token";
import {AuthUser} from "../../domain/entities/auth-user.entity";
import {RegisterInput} from "../dtos/register.dto";
import {UserAlreadyExistsExceptions} from "../../domain/exceptions/user-already-exists.exceptions";
import {UserResponse} from "../dtos/user.dto";

@Injectable()
export class RegisterUseCase {
    constructor(
        @Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
        private logger: ConsoleLogger,
    ) {
    }

    async execute(input: RegisterInput): Promise<UserResponse> {
        let user = await this.authRepository.findByUsername(input.username);

        if (user) {
            this.logger.setContext("RegisterUseCase");
            this.logger.warn(`User with username ${input.username} already exists`);
            throw new UserAlreadyExistsExceptions(input.username);
        }

        input.password = await bcrypt.hash(input.password, 10);

        const authUser = AuthUser.create({
            username: input.username,
            password: input.password,
            name: input.name,
        });
        user = await this.authRepository.register(authUser);

        return {
            username: user.username,
            name: user.name,
        };
    }
}
