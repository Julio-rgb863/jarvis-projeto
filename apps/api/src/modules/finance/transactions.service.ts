import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { Prisma, TransactionType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CreateTransactionInput,
	ListTransactionsQuery,
} from "./finance.schemas.js";

@Injectable()
export class TransactionsService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string, query: ListTransactionsQuery) {
		const where: Prisma.TransactionWhereInput = {
			userId,
			...(query.accountId ? { accountId: query.accountId } : {}),
			...(query.type ? { type: query.type } : {}),
		};

		const [items, total] = await Promise.all([
			this.prisma.transaction.findMany({
				where,
				orderBy: [{ date: "desc" }, { createdAt: "desc" }],
				take: query.limit,
				skip: query.offset,
			}),
			this.prisma.transaction.count({ where }),
		]);

		return { items, total, limit: query.limit, offset: query.offset };
	}

	async create(userId: string, input: CreateTransactionInput) {
		return this.prisma.$transaction(async (tx) => {
			const sourceAccount = await tx.account.findFirst({
				where: { id: input.accountId, userId, isArchived: false },
			});
			if (!sourceAccount) {
				throw new NotFoundException("Source account not found");
			}

			if (input.type === TransactionType.TRANSFER) {
				if (!input.destinationAccountId) {
					throw new BadRequestException(
						"destinationAccountId is required for transfers",
					);
				}
				const destAccount = await tx.account.findFirst({
					where: {
						id: input.destinationAccountId,
						userId,
						isArchived: false,
					},
				});
				if (!destAccount) {
					throw new NotFoundException("Destination account not found");
				}
			}

			const transaction = await tx.transaction.create({
				data: {
					userId,
					accountId: input.accountId,
					destinationAccountId: input.destinationAccountId ?? null,
					categoryId: input.categoryId ?? null,
					type: input.type,
					amount: input.amount,
					description: input.description,
					notes: input.notes ?? null,
					date: input.date,
				},
			});

			await this.applyBalanceDelta(tx, {
				type: input.type,
				amount: input.amount,
				accountId: input.accountId,
				destinationAccountId: input.destinationAccountId ?? null,
				direction: 1,
			});

			return transaction;
		});
	}

	async remove(userId: string, transactionId: string) {
		return this.prisma.$transaction(async (tx) => {
			const existing = await tx.transaction.findFirst({
				where: { id: transactionId, userId },
			});
			if (!existing) {
				throw new NotFoundException("Transaction not found");
			}

			await this.applyBalanceDelta(tx, {
				type: existing.type,
				amount: Number(existing.amount),
				accountId: existing.accountId,
				destinationAccountId: existing.destinationAccountId,
				direction: -1,
			});

			await tx.transaction.delete({ where: { id: transactionId } });
			return { deleted: true };
		});
	}

	private async applyBalanceDelta(
		tx: Prisma.TransactionClient,
		params: {
			type: TransactionType;
			amount: number;
			accountId: string;
			destinationAccountId: string | null;
			direction: 1 | -1;
		},
	): Promise<void> {
		const { type, amount, accountId, destinationAccountId, direction } = params;
		const sourceDelta =
			(type === TransactionType.INCOME ? amount : -amount) * direction;

		await tx.account.update({
			where: { id: accountId },
			data: { balance: { increment: sourceDelta } },
		});

		if (type === TransactionType.TRANSFER && destinationAccountId) {
			await tx.account.update({
				where: { id: destinationAccountId },
				data: { balance: { increment: amount * direction } },
			});
		}
	}
}
