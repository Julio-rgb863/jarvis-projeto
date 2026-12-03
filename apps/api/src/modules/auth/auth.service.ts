import {
	ConflictException,
	Injectable,
	NotFoundException,
	UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { User } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { LoginInput, SetupInput } from "./auth.schemas.js";
import { hashPassword, verifyPassword } from "./password.util.js";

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

		return this.buildAuthResponse(user);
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

		return this.buildAuthResponse(user);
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

	private async buildAuthResponse(user: User): Promise<AuthResponse> {
		const accessToken = await this.jwtService.signAsync({
			sub: user.id,
			email: user.email,
		});
		return {
			accessToken,
			user: this.toPublicUser(user),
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
