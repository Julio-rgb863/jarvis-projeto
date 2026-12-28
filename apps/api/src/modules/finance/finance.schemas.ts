import {
	AccountType,
	CategoryType,
	GoalStatus,
	GoalType,
	TransactionType,
} from "@prisma/client";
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

export const createCategorySchema = z.object({
	name: z.string().trim().min(1).max(60),
	type: z.enum(CategoryType),
	icon: z.string().trim().max(40).optional(),
	color: z.string().trim().max(20).optional(),
	parentId: z.string().min(1).optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z.object({
	name: z.string().trim().min(1).max(60).optional(),
	icon: z.string().trim().max(40).nullable().optional(),
	color: z.string().trim().max(20).nullable().optional(),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export const listCategoriesQuerySchema = z.object({
	type: z.enum(CategoryType).optional(),
});

export type ListCategoriesQuery = z.infer<typeof listCategoriesQuerySchema>;

export const createCreditCardSchema = z.object({
	name: z.string().trim().min(1).max(80),
	institution: z.string().trim().min(1).max(80),
	lastFourDigits: z
		.string()
		.trim()
		.regex(/^\d{4}$/, "Must be 4 digits")
		.optional(),
	limit: z.number().positive(),
	closingDay: z.number().int().min(1).max(31),
	dueDay: z.number().int().min(1).max(31),
	accountId: z.string().min(1).optional(),
});

export type CreateCreditCardInput = z.infer<typeof createCreditCardSchema>;

export const updateCreditCardSchema = z.object({
	name: z.string().trim().min(1).max(80).optional(),
	institution: z.string().trim().min(1).max(80).optional(),
	limit: z.number().positive().optional(),
	closingDay: z.number().int().min(1).max(31).optional(),
	dueDay: z.number().int().min(1).max(31).optional(),
	isArchived: z.boolean().optional(),
});

export type UpdateCreditCardInput = z.infer<typeof updateCreditCardSchema>;

export const payInvoiceSchema = z.object({
	accountId: z.string().min(1),
	amount: z.number().positive().optional(),
	date: z.coerce.date().default(() => new Date()),
});

export type PayInvoiceInput = z.infer<typeof payInvoiceSchema>;

export const createGoalSchema = z.object({
	name: z.string().trim().min(1).max(100),
	type: z.enum(GoalType).default(GoalType.OTHER),
	targetAmount: z.number().positive(),
	currentAmount: z.number().nonnegative().default(0),
	monthlyContribution: z.number().positive().optional(),
	targetDate: z.coerce.date().optional(),
	priority: z.number().int().min(1).max(10).default(1),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;

export const updateGoalSchema = z.object({
	name: z.string().trim().min(1).max(100).optional(),
	type: z.enum(GoalType).optional(),
	targetAmount: z.number().positive().optional(),
	monthlyContribution: z.number().positive().nullable().optional(),
	targetDate: z.coerce.date().nullable().optional(),
	priority: z.number().int().min(1).max(10).optional(),
	status: z.enum(GoalStatus).optional(),
});

export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;

export const contributeGoalSchema = z.object({
	amount: z.number().positive(),
});

export type ContributeGoalInput = z.infer<typeof contributeGoalSchema>;

export const listGoalsQuerySchema = z.object({
	status: z.enum(GoalStatus).optional(),
});

export type ListGoalsQuery = z.infer<typeof listGoalsQuerySchema>;
