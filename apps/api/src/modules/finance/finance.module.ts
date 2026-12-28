import { Module } from "@nestjs/common";
import { AccountsController } from "./accounts.controller.js";
import { AccountsService } from "./accounts.service.js";
import { CategoriesController } from "./categories.controller.js";
import { CategoriesService } from "./categories.service.js";
import { CreditCardsController } from "./credit-cards.controller.js";
import { CreditCardsService } from "./credit-cards.service.js";
import { GoalsController } from "./goals.controller.js";
import { GoalsService } from "./goals.service.js";
import { TransactionsController } from "./transactions.controller.js";
import { TransactionsService } from "./transactions.service.js";

@Module({
	controllers: [
		AccountsController,
		CategoriesController,
		CreditCardsController,
		GoalsController,
		TransactionsController,
	],
	providers: [
		AccountsService,
		CategoriesService,
		CreditCardsService,
		GoalsService,
		TransactionsService,
	],
	exports: [
		AccountsService,
		CategoriesService,
		CreditCardsService,
		GoalsService,
		TransactionsService,
	],
})
export class FinanceModule {}
