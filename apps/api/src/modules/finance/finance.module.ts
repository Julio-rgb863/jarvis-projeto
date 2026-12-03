import { Module } from "@nestjs/common";
import { AccountsController } from "./accounts.controller.js";
import { AccountsService } from "./accounts.service.js";
import { TransactionsController } from "./transactions.controller.js";
import { TransactionsService } from "./transactions.service.js";

@Module({
	controllers: [AccountsController, TransactionsController],
	providers: [AccountsService, TransactionsService],
	exports: [AccountsService, TransactionsService],
})
export class FinanceModule {}
