import { Body, Controller, Get, Param, Patch, Post } from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import { CreditCardsService } from "./credit-cards.service.js";
import {
	type CreateCreditCardInput,
	createCreditCardSchema,
	type PayInvoiceInput,
	payInvoiceSchema,
	type UpdateCreditCardInput,
	updateCreditCardSchema,
} from "./finance.schemas.js";

@Controller("credit-cards")
export class CreditCardsController {
	constructor(private readonly creditCardsService: CreditCardsService) {}

	@Get()
	list(@CurrentUser() user: AuthenticatedUser) {
		return this.creditCardsService.list(user.id);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createCreditCardSchema }) body: CreateCreditCardInput,
	) {
		return this.creditCardsService.create(user.id, body);
	}

	@Patch(":id")
	update(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateCreditCardSchema }) body: UpdateCreditCardInput,
	) {
		return this.creditCardsService.update(user.id, id, body);
	}

	@Get(":id/invoices")
	listInvoices(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
	) {
		return this.creditCardsService.listInvoices(user.id, id);
	}

	@Post(":id/invoices/:invoiceId/pay")
	payInvoice(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Param("invoiceId") invoiceId: string,
		@Body({ schema: payInvoiceSchema }) body: PayInvoiceInput,
	) {
		return this.creditCardsService.payInvoice(user.id, id, invoiceId, body);
	}
}
