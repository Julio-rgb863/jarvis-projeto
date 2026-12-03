import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import type {
	CreateAccountInput,
	UpdateAccountInput,
} from "./finance.schemas.js";

@Injectable()
export class AccountsService {
	constructor(private readonly prisma: PrismaService) {}

	async list(userId: string) {
		const accounts = await this.prisma.account.findMany({
			where: { userId, isArchived: false },
			orderBy: { createdAt: "asc" },
		});

		const totalBalance = accounts.reduce(
			(acc, account) => acc + Number(account.balance),
			0,
		);

		return {
			accounts,
			totalBalance: totalBalance.toFixed(2),
		};
	}

	async create(userId: string, input: CreateAccountInput) {
		return this.prisma.account.create({
			data: {
				userId,
				name: input.name,
				institution: input.institution,
				type: input.type,
				balance: input.balance,
				currency: input.currency,
			},
		});
	}

	async update(userId: string, accountId: string, input: UpdateAccountInput) {
		const existing = await this.prisma.account.findFirst({
			where: { id: accountId, userId },
		});
		if (!existing) {
			throw new NotFoundException("Account not found");
		}

		return this.prisma.account.update({
			where: { id: accountId },
			data: input,
		});
	}
}
