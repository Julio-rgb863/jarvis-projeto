import type {
	CompareFixedIncomeInput,
	CompareVariableIncomeInput,
	CompoundSimulationInput,
} from "@jarvis/types";
import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
} from "@nestjs/common";
import {
	type AuthenticatedUser,
	CurrentUser,
} from "../auth/decorators/current-user.decorator.js";
import {
	type CreateInvestmentInput,
	compareFixedIncomeSchema,
	compareVariableIncomeSchema,
	compoundSimulationSchema,
	createInvestmentSchema,
	type ListInvestmentsQuery,
	listInvestmentsQuerySchema,
	type RecordOperationInput,
	recordOperationSchema,
	type UpdateInvestmentInput,
	updateInvestmentSchema,
} from "./investments.schemas.js";
import { InvestmentsService } from "./investments.service.js";
import { SimulatorService } from "./simulator.service.js";

@Controller("investments")
export class InvestmentsController {
	constructor(
		private readonly investmentsService: InvestmentsService,
		private readonly simulatorService: SimulatorService,
	) {}

	@Get()
	list(
		@CurrentUser() user: AuthenticatedUser,
		@Query({ schema: listInvestmentsQuerySchema }) query: ListInvestmentsQuery,
	) {
		return this.investmentsService.list(user.id, query);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createInvestmentSchema }) body: CreateInvestmentInput,
	) {
		return this.investmentsService.create(user.id, body);
	}

	@Patch(":id")
	update(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateInvestmentSchema }) body: UpdateInvestmentInput,
	) {
		return this.investmentsService.update(user.id, id, body);
	}

	@Post(":id/operations")
	recordOperation(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: recordOperationSchema }) body: RecordOperationInput,
	) {
		return this.investmentsService.recordOperation(user.id, id, body);
	}

	@Delete(":id")
	remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.investmentsService.remove(user.id, id);
	}

	@Post("simulator/compound")
	simulateCompound(
		@Body({ schema: compoundSimulationSchema }) body: CompoundSimulationInput,
	) {
		return this.simulatorService.simulateCompoundInterest(body);
	}

	@Post("simulator/tesouro-vs-cdb")
	compareTesouroVsCdb(
		@Body({ schema: compareFixedIncomeSchema }) body: CompareFixedIncomeInput,
	) {
		return this.simulatorService.compareTesouroVsCdb(body);
	}

	@Post("simulator/etf-vs-fii")
	compareEtfVsFii(
		@Body({ schema: compareVariableIncomeSchema })
		body: CompareVariableIncomeInput,
	) {
		return this.simulatorService.compareEtfVsFii(body);
	}
}
