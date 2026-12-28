import { z } from "zod";

export const ACCOUNT_TYPES = [
	"CHECKING",
	"SAVINGS",
	"WALLET",
	"INVESTMENT",
	"CREDIT_CARD",
] as const;

export const TRANSACTION_TYPES = [
	"INCOME",
	"EXPENSE",
	"TRANSFER",
	"INVESTMENT",
] as const;

export const GOAL_TYPES = [
	"EMERGENCY_FUND",
	"PURCHASE",
	"TRAVEL",
	"RETIREMENT",
	"OTHER",
] as const;

export const GOAL_STATUSES = [
	"ACTIVE",
	"PAUSED",
	"COMPLETED",
	"CANCELLED",
] as const;

export const INVESTMENT_TYPES = [
	"TESOURO_DIRETO",
	"CDB",
	"LCI_LCA",
	"FII",
	"ETF",
	"STOCK",
	"CRYPTO",
	"FUND",
	"OTHER",
] as const;

export const INVESTMENT_OPERATION_TYPES = [
	"BUY",
	"SELL",
	"DIVIDEND",
	"YIELD",
	"FEE",
] as const;

export const SIMULATOR_MODES = [
	"COMPOUND_INTEREST",
	"TESOURO_VS_CDB",
	"ETF_VS_FII",
] as const;

export const compoundSimulationSchema = z.object({
	initialAmount: z.number().nonnegative().default(0),
	monthlyContribution: z.number().nonnegative().default(0),
	months: z.number().int().min(1).max(600),
	annualRatePercent: z.number().min(0).max(200),
	inflationAnnualPercent: z.number().min(0).max(100).default(4.5),
});

export type CompoundSimulationInput = z.infer<typeof compoundSimulationSchema>;

export const compareFixedIncomeSchema = z.object({
	initialAmount: z.number().nonnegative().default(0),
	monthlyContribution: z.number().nonnegative().default(0),
	months: z.number().int().min(1).max(600),
	selicAnnualPercent: z.number().min(0).max(100).default(11.25),
	tesouroRatePercent: z.number().min(0).max(100).default(11.25),
	cdbPercentOfCdi: z.number().min(1).max(300).default(110),
	cdiAnnualPercent: z.number().min(0).max(100).default(11.15),
});

export type CompareFixedIncomeInput = z.infer<typeof compareFixedIncomeSchema>;

export const compareVariableIncomeSchema = z.object({
	initialAmount: z.number().nonnegative().default(0),
	monthlyContribution: z.number().nonnegative().default(0),
	months: z.number().int().min(1).max(600),
	etfAnnualReturnPercent: z.number().min(-50).max(100).default(12),
	fiiAnnualDividendYieldPercent: z.number().min(0).max(50).default(9.5),
	fiiAnnualAppreciationPercent: z.number().min(-50).max(100).default(2.5),
});

export type CompareVariableIncomeInput = z.infer<
	typeof compareVariableIncomeSchema
>;

export const aiChatSchema = z.object({
	conversationId: z.string().min(1).optional(),
	message: z.string().trim().min(1).max(4000),
});

export type AiChatInput = z.infer<typeof aiChatSchema>;
