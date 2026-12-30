import { GoalType, TransactionType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { AnalyticsService } from "./analytics.service.js";

describe("AnalyticsService", () => {
	const prismaMock = {
		account: { findMany: vi.fn() },
		investment: { findMany: vi.fn() },
		transaction: { findMany: vi.fn() },
		goal: { findMany: vi.fn() },
		alert: {
			findMany: vi.fn(),
			findFirst: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
		},
	};

	let service: AnalyticsService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new AnalyticsService(prismaMock as unknown as PrismaService);
	});

	it("generates smart spending and goal projection alerts", async () => {
		prismaMock.account.findMany.mockResolvedValue([{ balance: 5000 }]);
		prismaMock.investment.findMany.mockResolvedValue([
			{ totalInvested: 10000, currentValue: 11000 },
		]);
		prismaMock.transaction.findMany
			.mockResolvedValueOnce([
				{
					type: TransactionType.INCOME,
					amount: 6000,
					category: null,
				},
				{
					type: TransactionType.EXPENSE,
					amount: 1200,
					category: { id: "c1", name: "Alimentação" },
				},
			])
			.mockResolvedValueOnce([
				{
					type: TransactionType.EXPENSE,
					amount: 1000,
					category: { id: "c1", name: "Alimentação" },
				},
			]);
		prismaMock.goal.findMany.mockResolvedValue([
			{
				id: "g1",
				name: "Reserva",
				type: GoalType.EMERGENCY_FUND,
				targetAmount: 14600,
				currentAmount: 5000,
			},
		]);
		prismaMock.alert.create.mockImplementation(
			async ({ data }: { data: unknown }) => data,
		);

		const alerts = await service.generateSmartAlerts("u1");

		expect(alerts).toHaveLength(2);
		expect(alerts[0]).toEqual(
			expect.objectContaining({
				message: "Você gastou 20% a mais em Alimentação este mês.",
			}),
		);
		expect(alerts[1]).toEqual(
			expect.objectContaining({
				message:
					"Com sua economia atual, você alcançará sua meta Reserva em 2 mês(es).",
			}),
		);
	});
});
