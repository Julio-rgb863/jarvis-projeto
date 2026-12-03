import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import { AccountsService } from "./accounts.service.js";
import {
	type CreateAccountInput,
	createAccountSchema,
	type UpdateAccountInput,
	updateAccountSchema,
} from "./finance.schemas.js";

@Controller("accounts")
export class AccountsController {
	constructor(private readonly accountsService: AccountsService) {}

	@Get()
	list(@CurrentUser() user: AuthenticatedUser) {
		return this.accountsService.list(user.id);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createAccountSchema }) body: CreateAccountInput,
	) {
		return this.accountsService.create(user.id, body);
	}

	@Patch(":id")
	update(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateAccountSchema }) body: UpdateAccountInput,
	) {
		return this.accountsService.update(user.id, id, body);
	}
}
