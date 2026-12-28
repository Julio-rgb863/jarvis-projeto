import {
	compareFixedIncomeSchema,
	compareVariableIncomeSchema,
	compoundSimulationSchema,
} from "@jarvis/types";
import { InvestmentOperationType, InvestmentType } from "@prisma/client";
import { z } from "zod";

export {
	compareFixedIncomeSchema,
	compareVariableIncomeSchema,
	compoundSimulationSchema,
};

export const createInvestmentSchema = z.object({
	name: z.string().trim().min(1).max(100),
	ticker: z.string().trim().max(20).toUpperCase().optional(),
	type: z.enum(InvestmentType),
	institution: z.string().trim().min(1).max(80),
	quantity: z.number().nonnegative().default(0),
	averagePrice: z.number().nonnegative().default(0),
	currentPrice: z.number().nonnegative().optional(),
	indexer: z.string().trim().max(30).optional(),
	rate: z.number().optional(),
	liquidityDays: z.number().int().nonnegative().optional(),
	maturityDate: z.coerce.date().optional(),
});

export type CreateInvestmentInput = z.infer<typeof createInvestmentSchema>;

export const updateInvestmentSchema = z.object({
	name: z.string().trim().min(1).max(100).optional(),
	currentPrice: z.number().nonnegative().optional(),
	rate: z.number().optional(),
	liquidityDays: z.number().int().nonnegative().optional(),
	maturityDate: z.coerce.date().nullable().optional(),
});

export type UpdateInvestmentInput = z.infer<typeof updateInvestmentSchema>;

export const recordOperationSchema = z.object({
	type: z.enum(InvestmentOperationType),
	quantity: z.number().positive(),
	unitPrice: z.number().nonnegative(),
	date: z.coerce.date().default(() => new Date()),
	notes: z.string().trim().max(300).optional(),
});

export type RecordOperationInput = z.infer<typeof recordOperationSchema>;

export const listInvestmentsQuerySchema = z.object({
	type: z.enum(InvestmentType).optional(),
});

export type ListInvestmentsQuery = z.infer<typeof listInvestmentsQuerySchema>;
