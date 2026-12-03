import { TransactionType } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { TransactionsService } from "./transactions.service.js";

describe("TransactionsService", () => {
	const txMock = {
		account: {
			findFirst: vi.fn(),
			update: vi.fn(),
		},
		transaction: {
			create: vi.fn(),
			findFirst: vi.fn(),
			delete: vi.fn(),
		},
	};

	const prismaMock = {
		$transaction: vi.fn(async (fn: (tx: typeof txMock) => Promise<unknown>) =>
			fn(txMock),
		),
		transaction: {
			findMany: vi.fn(),
			count: vi.fn(),
		},
	};

	let service: TransactionsService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new TransactionsService(prismaMock as unknown as PrismaService);
	});

	it("credits source account on INCOME transaction", async () => {
		txMock.account.findFirst.mockResolvedValue({ id: "acc_1", userId: "u1" });
		txMock.transaction.create.mockResolvedValue({ id: "tx_1" });

		await service.create("u1", {
			accountId: "acc_1",
			type: TransactionType.INCOME,
			amount: 1500,
			description: "Salário",
			date: new Date("2026-12-01T10:00:00Z"),
		});

		expect(txMock.account.update).toHaveBeenCalledWith({
			where: { id: "acc_1" },
			data: { balance: { increment: 1500 } },
		});
	});

	it("debits source and credits destination on TRANSFER transaction", async () => {
		txMock.account.findFirst
			.mockResolvedValueOnce({ id: "acc_1", userId: "u1" })
			.mockResolvedValueOnce({ id: "acc_2", userId: "u1" });
		txMock.transaction.create.mockResolvedValue({ id: "tx_2" });

		await service.create("u1", {
			accountId: "acc_1",
			destinationAccountId: "acc_2",
			type: TransactionType.TRANSFER,
			amount: 500,
			description: "Reserva",
			date: new Date("2026-12-01T10:00:00Z"),
		});

		expect(txMock.account.update).toHaveBeenNthCalledWith(1, {
			where: { id: "acc_1" },
			data: { balance: { increment: -500 } },
		});
		expect(txMock.account.update).toHaveBeenNthCalledWith(2, {
			where: { id: "acc_2" },
			data: { balance: { increment: 500 } },
		});
	});

	it("reverts balance when removing an EXPENSE transaction", async () => {
		txMock.transaction.findFirst.mockResolvedValue({
			id: "tx_3",
			userId: "u1",
			accountId: "acc_1",
			destinationAccountId: null,
			type: TransactionType.EXPENSE,
			amount: 200,
		});

		const result = await service.remove("u1", "tx_3");

		expect(txMock.account.update).toHaveBeenCalledWith({
			where: { id: "acc_1" },
			data: { balance: { increment: 200 } },
		});
		expect(txMock.transaction.delete).toHaveBeenCalledWith({
			where: { id: "tx_3" },
		});
		expect(result).toEqual({ deleted: true });
	});
});
