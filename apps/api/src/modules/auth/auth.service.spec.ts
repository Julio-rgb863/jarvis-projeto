import {
	ConflictException,
	ForbiddenException,
	UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PrismaService } from "../../prisma/prisma.service.js";
import { AuthService, UNAUTHORIZED_DEVICE_MESSAGE } from "./auth.service.js";
import { hashPassword } from "./password.util.js";

describe("AuthService", () => {
	const mockPrisma = {
		user: {
			count: vi.fn(),
			create: vi.fn(),
			findUnique: vi.fn(),
		},
		authorizedDevice: {
			create: vi.fn(),
			findUnique: vi.fn(),
			update: vi.fn(),
		},
		securityAuditLog: {
			create: vi.fn(),
			findMany: vi.fn(),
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

	it("creates the single owner account and binds the first authorized device", async () => {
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
			device: {
				deviceIdHash: "sha256-device-hash-0001",
				deviceName: "Pixel 9 Pro",
				platform: "android",
			},
		});

		expect(result.accessToken).toBe("jwt-token");
		expect(result.deviceBound).toBe(true);
		expect(mockPrisma.authorizedDevice.create).toHaveBeenCalledTimes(1);
		expect(mockPrisma.securityAuditLog.create).toHaveBeenCalledTimes(1);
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

	it("blocks login from an unauthorized device with exact Portuguese message", async () => {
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
		mockPrisma.authorizedDevice.findUnique.mockResolvedValue({
			id: "dev_1",
			deviceIdHash: "sha256-device-hash-0001",
			deviceName: "Pixel 9 Pro",
			isRevoked: false,
		});

		await expect(
			service.login({
				email: "julio@jarvis.local",
				password: "correct-password",
				device: {
					deviceIdHash: "sha256-other-device-9999",
					deviceName: "Cloned Phone",
					platform: "android",
				},
			}),
		).rejects.toThrow(new ForbiddenException(UNAUTHORIZED_DEVICE_MESSAGE));

		expect(mockPrisma.securityAuditLog.create).toHaveBeenCalledTimes(1);
	});

	it("logs in with valid credentials and matching authorized device", async () => {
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
		mockPrisma.authorizedDevice.findUnique.mockResolvedValue({
			id: "dev_1",
			deviceIdHash: "sha256-device-hash-0001",
			deviceName: "Pixel 9 Pro",
			isRevoked: false,
		});
		mockJwt.signAsync.mockResolvedValue("jwt-token");

		const ok = await service.login({
			email: "julio@jarvis.local",
			password: "correct-password",
			device: {
				deviceIdHash: "sha256-device-hash-0001",
				deviceName: "Pixel 9 Pro",
				platform: "android",
			},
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
