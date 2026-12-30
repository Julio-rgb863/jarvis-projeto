import { TaskStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { PersonalService } from "./personal.service.js";

describe("PersonalService", () => {
	const txMock = {
		habit: { findFirst: vi.fn(), update: vi.fn() },
		habitLog: { create: vi.fn() },
	};

	const prismaMock = {
		$transaction: vi.fn(async (fn: (tx: typeof txMock) => Promise<unknown>) =>
			fn(txMock),
		),
		task: { findFirst: vi.fn(), update: vi.fn(), create: vi.fn() },
		cardInvoice: { findMany: vi.fn() },
		calendarEvent: { findFirst: vi.fn(), create: vi.fn() },
	};

	let service: PersonalService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new PersonalService(prismaMock as unknown as PrismaService);
	});

	it("sets completedAt when updating task status to DONE", async () => {
		prismaMock.task.findFirst.mockResolvedValue({ id: "t1", userId: "u1" });
		prismaMock.task.update.mockResolvedValue({
			id: "t1",
			status: TaskStatus.DONE,
		});

		await service.updateTask("u1", "t1", { status: TaskStatus.DONE });

		expect(prismaMock.task.update).toHaveBeenCalledWith({
			where: { id: "t1" },
			data: expect.objectContaining({
				status: TaskStatus.DONE,
				completedAt: expect.any(Date),
			}),
		});
	});

	it("logs habit check-in and increments streak atomically", async () => {
		txMock.habit.findFirst.mockResolvedValue({ id: "h1", userId: "u1" });
		txMock.habitLog.create.mockResolvedValue({ id: "hl1" });
		txMock.habit.update.mockResolvedValue({ id: "h1", streak: 5 });

		const result = await service.checkInHabit("u1", "h1", {
			date: new Date("2026-12-30T09:00:00Z"),
		});

		expect(result.habit.streak).toBe(5);
		expect(txMock.habitLog.create).toHaveBeenCalledTimes(1);
	});

	it("syncs upcoming credit card invoices into personal tasks and calendar events", async () => {
		prismaMock.cardInvoice.findMany.mockResolvedValue([
			{
				id: "inv_1",
				referenceMonth: 12,
				referenceYear: 2026,
				totalAmount: 1500,
				dueDate: new Date("2026-12-31T12:00:00Z"),
				creditCard: { name: "Nubank" },
			},
		]);
		prismaMock.task.findFirst.mockResolvedValue(null);
		prismaMock.calendarEvent.findFirst.mockResolvedValue(null);

		const result = await service.syncFinancialReminders("u1");

		expect(result).toEqual({
			syncedInvoices: 1,
			createdTasks: 1,
			createdEvents: 1,
		});
		expect(prismaMock.task.create).toHaveBeenCalledTimes(1);
		expect(prismaMock.calendarEvent.create).toHaveBeenCalledTimes(1);
	});
});
