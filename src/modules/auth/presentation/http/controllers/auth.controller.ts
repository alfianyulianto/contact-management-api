import {Body, Controller, Get, HttpCode, HttpStatus, Patch, Post} from "@nestjs/common";
import {RegisterUseCase} from "../../../application/usecases/register.use-case";
import {RegisterRequest} from "../dtos/register.request";
import {LoginRequest} from "../dtos/login.request";
import {LoginUseCase} from "../../../application/usecases/login-use-case";
import {CurrentUser, Public} from "@nestjs/authentication";
import {AuthUser} from "../../../domain/entities/auth-user.entity";
import {UpdateRequest} from "../dtos/update.request";
import {UpdateUseCase} from "../../../application/usecases/update.use-case";
import {LogoutUseCase} from "../../../application/usecases/logout.use-case";

@Controller("auth")
export class AuthController {
    constructor(
        private readonly registerUseCase: RegisterUseCase,
        private readonly loginUseCase: LoginUseCase,
        private readonly updateUseCase: UpdateUseCase,
        private readonly logoutUseCase: LogoutUseCase,
    ) {
    }

    @Public()
    @Post("register")
    async register(@Body() registerRequest: RegisterRequest) {
        const data = await this.registerUseCase.execute(registerRequest);
        return {
            message: "Success register a new user",
            data,
        };
    }

    @Public()
    @Post("login")
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginRequest: LoginRequest) {
        const {access_token} = await this.loginUseCase.execute(loginRequest);

        return {
            message: "Success login user",
            data: {
                access_token,
            },
        };
    }

    @Get("current")
    async current(@CurrentUser() {username, name}: AuthUser) {
        return {
            message: "Success get current authenticated user",
            data: {
                username,
                name,
            },
        };
    }

    @Patch("current")
    async update(@CurrentUser() {username}: AuthUser, @Body() updateRequest: UpdateRequest) {
        const data = await this.updateUseCase.execute(username, updateRequest);
        return {
            message: "Success update current authenticated user",
            data,
        };
    }

    @Post("logout")
    @HttpCode(HttpStatus.OK)
    async logout(@CurrentUser() {username}: AuthUser) {
        await this.logoutUseCase.execute(username);
    }
}
