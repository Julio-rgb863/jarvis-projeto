import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Post,
} from "@nestjs/common";
import {
	type LoginInput,
	loginSchema,
	type SetupInput,
	setupSchema,
	type VerifyDeviceInput,
	verifyDeviceSchema,
} from "./auth.schemas.js";
import { AuthService } from "./auth.service.js";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "./decorators/current-user.decorator.js";
import { Public } from "./decorators/public.decorator.js";

@Controller("auth")
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@Public()
	@Post("setup")
	setup(@Body({ schema: setupSchema }) body: SetupInput) {
		return this.authService.setupOwner(body);
	}

	@Public()
	@Post("login")
	@HttpCode(HttpStatus.OK)
	login(@Body({ schema: loginSchema }) body: LoginInput) {
		return this.authService.login(body);
	}

	@Get("me")
	me(@CurrentUser() user: AuthenticatedUser) {
		return this.authService.getProfile(user.id);
	}

	@Post("device/verify")
	verifyDevice(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: verifyDeviceSchema }) body: VerifyDeviceInput,
	) {
		return this.authService.verifyDevice(user.id, body);
	}

	@Get("security/logs")
	securityLogs(@CurrentUser() user: AuthenticatedUser) {
		return this.authService.getSecurityLogs(user.id);
	}
}
