import {ConsoleLogger, Inject, Injectable} from "@nestjs/common";
import {AUTH_TOKENS} from "../../auth.token";
import type {AuthRepository} from "../../domain/repositories/auth.repository.interface";
import {LoginInput} from "../dtos/login.dto";
import {UserResponse} from "../dtos/user.dto";
import bcrypt from "bcrypt";
import {InvalidCredentialExceptions} from "../../domain/exceptions/invalid-credential.exceptions";

@Injectable()
export class LoginUseCase {
    constructor(@Inject(AUTH_TOKENS.AUTH_REPOSITORY) private readonly authRepository: AuthRepository,
                private logger: ConsoleLogger) {
    }

    async execute(input: LoginInput): Promise<UserResponse> {
        const user = await this.authRepository.findByUsername(input.username);

        if (!user) {
            this.logger.warn("Invalid username or password");
            throw new InvalidCredentialExceptions();
        }

        const isMatch = await bcrypt.compare(input.password, user.password);
        if (!isMatch) {
            this.logger.warn("Invalid username or password");
            throw new InvalidCredentialExceptions();
        }

        return {
            username: user.username,
            name: user.name,
        };
    }
}
