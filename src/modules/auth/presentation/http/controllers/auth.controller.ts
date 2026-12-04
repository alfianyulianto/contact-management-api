import {Body, Controller, Post} from "@nestjs/common";
import {RegisterUseCase} from "../../../application/usecases/register.use-case";
import {RegisterRequest} from "../dtos/register.request";

@Controller("auth")
export class AuthController {
    constructor(private readonly registerUseCase: RegisterUseCase) {
    }

    @Post("register")
    async register(@Body() registerRequest: RegisterRequest) {
        const data = await this.registerUseCase.execute(registerRequest);
        return {
            message: "Success register a new user",
            data,
        };
    }
}
