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
import { CategoriesService } from "./categories.service.js";
import {
	type CreateCategoryInput,
	createCategorySchema,
	type ListCategoriesQuery,
	listCategoriesQuerySchema,
	type UpdateCategoryInput,
	updateCategorySchema,
} from "./finance.schemas.js";

@Controller("categories")
export class CategoriesController {
	constructor(private readonly categoriesService: CategoriesService) {}

	@Get()
	list(
		@CurrentUser() user: AuthenticatedUser,
		@Query({ schema: listCategoriesQuerySchema }) query: ListCategoriesQuery,
	) {
		return this.categoriesService.list(user.id, query);
	}

	@Post()
	create(
		@CurrentUser() user: AuthenticatedUser,
		@Body({ schema: createCategorySchema }) body: CreateCategoryInput,
	) {
		return this.categoriesService.create(user.id, body);
	}

	@Patch(":id")
	update(
		@CurrentUser() user: AuthenticatedUser,
		@Param("id") id: string,
		@Body({ schema: updateCategorySchema }) body: UpdateCategoryInput,
	) {
		return this.categoriesService.update(user.id, id, body);
	}

	@Delete(":id")
	remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
		return this.categoriesService.remove(user.id, id);
	}
}
