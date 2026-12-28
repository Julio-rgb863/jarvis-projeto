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
	type ContributeGoalInput,
	type CreateGoalInput,
	contributeGoalSchema,
	createGoalSchema,
	type ListGoalsQuery,
	listGoalsQuerySchema,
	type UpdateGoalInput,
	updateGoalSchema,
} from "./finance.schemas.js";
import { GoalsService } from "./goals.service.js";

@Controller("goals")
export class GoalsController {
	constructor(private readonly goalsService: GoalsService) {}

	@Get()
	list(
		@CurrentUser() user: AuthenticatedUser,
		@Query({ schema: listGoalsQuerySchema }) query: ListGoalsQuery,
	) {
		return this.goalsService.list(user.id, query);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createGoalSchema }) body: CreateGoalInput,
	) {
		return this.goalsService.create(user.id, body);
	}

	@Patch(":id")
	update(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateGoalSchema }) body: UpdateGoalInput,
	) {
		return this.goalsService.update(user.id, id, body);
	}

	@Post(":id/contribute")
	contribute(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: contributeGoalSchema }) body: ContributeGoalInput,
	) {
		return this.goalsService.contribute(user.id, id, body);
	}

	@Delete(":id")
	remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.goalsService.remove(user.id, id);
	}
}
