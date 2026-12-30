import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { AiService } from "./ai.service.js";

describe("AiService", () => {
	const prismaMock = {
		aiConversation: {
			findMany: vi.fn(),
			findFirst: vi.fn(),
			create: vi.fn(),
		},
		aiMessage: {
			create: vi.fn(),
			findMany: vi.fn(),
		},
		account: { findMany: vi.fn() },
		investment: { findMany: vi.fn() },
		goal: { count: vi.fn() },
		transaction: { findMany: vi.fn() },
		task: { count: vi.fn() },
		habit: { count: vi.fn() },
		calendarEvent: { count: vi.fn() },
	};

	let service: AiService;

	beforeEach(() => {
		vi.clearAllMocks();
		delete process.env.AI_API_KEY;
		service = new AiService(prismaMock as unknown as PrismaService);
	});

	it("creates a conversation and returns structured local-fallback analysis with real user data", async () => {
		prismaMock.aiConversation.create.mockResolvedValue({ id: "conv_1" });
		prismaMock.aiMessage.create
			.mockResolvedValueOnce({ id: "msg_user" })
			.mockResolvedValueOnce({
				id: "msg_ai",
				content: "ok",
			});
		prismaMock.account.findMany.mockResolvedValue([{ balance: 3500 }]);
		prismaMock.investment.findMany.mockResolvedValue([
			{ totalInvested: 12000 },
		]);
		prismaMock.goal.count.mockResolvedValue(2);
		prismaMock.transaction.findMany.mockResolvedValue([
			{ type: "INCOME", amount: 5000 },
			{ type: "EXPENSE", amount: 1800 },
		]);
		prismaMock.task.count.mockResolvedValue(3);
		prismaMock.habit.count.mockResolvedValue(2);
		prismaMock.calendarEvent.count.mockResolvedValue(1);
		prismaMock.aiMessage.findMany.mockResolvedValue([
			{ role: "USER", content: "Posso comprar um notebook?" },
		]);

		const result = await service.chat("u1", {
			message: "Posso comprar um notebook?",
		});

		expect(result.conversationId).toBe("conv_1");
		expect(result.provider).toBe("local-fallback");
		expect(result.snapshot).toEqual({
			totalAccountBalance: 3500,
			accountsCount: 1,
			totalInvested: 12000,
			investmentsCount: 1,
			activeGoalsCount: 2,
			recentExpensesTotal: 1800,
			recentIncomeTotal: 5000,
			pendingTasksCount: 3,
			activeHabitsCount: 2,
			todayEventsCount: 1,
		});
	});
});
