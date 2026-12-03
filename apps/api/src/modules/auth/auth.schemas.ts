import { z } from "zod";

export const setupSchema = z.object({
	name: z.string().trim().min(2).max(100),
	email: z.email().trim().toLowerCase(),
	password: z.string().min(8).max(128),
	currency: z.string().trim().length(3).toUpperCase().default("BRL"),
	monthlyIncome: z.number().nonnegative().optional(),
});

export type SetupInput = z.infer<typeof setupSchema>;

export const loginSchema = z.object({
	email: z.email().trim().toLowerCase(),
	password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginSchema>;
