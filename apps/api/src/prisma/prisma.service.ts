import { resolve } from "node:path";
import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";
import pg from "pg";

if (!process.env.DATABASE_URL) {
	config({ path: resolve(import.meta.dirname, "../../../../.env") });
	if (!process.env.DATABASE_URL) {
		config({ path: resolve(process.cwd(), "../../.env") });
	}
}

@Injectable()
export class PrismaService
	extends PrismaClient
	implements OnModuleInit, OnModuleDestroy
{
	private readonly pool: pg.Pool;

	constructor() {
		const connectionString = process.env.DATABASE_URL;
		if (!connectionString) {
			throw new Error("DATABASE_URL is not set");
		}
		const pool = new pg.Pool({ connectionString });
		const adapter = new PrismaPg(pool);
		super({ adapter });
		this.pool = pool;
	}

	async onModuleInit(): Promise<void> {
		await this.$connect();
	}

	async onModuleDestroy(): Promise<void> {
		await this.$disconnect();
		await this.pool.end();
	}
}
