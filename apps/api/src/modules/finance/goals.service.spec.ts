import { GoalStatus, GoalType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { GoalsService } from "./goals.service.js";

describe("GoalsService", () => {
	const prismaMock = {
		goal: {
			findMany: vi.fn(),
			findFirst: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
		},
	};

	let service: GoalsService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new GoalsService(prismaMock as unknown as PrismaService);
	});

	it("computes progressPercent and estimatedMonthsToComplete", async () => {
		prismaMock.goal.findMany.mockResolvedValue([
			{
				id: "goal_1",
				userId: "u1",
				name: "Reserva de Emergência",
				type: GoalType.EMERGENCY_FUND,
				targetAmount: 10000,
				currentAmount: 2500,
				monthlyContribution: 1500,
				targetDate: null,
				priority: 1,
				status: GoalStatus.ACTIVE,
				createdAt: new Date(),
				updatedAt: new Date(),
			},
		]);

		const [goal] = await service.list("u1", {});

		expect(goal.progressPercent).toBe(25);
		expect(goal.remainingAmount).toBe("7500.00");
		expect(goal.estimatedMonthsToComplete).toBe(5);
	});

	it("marks goal as COMPLETED when contribution reaches targetAmount", async () => {
		prismaMock.goal.findFirst.mockResolvedValue({
			id: "goal_1",
			userId: "u1",
			targetAmount: 5000,
			currentAmount: 4500,
			monthlyContribution: 500,
			status: GoalStatus.ACTIVE,
		});
		prismaMock.goal.update.mockResolvedValue({
			id: "goal_1",
			userId: "u1",
			name: "Viagem",
			type: GoalType.TRAVEL,
			targetAmount: 5000,
			currentAmount: 5000,
			monthlyContribution: 500,
			targetDate: null,
			priority: 1,
			status: GoalStatus.COMPLETED,
			createdAt: new Date(),
			updatedAt: new Date(),
		});

		const updated = await service.contribute("u1", "goal_1", { amount: 500 });

		expect(prismaMock.goal.update).toHaveBeenCalledWith({
			where: { id: "goal_1" },
			data: {
				currentAmount: 5000,
				status: GoalStatus.COMPLETED,
			},
		});
		expect(updated.progressPercent).toBe(100);
		expect(updated.estimatedMonthsToComplete).toBe(0);
	});
});
