import type { AiChatInput } from "@jarvis/types";
import { Injectable, NotFoundException } from "@nestjs/common";
import { AiMessageRole } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service.js";

export type FinancialSnapshot = {
	totalAccountBalance: number;
	accountsCount: number;
	totalInvested: number;
	investmentsCount: number;
	activeGoalsCount: number;
	recentExpensesTotal: number;
	recentIncomeTotal: number;
	pendingTasksCount: number;
	activeHabitsCount: number;
	todayEventsCount: number;
};

@Injectable()
export class AiService {
	constructor(private readonly prisma: PrismaService) {}

	async listConversations(userId: string) {
		return this.prisma.aiConversation.findMany({
			where: { userId },
			orderBy: { updatedAt: "desc" },
			take: 30,
		});
	}

	async getConversation(userId: string, conversationId: string) {
		const conversation = await this.prisma.aiConversation.findFirst({
			where: { id: conversationId, userId },
			include: {
				messages: {
					orderBy: { createdAt: "asc" },
				},
			},
		});
		if (!conversation) {
			throw new NotFoundException("Conversation not found");
		}
		return conversation;
	}

	async chat(userId: string, input: AiChatInput) {
		let conversationId = input.conversationId;

		if (conversationId) {
			const existing = await this.prisma.aiConversation.findFirst({
				where: { id: conversationId, userId },
			});
			if (!existing) {
				throw new NotFoundException("Conversation not found");
			}
		} else {
			const created = await this.prisma.aiConversation.create({
				data: {
					userId,
					title: input.message.slice(0, 60),
				},
			});
			conversationId = created.id;
		}

		await this.prisma.aiMessage.create({
			data: {
				conversationId,
				role: AiMessageRole.USER,
				content: input.message,
			},
		});

		const snapshot = await this.buildFinancialSnapshot(userId);
		const history = await this.prisma.aiMessage.findMany({
			where: { conversationId },
			orderBy: { createdAt: "asc" },
			take: 12,
		});

		const { reply, provider } = await this.generateReply(
			input.message,
			snapshot,
			history.map((m) => ({
				role: m.role === AiMessageRole.USER ? "user" : "assistant",
				content: m.content,
			})),
		);

		const assistantMessage = await this.prisma.aiMessage.create({
			data: {
				conversationId,
				role: AiMessageRole.ASSISTANT,
				content: reply,
				metadata: { provider, snapshot },
			},
		});

		return {
			conversationId,
			message: assistantMessage,
			provider,
			snapshot,
		};
	}

	async buildFinancialSnapshot(userId: string): Promise<FinancialSnapshot> {
		const startOfDay = new Date();
		startOfDay.setHours(0, 0, 0, 0);
		const endOfDay = new Date();
		endOfDay.setHours(23, 59, 59, 999);

		const [
			accounts,
			investments,
			goals,
			recentTransactions,
			pendingTasksCount,
			activeHabitsCount,
			todayEventsCount,
		] = await Promise.all([
			this.prisma.account.findMany({
				where: { userId, isArchived: false },
				select: { balance: true },
			}),
			this.prisma.investment.findMany({
				where: { userId },
				select: { totalInvested: true },
			}),
			this.prisma.goal.count({
				where: { userId, status: "ACTIVE" },
			}),
			this.prisma.transaction.findMany({
				where: { userId },
				orderBy: { date: "desc" },
				take: 20,
				select: { type: true, amount: true },
			}),
			this.prisma.task.count({
				where: { userId, status: { not: "DONE" } },
			}),
			this.prisma.habit.count({
				where: { userId, isActive: true },
			}),
			this.prisma.calendarEvent.count({
				where: { userId, startAt: { gte: startOfDay, lte: endOfDay } },
			}),
		]);

		const totalAccountBalance = accounts.reduce(
			(sum, acc) => sum + Number(acc.balance),
			0,
		);
		const totalInvested = investments.reduce(
			(sum, inv) => sum + Number(inv.totalInvested),
			0,
		);

		let recentExpensesTotal = 0;
		let recentIncomeTotal = 0;
		for (const tx of recentTransactions) {
			const val = Number(tx.amount);
			if (tx.type === "EXPENSE") recentExpensesTotal += val;
			if (tx.type === "INCOME") recentIncomeTotal += val;
		}

		return {
			totalAccountBalance: Number(totalAccountBalance.toFixed(2)),
			accountsCount: accounts.length,
			totalInvested: Number(totalInvested.toFixed(2)),
			investmentsCount: investments.length,
			activeGoalsCount: goals,
			recentExpensesTotal: Number(recentExpensesTotal.toFixed(2)),
			recentIncomeTotal: Number(recentIncomeTotal.toFixed(2)),
			pendingTasksCount,
			activeHabitsCount,
			todayEventsCount,
		};
	}

