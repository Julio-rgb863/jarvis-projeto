import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from "@nestjs/common";
import { InvoiceStatus, TransactionType } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CreateCreditCardInput,
	PayInvoiceInput,
	UpdateCreditCardInput,
} from "./finance.schemas.js";

@Injectable()
export class CreditCardsService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string) {
		return this.prisma.creditCard.findMany({
			where: { userId, isArchived: false },
			include: {
				invoices: {
					orderBy: [{ referenceYear: "desc" }, { referenceMonth: "desc" }],
					take: 3,
				},
			},
			orderBy: { createdAt: "asc" },
		});
	}

	async create(userId: string, input: CreateCreditCardInput) {
		if (input.accountId) {
			const account = await this.prisma.account.findFirst({
				where: { id: input.accountId, userId, isArchived: false },
			});
			if (!account) {
				throw new NotFoundException("Linked account not found");
			}
		}

		return this.prisma.creditCard.create({
			data: {
				userId,
				name: input.name,
				institution: input.institution,
				lastFourDigits: input.lastFourDigits ?? null,
				limit: input.limit,
				closingDay: input.closingDay,
				dueDay: input.dueDay,
				accountId: input.accountId ?? null,
			},
		});
	}

	async update(userId: string, cardId: string, input: UpdateCreditCardInput) {
		const existing = await this.prisma.creditCard.findFirst({
			where: { id: cardId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Credit card not found");
		}

		return this.prisma.creditCard.update({
			where: { id: cardId },
			data: input,
		});
	}

	async listInvoices(userId: string, cardId: string) {
		const card = await this.prisma.creditCard.findFirst({
			where: { id: cardId, userId },
		});
		if (!card) {
			throw new NotFoundException("Credit card not found");
		}

		return this.prisma.cardInvoice.findMany({
			where: { creditCardId: cardId },
			orderBy: [{ referenceYear: "desc" }, { referenceMonth: "desc" }],
		});
	}

	async payInvoice(
		userId: string,
		cardId: string,
		invoiceId: string,
		input: PayInvoiceInput,
	) {
		return this.prisma.$transaction(async (tx) => {
			const card = await tx.creditCard.findFirst({
				where: { id: cardId, userId },
			});
			if (!card) {
				throw new NotFoundException("Credit card not found");
			}

			const invoice = await tx.cardInvoice.findFirst({
				where: { id: invoiceId, creditCardId: cardId },
			});
			if (!invoice) {
				throw new NotFoundException("Invoice not found");
			}

			if (invoice.status === InvoiceStatus.PAID) {
				throw new BadRequestException("Invoice is already paid");
			}

			const account = await tx.account.findFirst({
				where: { id: input.accountId, userId, isArchived: false },
			});
			if (!account) {
				throw new NotFoundException("Payment account not found");
			}

			const totalAmount = Number(invoice.totalAmount);
			const paidAmount = Number(invoice.paidAmount);
			const remaining = Math.max(0, totalAmount - paidAmount);
			const paymentAmount = input.amount ?? remaining;

			if (paymentAmount <= 0) {
				throw new BadRequestException("Payment amount must be positive");
			}

			const newPaidAmount = paidAmount + paymentAmount;
			const newStatus =
				newPaidAmount >= totalAmount ? InvoiceStatus.PAID : invoice.status;

			const updatedInvoice = await tx.cardInvoice.update({
				where: { id: invoiceId },
				data: {
					paidAmount: newPaidAmount,
					status: newStatus,
				},
			});

			await tx.transaction.create({
				data: {
					userId,
					accountId: input.accountId,
					type: TransactionType.EXPENSE,
					amount: paymentAmount,
					description: `Pagamento fatura ${card.name} (${invoice.referenceMonth}/${invoice.referenceYear})`,
					date: input.date,
				},
			});

			await tx.account.update({
				where: { id: input.accountId },
				data: { balance: { decrement: paymentAmount } },
			});

			return updatedInvoice;
		});
	}
}
