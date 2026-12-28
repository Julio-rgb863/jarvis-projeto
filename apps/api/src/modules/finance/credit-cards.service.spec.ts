import { BadRequestException } from "@nestjs/common";
import { InvoiceStatus, TransactionType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { CreditCardsService } from "./credit-cards.service.js";

describe("CreditCardsService", () => {
	const txMock = {
		creditCard: { findFirst: vi.fn() },
		cardInvoice: { findFirst: vi.fn(), update: vi.fn() },
		account: { findFirst: vi.fn(), update: vi.fn() },
		transaction: { create: vi.fn() },
	};

	const prismaMock = {
		$transaction: vi.fn(async (fn: (tx: typeof txMock) => Promise<unknown>) =>
			fn(txMock),
		),
	};

	let service: CreditCardsService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new CreditCardsService(prismaMock as unknown as PrismaService);
	});

	it("pays full remaining invoice, creates expense transaction, and debits account", async () => {
		txMock.creditCard.findFirst.mockResolvedValue({
			id: "card_1",
			name: "Nubank Ultravioleta",
		});
		txMock.cardInvoice.findFirst.mockResolvedValue({
			id: "inv_1",
			referenceMonth: 12,
			referenceYear: 2026,
			totalAmount: 1200,
			paidAmount: 200,
			status: InvoiceStatus.CLOSED,
		});
		txMock.account.findFirst.mockResolvedValue({ id: "acc_1" });
		txMock.cardInvoice.update.mockResolvedValue({
			id: "inv_1",
			paidAmount: 1200,
			status: InvoiceStatus.PAID,
		});

		const result = await service.payInvoice("u1", "card_1", "inv_1", {
			accountId: "acc_1",
			date: new Date("2026-12-10T12:00:00Z"),
		});

		expect(result.status).toBe(InvoiceStatus.PAID);
		expect(txMock.transaction.create).toHaveBeenCalledWith({
			data: expect.objectContaining({
				userId: "u1",
				accountId: "acc_1",
				type: TransactionType.EXPENSE,
				amount: 1000,
			}),
		});
		expect(txMock.account.update).toHaveBeenCalledWith({
			where: { id: "acc_1" },
			data: { balance: { decrement: 1000 } },
		});
	});

	it("rejects paying an already paid invoice", async () => {
		txMock.creditCard.findFirst.mockResolvedValue({ id: "card_1" });
		txMock.cardInvoice.findFirst.mockResolvedValue({
			id: "inv_1",
			status: InvoiceStatus.PAID,
		});

		await expect(
			service.payInvoice("u1", "card_1", "inv_1", {
				accountId: "acc_1",
				date: new Date("2026-12-10T12:00:00Z"),
			}),
		).rejects.toThrow(BadRequestException);
	});
});
