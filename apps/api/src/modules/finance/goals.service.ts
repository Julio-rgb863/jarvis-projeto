import { Injectable, NotFoundException } from "@nestjs/common";
import { type Goal, GoalStatus } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	ContributeGoalInput,
	CreateGoalInput,
	ListGoalsQuery,
	UpdateGoalInput,
} from "./finance.schemas.js";

@Injectable()
export class GoalsService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string, query: ListGoalsQuery) {
		const goals = await this.prisma.goal.findMany({
			where: {
				userId,
				...(query.status ? { status: query.status } : {}),
			},
			orderBy: [{ priority: "asc" }, { createdAt: "asc" }],
		});

		return goals.map((goal) => this.withProgress(goal));
	}

	async create(userId: string, input: CreateGoalInput) {
		const status =
			input.currentAmount >= input.targetAmount
				? GoalStatus.COMPLETED
				: GoalStatus.ACTIVE;

		const goal = await this.prisma.goal.create({
			data: {
				userId,
				name: input.name,
				type: input.type,
				targetAmount: input.targetAmount,
				currentAmount: input.currentAmount,
				monthlyContribution: input.monthlyContribution ?? null,
				targetDate: input.targetDate ?? null,
				priority: input.priority,
				status,
			},
		});

		return this.withProgress(goal);
	}

	async update(userId: string, goalId: string, input: UpdateGoalInput) {
		const existing = await this.prisma.goal.findFirst({
			where: { id: goalId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Goal not found");
		}

		const updated = await this.prisma.goal.update({
			where: { id: goalId },
			data: input,
		});

		return this.withProgress(updated);
	}

	async contribute(userId: string, goalId: string, input: ContributeGoalInput) {
		const existing = await this.prisma.goal.findFirst({
			where: { id: goalId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Goal not found");
		}

		const nextAmount = Number(existing.currentAmount) + input.amount;
		const targetAmount = Number(existing.targetAmount);
		const nextStatus =
			nextAmount >= targetAmount ? GoalStatus.COMPLETED : existing.status;

		const updated = await this.prisma.goal.update({
			where: { id: goalId },
			data: {
				currentAmount: nextAmount,
				status: nextStatus,
			},
		});

		return this.withProgress(updated);
	}

	async remove(userId: string, goalId: string) {
		const existing = await this.prisma.goal.findFirst({
			where: { id: goalId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Goal not found");
		}

		await this.prisma.goal.delete({ where: { id: goalId } });
		return { deleted: true };
	}

	private withProgress(goal: Goal) {
		const target = Number(goal.targetAmount);
		const current = Number(goal.currentAmount);
		const remaining = Math.max(0, target - current);
		const progressPercent =
			target > 0
				? Math.min(100, Number(((current / target) * 100).toFixed(2)))
				: 0;

		const monthly = goal.monthlyContribution
			? Number(goal.monthlyContribution)
			: null;
		const estimatedMonthsToComplete =
			remaining === 0
				? 0
				: monthly && monthly > 0
					? Math.ceil(remaining / monthly)
					: null;

		return {
			...goal,
			remainingAmount: remaining.toFixed(2),
			progressPercent,
			estimatedMonthsToComplete,
		};
	}
}
