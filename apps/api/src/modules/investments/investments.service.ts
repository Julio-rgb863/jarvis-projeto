import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InvestmentOperationType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CreateInvestmentInput,
	ListInvestmentsQuery,
	RecordOperationInput,
	UpdateInvestmentInput,
} from "./investments.schemas.js";

@Injectable()
export class InvestmentsService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string, query: ListInvestmentsQuery) {
		const items = await this.prisma.investment.findMany({
			where: {
				userId,
				...(query.type ? { type: query.type } : {}),
			},
			orderBy: [{ type: "asc" }, { name: "asc" }],
		});

		let totalInvested = 0;
		let totalCurrentValue = 0;
		const allocationByType: Record<string, number> = {};

		for (const item of items) {
			const invested = Number(item.totalInvested);
			const current =
				item.currentValue !== null
					? Number(item.currentValue)
					: item.currentPrice !== null
						? Number(item.quantity) * Number(item.currentPrice)
						: invested;

			totalInvested += invested;
			totalCurrentValue += current;
			allocationByType[item.type] =
				(allocationByType[item.type] ?? 0) + current;
		}

		const profitLoss = totalCurrentValue - totalInvested;
		const profitLossPercent =
			totalInvested > 0
				? Number(((profitLoss / totalInvested) * 100).toFixed(2))
				: 0;

		return {
			items,
			summary: {
				totalInvested: totalInvested.toFixed(2),
				totalCurrentValue: totalCurrentValue.toFixed(2),
				profitLoss: profitLoss.toFixed(2),
				profitLossPercent,
				allocationByType,
			},
		};
	}

	async create(userId: string, input: CreateInvestmentInput) {
		const totalInvested = Number(
			(input.quantity * input.averagePrice).toFixed(2),
		);
		const currentValue =
			input.currentPrice !== undefined
				? Number((input.quantity * input.currentPrice).toFixed(2))
				: totalInvested;

		return this.prisma.investment.create({
			data: {
				userId,
				name: input.name,
				ticker: input.ticker ?? null,
				type: input.type,
				institution: input.institution,
				quantity: input.quantity,
				averagePrice: input.averagePrice,
				currentPrice: input.currentPrice ?? null,
				totalInvested,
				currentValue,
				indexer: input.indexer ?? null,
				rate: input.rate ?? null,
				liquidityDays: input.liquidityDays ?? null,
				maturityDate: input.maturityDate ?? null,
			},
		});
	}

	async update(
		userId: string,
		investmentId: string,
		input: UpdateInvestmentInput,
	) {
		const existing = await this.prisma.investment.findFirst({
			where: { id: investmentId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Investment not found");
		}

		const currentValue =
			input.currentPrice !== undefined
				? Number((Number(existing.quantity) * input.currentPrice).toFixed(2))
				: undefined;

		return this.prisma.investment.update({
			where: { id: investmentId },
			data: {
				...input,
				...(currentValue !== undefined ? { currentValue } : {}),
			},
		});
	}

	async recordOperation(
		userId: string,
		investmentId: string,
		input: RecordOperationInput,
	) {
		return this.prisma.$transaction(async (tx) => {
			const existing = await tx.investment.findFirst({
				where: { id: investmentId, userId },
			});
			if (!existing) {
				throw new NotFoundException("Investment not found");
			}

			const totalAmount = Number((input.quantity * input.unitPrice).toFixed(2));

			const operation = await tx.investmentOperation.create({
				data: {
					investmentId,
					type: input.type,
					quantity: input.quantity,
					unitPrice: input.unitPrice,
					totalAmount,
					date: input.date,
					notes: input.notes ?? null,
				},
			});

			let nextQty = Number(existing.quantity);
			let nextTotalInvested = Number(existing.totalInvested);
			let nextAveragePrice = Number(existing.averagePrice);

			if (input.type === InvestmentOperationType.BUY) {
				nextQty += input.quantity;
				nextTotalInvested += totalAmount;
				nextAveragePrice = nextQty > 0 ? nextTotalInvested / nextQty : 0;
			} else if (input.type === InvestmentOperationType.SELL) {
				if (input.quantity > nextQty) {
					throw new BadRequestException(
						"Insufficient investment quantity to sell",
					);
				}
				const soldCost = input.quantity * nextAveragePrice;
				nextQty -= input.quantity;
				nextTotalInvested = Math.max(0, nextTotalInvested - soldCost);
				if (nextQty === 0) {
					nextAveragePrice = 0;
				}
			}

			const currentPrice = existing.currentPrice
				? Number(existing.currentPrice)
				: nextAveragePrice;
			const nextCurrentValue = Number((nextQty * currentPrice).toFixed(2));

			const investment = await tx.investment.update({
				where: { id: investmentId },
				data: {
					quantity: nextQty,
					averagePrice: Number(nextAveragePrice.toFixed(4)),
					totalInvested: Number(nextTotalInvested.toFixed(2)),
					currentValue: nextCurrentValue,
				},
			});

			return { operation, investment };
		});
	}

	async remove(userId: string, investmentId: string) {
		const existing = await this.prisma.investment.findFirst({
			where: { id: investmentId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Investment not found");
		}

		await this.prisma.investment.delete({ where: { id: investmentId } });
		return { deleted: true };
	}
}
