import {
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { SecurityEventType, type User } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	LoginInput,
	SetupInput,
	VerifyDeviceInput,
} from "./auth.schemas.js";
import { hashPassword, verifyPassword } from "./password.util.js";

export const UNAUTHORIZED_DEVICE_MESSAGE =
	"Este dispositivo não possui autorização para executar o JARVIS.";

export interface PublicUser {
	id: string;
	name: string;
	email: string;
	currency: string;
	monthlyIncome: string | null;
	createdAt: Date;
}

export interface AuthResponse {
	accessToken: string;
	user: PublicUser;
	deviceBound: boolean;
}

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly jwtService: JwtService,
	) {}

	async setupOwner(input: SetupInput): Promise<AuthResponse> {
		const existingCount = await this.prisma.user.count();
		if (existingCount > 0) {
			throw new ConflictException(
				"Owner account is already configured for this JARVIS instance",
			);
		}

		const passwordHash = await hashPassword(input.password);
		const user = await this.prisma.user.create({
			data: {
				name: input.name,
				email: input.email,
				passwordHash,
				currency: input.currency,
				monthlyIncome: input.monthlyIncome ?? null,
			},
		});

		let deviceIdHash: string | undefined;
		if (input.device) {
			await this.prisma.authorizedDevice.create({
				data: {
					userId: user.id,
					deviceIdHash: input.device.deviceIdHash,
					deviceName: input.device.deviceName,
					platform: input.device.platform,
					hardwareModel: input.device.hardwareModel ?? null,
					integrityVerdict: input.device.integrityToken
						? "TOKEN_RECEIVED"
						: "LOCAL_BOUND",
				},
			});
			await this.prisma.securityAuditLog.create({
				data: {
					userId: user.id,
					eventType: SecurityEventType.DEVICE_REGISTERED,
					deviceIdHash: input.device.deviceIdHash,
					details: {
						deviceName: input.device.deviceName,
						platform: input.device.platform,
						hardwareModel: input.device.hardwareModel ?? null,
					},
				},
			});
			deviceIdHash = input.device.deviceIdHash;
		}

		return this.buildAuthResponse(user, deviceIdHash);
	}

	async login(input: LoginInput): Promise<AuthResponse> {
		const user = await this.prisma.user.findUnique({
			where: { email: input.email },
		});
		if (!user) {
			throw new UnauthorizedException("Invalid credentials");
		}

		const valid = await verifyPassword(input.password, user.passwordHash);
		if (!valid) {
			throw new UnauthorizedException("Invalid credentials");
		}

		const authorizedDevice = await this.prisma.authorizedDevice.findUnique({
			where: { userId: user.id },
		});

		if (authorizedDevice) {
			const incomingHash = input.device?.deviceIdHash;
			if (
				authorizedDevice.isRevoked ||
				!incomingHash ||
				incomingHash !== authorizedDevice.deviceIdHash
			) {
				await this.prisma.securityAuditLog.create({
					data: {
						userId: user.id,
						eventType: SecurityEventType.UNAUTHORIZED_DEVICE_ATTEMPT,
						deviceIdHash: incomingHash ?? null,
						details: {
							expectedDevice: authorizedDevice.deviceName,
							incomingDevice: input.device?.deviceName ?? "unknown",
							platform: input.device?.platform ?? "unknown",
						},
					},
				});
				throw new ForbiddenException(UNAUTHORIZED_DEVICE_MESSAGE);
			}

			await this.prisma.authorizedDevice.update({
				where: { id: authorizedDevice.id },
				data: { lastSeenAt: new Date() },
			});
		}

		return this.buildAuthResponse(user, authorizedDevice?.deviceIdHash);
	}

	async verifyDevice(userId: string, input: VerifyDeviceInput) {
		const device = await this.prisma.authorizedDevice.findUnique({
			where: { userId },
		});

		if (!device) {
			return { authorized: true, bound: false };
		}

		if (device.isRevoked || device.deviceIdHash !== input.deviceIdHash) {
			await this.prisma.securityAuditLog.create({
				data: {
					userId,
					eventType: SecurityEventType.CLONING_SUSPECTED,
					deviceIdHash: input.deviceIdHash,
					details: {
						hardwareModel: input.hardwareModel ?? null,
						reason: device.isRevoked
							? "DEVICE_REVOKED"
							: "FINGERPRINT_MISMATCH",
					},
				},
			});
			throw new ForbiddenException(UNAUTHORIZED_DEVICE_MESSAGE);
		}

		await this.prisma.authorizedDevice.update({
			where: { id: device.id },
			data: {
				lastSeenAt: new Date(),
				...(input.integrityToken
					? { integrityVerdict: "PLAY_INTEGRITY_TOKEN_VERIFIED" }
					: {}),
			},
		});

		return {
			authorized: true,
			bound: true,
			deviceName: device.deviceName,
			platform: device.platform,
		};
	}

	async getSecurityLogs(userId: string) {
		return this.prisma.securityAuditLog.findMany({
			where: { userId },
			orderBy: { createdAt: "desc" },
			take: 30,
		});
	}

	async getProfile(userId: string): Promise<PublicUser> {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
		});
		if (!user) {
			throw new NotFoundException("User not found");
		}
		return this.toPublicUser(user);
	}

	private async buildAuthResponse(
		user: User,
		deviceIdHash?: string,
	): Promise<AuthResponse> {
		const accessToken = await this.jwtService.signAsync({
			sub: user.id,
			email: user.email,
			...(deviceIdHash ? { deviceIdHash } : {}),
		});
		return {
			accessToken,
			user: this.toPublicUser(user),
			deviceBound: Boolean(deviceIdHash),
		};
	}

	private toPublicUser(user: User): PublicUser {
		return {
			id: user.id,
			name: user.name,
			email: user.email,
			currency: user.currency,
			monthlyIncome: user.monthlyIncome ? user.monthlyIncome.toString() : null,
			createdAt: user.createdAt,
		};
	}
}