	private async generateReply(
		userMessage: string,
		snapshot: FinancialSnapshot,
		history: Array<{ role: "user" | "assistant"; content: string }>,
	): Promise<{ reply: string; provider: "llm" | "local-fallback" }> {
		const apiKey = process.env.AI_API_KEY;
		if (apiKey) {
			const baseUrl = (
				process.env.AI_BASE_URL ?? "https://api.openai.com/v1"
			).replace(/\/+$/, "");
			const model = process.env.AI_MODEL ?? "gpt-4o-mini";
			const systemPrompt = [
				"Você é o JARVIS, um copiloto financeiro pessoal em português.",
				"Regras obrigatórias:",
				"1. Nunca invente números. Use apenas os dados reais fornecidos abaixo.",
				"2. Sempre apresente Vantagens, Desvantagens e Riscos nas recomendações.",
				"3. Nunca execute operações financeiras automaticamente.",
				`Dados atuais do usuário: Saldo em contas: R$ ${snapshot.totalAccountBalance.toFixed(2)} (${snapshot.accountsCount} contas); Total investido: R$ ${snapshot.totalInvested.toFixed(2)} (${snapshot.investmentsCount} ativos); Metas ativas: ${snapshot.activeGoalsCount}; Receitas recentes: R$ ${snapshot.recentIncomeTotal.toFixed(2)}; Despesas recentes: R$ ${snapshot.recentExpensesTotal.toFixed(2)}; Tarefas pendentes: ${snapshot.pendingTasksCount}; Eventos hoje: ${snapshot.todayEventsCount}; Hábitos ativos: ${snapshot.activeHabitsCount}.`,
			].join("\n");

			try {
				const response = await fetch(`${baseUrl}/chat/completions`, {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${apiKey}`,
					},
					body: JSON.stringify({
						model,
						messages: [{ role: "system", content: systemPrompt }, ...history],
					}),
				});

				if (response.ok) {
					const data = (await response.json()) as {
						choices?: Array<{ message?: { content?: string } }>;
					};
					const content = data.choices?.[0]?.message?.content?.trim();
					if (content) {
						return { reply: content, provider: "llm" };
					}
				}
			} catch {
				// Fall back to deterministic analysis if external LLM call fails
			}
		}

		const reply = [
			`Analisando sua pergunta ("${userMessage}") com base nos seus dados atuais:`,
			`- **Saldo consolidado em contas**: R$ ${snapshot.totalAccountBalance.toFixed(2)} (${snapshot.accountsCount} conta(s))`,
			`- **Patrimônio investido**: R$ ${snapshot.totalInvested.toFixed(2)} (${snapshot.investmentsCount} ativo(s))`,
			`- **Fluxo recente (últimas 20 transações)**: Receitas R$ ${snapshot.recentIncomeTotal.toFixed(2)} | Despesas R$ ${snapshot.recentExpensesTotal.toFixed(2)}`,
			`- **Metas ativas**: ${snapshot.activeGoalsCount}`,
			`- **Organização pessoal**: ${snapshot.pendingTasksCount} tarefa(s) pendente(s) | ${snapshot.todayEventsCount} compromisso(s) hoje | ${snapshot.activeHabitsCount} hábito(s) ativo(s)`,
			"",
			"**Vantagens**: Você tem visibilidade centralizada do saldo e dos aportes antes de tomar qualquer decisão.",
			"**Desvantagens**: Sem uma chave de LLM configurada (`AI_API_KEY`), esta análise é apenas um resumo estruturado dos seus números.",
			"**Riscos**: Evite comprometer sua reserva de emergência ou assumir parcelas acima da sua sobra mensal média.",
		].join("\n");

		return { reply, provider: "local-fallback" };
	}
}
