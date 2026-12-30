import { z } from "zod";

export const deviceMetadataSchema = z.object({
	deviceIdHash: z.string().trim().min(16).max(256),
	deviceName: z.string().trim().min(1).max(100),
	platform: z.string().trim().min(1).max(40),
	hardwareModel: z.string().trim().max(100).optional(),
	integrityToken: z.string().trim().max(4096).optional(),
});

export type DeviceMetadataInput = z.infer<typeof deviceMetadataSchema>;

export const setupSchema = z.object({
	name: z.string().trim().min(2).max(100),
	email: z.email().trim().toLowerCase(),
	password: z.string().min(8).max(128),
	currency: z.string().trim().length(3).toUpperCase().default("BRL"),
	monthlyIncome: z.number().nonnegative().optional(),
	device: deviceMetadataSchema.optional(),
});

export type SetupInput = z.infer<typeof setupSchema>;

export const loginSchema = z.object({
	email: z.email().trim().toLowerCase(),
	password: z.string().min(1),
	device: deviceMetadataSchema.optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const verifyDeviceSchema = z.object({
	deviceIdHash: z.string().trim().min(16).max(256),
	hardwareModel: z.string().trim().max(100).optional(),
	integrityToken: z.string().trim().max(4096).optional(),
});

export type VerifyDeviceInput = z.infer<typeof verifyDeviceSchema>;
