import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaService } from "./prisma.service.js";

describe("PrismaService", () => {
	const originalDatabaseUrl = process.env.DATABASE_URL;

	beforeEach(() => {
		process.env.DATABASE_URL =
			"postgresql://jarvis:jarvis_dev@localhost:5433/jarvis?schema=public";
	});

	afterEach(() => {
		if (originalDatabaseUrl === undefined) {
			delete process.env.DATABASE_URL;
		} else {
			process.env.DATABASE_URL = originalDatabaseUrl;
		}
		vi.restoreAllMocks();
	});

	it("connects on module init and disconnects on module destroy", async () => {
		const service = new PrismaService();
		const connectSpy = vi.spyOn(service, "$connect").mockResolvedValue();
		const disconnectSpy = vi.spyOn(service, "$disconnect").mockResolvedValue();

		await service.onModuleInit();
		expect(connectSpy).toHaveBeenCalledTimes(1);

		await service.onModuleDestroy();
		expect(disconnectSpy).toHaveBeenCalledTimes(1);
	});
});
