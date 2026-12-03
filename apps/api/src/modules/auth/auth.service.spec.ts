import { ConflictException, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { AuthService } from "./auth.service.js";
import { hashPassword } from "./password.util.js";

describe("AuthService", () => {
	const mockPrisma = {
		user: {
			count: vi.fn(),
			create: vi.fn(),
			findUnique: vi.fn(),
		},
	};
	const mockJwt = {
		signAsync: vi.fn(),
	};

	let service: AuthService;

	beforeEach(() => {
		vi.clearAllMocks();
		service = new AuthService(
			mockPrisma as unknown as PrismaService,
			mockJwt as unknown as JwtService,
		);
	});

	it("creates the single owner account when no user exists", async () => {
		mockPrisma.user.count.mockResolvedValue(0);
		mockPrisma.user.create.mockResolvedValue({
			id: "user_1",
			name: "Júlio",
			email: "julio@jarvis.local",
			passwordHash: "salt:hash",
			currency: "BRL",
			monthlyIncome: null,
			createdAt: new Date("2026-01-01T00:00:00Z"),
			updatedAt: new Date("2026-01-01T00:00:00Z"),
		});
		mockJwt.signAsync.mockResolvedValue("jwt-token");

		const result = await service.setupOwner({
			name: "Júlio",
			email: "julio@jarvis.local",
			password: "supersecretpassword",
			currency: "BRL",
		});

		expect(result.accessToken).toBe("jwt-token");
		expect(result.user.email).toBe("julio@jarvis.local");
		expect("passwordHash" in result.user).toBe(false);
	});

	it("rejects setup when owner account already exists", async () => {
		mockPrisma.user.count.mockResolvedValue(1);

		await expect(
			service.setupOwner({
				name: "Outro",
				email: "outro@jarvis.local",
				password: "supersecretpassword",
				currency: "BRL",
			}),
		).rejects.toThrow(ConflictException);
	});

	it("logs in with valid credentials and rejects invalid password", async () => {
		const passwordHash = await hashPassword("correct-password");
		mockPrisma.user.findUnique.mockResolvedValue({
			id: "user_1",
			name: "Júlio",
			email: "julio@jarvis.local",
			passwordHash,
			currency: "BRL",
			monthlyIncome: null,
			createdAt: new Date("2026-01-01T00:00:00Z"),
			updatedAt: new Date("2026-01-01T00:00:00Z"),
		});
		mockJwt.signAsync.mockResolvedValue("jwt-token");

		const ok = await service.login({
			email: "julio@jarvis.local",
			password: "correct-password",
		});
		expect(ok.accessToken).toBe("jwt-token");

		await expect(
			service.login({
				email: "julio@jarvis.local",
				password: "wrong-password",
			}),
		).rejects.toThrow(UnauthorizedException);
	});
});
