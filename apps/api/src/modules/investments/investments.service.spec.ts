import { BadRequestException } from "@nestjs/common";
import { InvestmentOperationType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { InvestmentsService } from "./investments.service.js";

describe("InvestmentsService", () => {
	const txMock = {
		investment: { findFirst: vi.fn(), update: vi.fn() },
		investmentOperation: { create: vi.fn() },
	};

	const prismaMock = {
		$transaction: vi.fn(async (fn: (tx: typeof txMock) => Promise<unknown>) =>
			fn(txMock),
		),
	};

	let service: InvestmentsService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new InvestmentsService(prismaMock as unknown as PrismaService);
	});

	it("recalculates weighted average price on BUY operation", async () => {
		txMock.investment.findFirst.mockResolvedValue({
			id: "inv_1",
			userId: "u1",
			quantity: 10,
			averagePrice: 100,
			currentPrice: 115,
			totalInvested: 1000,
		});
		txMock.investmentOperation.create.mockResolvedValue({ id: "op_1" });
		txMock.investment.update.mockResolvedValue({ id: "inv_1" });

		await service.recordOperation("u1", "inv_1", {
			type: InvestmentOperationType.BUY,
			quantity: 10,
			unitPrice: 120,
			date: new Date("2026-12-10T10:00:00Z"),
		});

		expect(txMock.investment.update).toHaveBeenCalledWith({
			where: { id: "inv_1" },
			data: {
				quantity: 20,
				averagePrice: 110,
				totalInvested: 2200,
				currentValue: 2300,
			},
		});
	});

	it("rejects SELL operation when quantity is insufficient", async () => {
		txMock.investment.findFirst.mockResolvedValue({
			id: "inv_1",
			userId: "u1",
			quantity: 5,
			averagePrice: 100,
			totalInvested: 500,
		});

		await expect(
			service.recordOperation("u1", "inv_1", {
				type: InvestmentOperationType.SELL,
				quantity: 8,
				unitPrice: 120,
				date: new Date("2026-12-10T10:00:00Z"),
			}),
		).rejects.toThrow(BadRequestException);
	});
});
