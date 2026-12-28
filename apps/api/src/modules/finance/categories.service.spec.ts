import { ConflictException, NotFoundException } from "@nestjs/common";
import { CategoryType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { CategoriesService } from "./categories.service.js";

describe("CategoriesService", () => {
	const prismaMock = {
		category: {
			findMany: vi.fn(),
			findFirst: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
		},
	};

	let service: CategoriesService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new CategoriesService(prismaMock as unknown as PrismaService);
	});

	it("rejects duplicate category with same name and type", async () => {
		prismaMock.category.findFirst.mockResolvedValue({ id: "cat_1" });

		await expect(
			service.create("u1", {
				name: "Alimentação",
				type: CategoryType.EXPENSE,
			}),
		).rejects.toThrow(ConflictException);
	});

	it("throws NotFoundException when parentId does not belong to user", async () => {
		prismaMock.category.findFirst
			.mockResolvedValueOnce(null)
			.mockResolvedValueOnce(null);

		await expect(
			service.create("u1", {
				name: "Restaurantes",
				type: CategoryType.EXPENSE,
				parentId: "missing_parent",
			}),
		).rejects.toThrow(NotFoundException);
	});
});
