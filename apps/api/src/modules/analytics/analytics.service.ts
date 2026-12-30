import { Injectable, NotFoundException } from "@nestjs/common";
import { AlertSeverity, AlertType, TransactionType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";

@Injectable()
export class AnalyticsService {
	constructor(private readonly prisma: PrismaService) {}

	async getMonthlySummary(userId: string) {
		const now = new Date();
		const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
		const startOfPreviousMonth = new Date(
			now.getFullYear(),
			now.getMonth() - 1,
			1,
		);

		const [accounts, investments, currentTxs, previousTxs] = await Promise.all([
			this.prisma.account.findMany({
				where: { userId, isArchived: false },
				select: { balance: true },
			}),
			this.prisma.investment.findMany({
				where: { userId },
				select: { totalInvested: true, currentValue: true },
			}),
			this.prisma.transaction.findMany({
				where: { userId, date: { gte: startOfCurrentMonth } },
				include: { category: { select: { id: true, name: true } } },
			}),
			this.prisma.transaction.findMany({
				where: {
					userId,
					date: { gte: startOfPreviousMonth, lt: startOfCurrentMonth },
				},
				include: { category: { select: { id: true, name: true } } },
			}),
		]);

		const totalAccounts = accounts.reduce(
			(sum, acc) => sum + Number(acc.balance),
			0,
		);
		const totalInvestments = investments.reduce(
			(sum, inv) => sum + Number(inv.currentValue ?? inv.totalInvested),
			0,
		);

		let monthlyIncome = 0;
		let monthlyExpenses = 0;
		const currentByCategory: Record<string, number> = {};

		for (const tx of currentTxs) {
			const amount = Number(tx.amount);
			if (tx.type === TransactionType.INCOME) monthlyIncome += amount;
			if (tx.type === TransactionType.EXPENSE) {
				monthlyExpenses += amount;
				const catName = tx.category?.name ?? "Outros";
				currentByCategory[catName] = (currentByCategory[catName] ?? 0) + amount;
			}
		}

		const previousByCategory: Record<string, number> = {};
		for (const tx of previousTxs) {
			if (tx.type === TransactionType.EXPENSE) {
				const catName = tx.category?.name ?? "Outros";
				previousByCategory[catName] =
					(previousByCategory[catName] ?? 0) + Number(tx.amount);
			}
		}

		const categoryBreakdown = Object.entries(currentByCategory).map(
			([category, currentTotal]) => {
				const prevTotal = previousByCategory[category] ?? 0;
				const changePercent =
					prevTotal > 0
						? Number(
								(((currentTotal - prevTotal) / prevTotal) * 100).toFixed(1),
							)
						: null;
				return {
					category,
					total: Number(currentTotal.toFixed(2)),
					previousTotal: Number(prevTotal.toFixed(2)),
					changePercent,
				};
			},
		);

		const monthlySavings = monthlyIncome - monthlyExpenses;
		const savingsRatePercent =
			monthlyIncome > 0
				? Number(((monthlySavings / monthlyIncome) * 100).toFixed(1))
				: 0;

		return {
			netWorth: Number((totalAccounts + totalInvestments).toFixed(2)),
			totalAccounts: Number(totalAccounts.toFixed(2)),
			totalInvestments: Number(totalInvestments.toFixed(2)),
			monthlyIncome: Number(monthlyIncome.toFixed(2)),
			monthlyExpenses: Number(monthlyExpenses.toFixed(2)),
			monthlySavings: Number(monthlySavings.toFixed(2)),
			savingsRatePercent,
			categoryBreakdown,
		};
	}

	async listAlerts(userId: string) {
		return this.prisma.alert.findMany({
			where: { userId },
			orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
			take: 30,
		});
	}

	async markAlertRead(userId: string, alertId: string) {
		const existing = await this.prisma.alert.findFirst({
			where: { id: alertId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Alert not found");
		}
		return this.prisma.alert.update({
			where: { id: alertId },
			data: { isRead: true, readAt: new Date() },
		});
	}

	async generateSmartAlerts(userId: string) {
		const [summary, activeGoals] = await Promise.all([
			this.getMonthlySummary(userId),
			this.prisma.goal.findMany({
				where: { userId, status: "ACTIVE" },
			}),
		]);

		const generated: Array<{
			type: AlertType;
			severity: AlertSeverity;
			title: string;
			message: string;
		}> = [];

		for (const item of summary.categoryBreakdown) {
			if (item.changePercent !== null && item.changePercent >= 15) {
				generated.push({
					type: AlertType.UNUSUAL_SPEND,
					severity:
						item.changePercent >= 30
							? AlertSeverity.WARNING
							: AlertSeverity.INFO,
					title: `Aumento em ${item.category}`,
					message: `Você gastou ${item.changePercent}% a mais em ${item.category} este mês.`,
				});
			}
		}

		if (summary.monthlySavings > 0) {
			for (const goal of activeGoals) {
				const remaining = Math.max(
					0,
					Number(goal.targetAmount) - Number(goal.currentAmount),
				);
				if (remaining > 0) {
					const months = Math.ceil(remaining / summary.monthlySavings);
					generated.push({
						type: AlertType.CUSTOM,
						severity: AlertSeverity.INFO,
						title: `Projeção: ${goal.name}`,
						message: `Com sua economia atual, você alcançará sua meta ${goal.name} em ${months} mês(es).`,
					});
				}
			}
		}

		if (generated.length === 0) {
			return [];
		}

		return Promise.all(
			generated.map((alert) =>
				this.prisma.alert.create({
					data: {
						userId,
						type: alert.type,
						severity: alert.severity,
						title: alert.title,
						message: alert.message,
					},
				}),
			),
		);
	}
}
