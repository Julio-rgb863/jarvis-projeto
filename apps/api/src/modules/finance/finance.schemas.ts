import { AccountType, TransactionType } from "@prisma/client";
import { z } from "zod";

export const createAccountSchema = z.object({
	name: z.string().trim().min(1).max(80),
	institution: z.string().trim().min(1).max(80),
	type: z.enum(AccountType),
	balance: z.number().default(0),
	currency: z.string().trim().length(3).toUpperCase().default("BRL"),
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const updateAccountSchema = z.object({
	name: z.string().trim().min(1).max(80).optional(),
	institution: z.string().trim().min(1).max(80).optional(),
	isArchived: z.boolean().optional(),
});

export type UpdateAccountInput = z.infer<typeof updateAccountSchema>;

export const createTransactionSchema = z
	.object({
		accountId: z.string().min(1),
		destinationAccountId: z.string().min(1).optional(),
		categoryId: z.string().min(1).optional(),
		type: z.enum(TransactionType),
		amount: z.number().positive(),
		description: z.string().trim().min(1).max(200),
		notes: z.string().trim().max(500).optional(),
		date: z.coerce.date().default(() => new Date()),
	})
	.refine(
		(data) =>
			data.type !== TransactionType.TRANSFER ||
			(Boolean(data.destinationAccountId) &&
				data.destinationAccountId !== data.accountId),
		{
			message:
				"Transfers require a destinationAccountId different from accountId",
			path: ["destinationAccountId"],
		},
	);

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

export const listTransactionsQuerySchema = z.object({
	accountId: z.string().min(1).optional(),
	type: z.enum(TransactionType).optional(),
	limit: z.coerce.number().int().min(1).max(100).default(50),
	offset: z.coerce.number().int().min(0).default(0),
});

export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
