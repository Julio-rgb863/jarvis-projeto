import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Query,
} from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import {
	type CreateTransactionInput,
	createTransactionSchema,
	type ListTransactionsQuery,
	listTransactionsQuerySchema,
} from "./finance.schemas.js";
import { TransactionsService } from "./transactions.service.js";

@Controller("transactions")
export class TransactionsController {
	constructor(private readonly transactionsService: TransactionsService) {}

	@Get()
	list(
		@CurrentUser() user: AuthenticatedUser,
		@Query({ schema: listTransactionsQuerySchema })
		query: ListTransactionsQuery,
	) {
		return this.transactionsService.list(user.id, query);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createTransactionSchema }) body: CreateTransactionInput,
	) {
		return this.transactionsService.create(user.id, body);
	}

	@Delete(":id")
	remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.transactionsService.remove(user.id, id);
	}
}
