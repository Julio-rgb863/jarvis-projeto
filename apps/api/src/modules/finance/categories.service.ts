import {
	ConflictException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CreateCategoryInput,
	ListCategoriesQuery,
	UpdateCategoryInput,
} from "./finance.schemas.js";

@Injectable()
export class CategoriesService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string, query: ListCategoriesQuery) {
		return this.prisma.category.findMany({
			where: {
				userId,
				...(query.type ? { type: query.type } : {}),
			},
			orderBy: [{ type: "asc" }, { name: "asc" }],
		});
	}

	async create(userId: string, input: CreateCategoryInput) {
		const duplicate = await this.prisma.category.findFirst({
			where: {
				userId,
				name: input.name,
				type: input.type,
			},
		});
		if (duplicate) {
			throw new ConflictException(
				"A category with this name and type already exists",
			);
		}

		if (input.parentId) {
			const parent = await this.prisma.category.findFirst({
				where: { id: input.parentId, userId },
			});
			if (!parent) {
				throw new NotFoundException("Parent category not found");
			}
		}

		return this.prisma.category.create({
			data: {
				userId,
				name: input.name,
				type: input.type,
				icon: input.icon ?? null,
				color: input.color ?? null,
				parentId: input.parentId ?? null,
			},
		});
	}

	async update(userId: string, categoryId: string, input: UpdateCategoryInput) {
		const existing = await this.prisma.category.findFirst({
			where: { id: categoryId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Category not found");
		}

		return this.prisma.category.update({
			where: { id: categoryId },
			data: input,
		});
	}

	async remove(userId: string, categoryId: string) {
		const existing = await this.prisma.category.findFirst({
			where: { id: categoryId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Category not found");
		}

		await this.prisma.category.delete({ where: { id: categoryId } });
		return { deleted: true };
	}
}
