import type { CompoundSimulationInput } from "@jarvis/types";

export interface ConversationItem {
	id: string;
	title: string;
	messages: Array<{
		id: string;
		role: "user" | "assistant";
		content: string;
	}>;
}

export interface DashboardSnapshot {
	totalAccountBalance: string;
	totalInvested: string;
	monthlyIncome: string;
	monthlyExpenses: string;
	accounts: Array<{
		id: string;
		name: string;
		institution: string;
		type: string;
		balance: string;
	}>;
	goals: Array<{
		id: string;
		name: string;
		currentAmount: number;
		targetAmount: number;
		monthlyContribution: number;
	}>;
}

export const DEMO_SNAPSHOT: DashboardSnapshot = {
	totalAccountBalance: "14.850,00",
	totalInvested: "42.300,00",
	monthlyIncome: "8.500,00",
	monthlyExpenses: "4.120,00",
	accounts: [
		{
			id: "1",
			name: "Conta Principal",
			institution: "Nubank",
			type: "CHECKING",
			balance: "8.450,00",
		},
		{
			id: "2",
			name: "Reserva Imediata",
			institution: "Itaú",
			type: "SAVINGS",
			balance: "5.200,00",
		},
		{
			id: "3",
			name: "Carteira Digital",
			institution: "Mercado Pago",
			type: "WALLET",
			balance: "1.200,00",
		},
	],
	goals: [
		{
			id: "g1",
			name: "Reserva de Emergência (6 meses)",
			currentAmount: 18500,
			targetAmount: 25000,
			monthlyContribution: 1500,
		},
		{
			id: "g2",
			name: "Viagem Internacional",
			currentAmount: 6200,
			targetAmount: 12000,
			monthlyContribution: 800,
		},
		{
			id: "g3",
			name: "Upgrade Notebook / Setup",
			currentAmount: 3800,
			targetAmount: 7500,
			monthlyContribution: 900,
		},
	],
};

export function simulateCompoundLocal(input: CompoundSimulationInput) {
	const scenarios = [
		{ label: "Conservador", multiplier: 0.8 },
		{ label: "Neutro", multiplier: 1.0 },
		{ label: "Otimista", multiplier: 1.2 },
	] as const;

	return scenarios.map(({ label, multiplier }) => {
		const annualRate = Number(
			(input.annualRatePercent * multiplier).toFixed(2),
		);
		const monthlyRate = (1 + annualRate / 100) ** (1 / 12) - 1;
		let balance = input.initialAmount;
		let totalInvested = input.initialAmount;

		for (let m = 1; m <= input.months; m++) {
			balance = balance * (1 + monthlyRate) + input.monthlyContribution;
			totalInvested += input.monthlyContribution;
		}

		const inflationFactor =
			(1 + input.inflationAnnualPercent / 100) ** (input.months / 12);

		return {
			label,
			annualRate,
			totalInvested: Number(totalInvested.toFixed(2)),
			grossFinal: Number(balance.toFixed(2)),
			realFinal: Number((balance / inflationFactor).toFixed(2)),
		};
	});
}

export function buildLocalJarvisReply(message: string): string {
	const lower = message.toLowerCase();

	if (lower.includes("notebook") || lower.includes("comprar")) {
		return [
			"Analisando seus dados atuais antes de decidir:",
			"• Saldo em contas: R$ 14.850,00 | Sobra mensal média: R$ 4.380,00",
			"• Meta 'Upgrade Notebook / Setup': R$ 3.800,00 de R$ 7.500,00 (50,6%)",
			"",
			"Vantagens: Comprar à vista com desconto após completar os R$ 3.700 restantes evita juros e mantém sua Reserva de Emergência intacta.",
			"Desvantagens: Exige aguardar ~4 meses no ritmo atual de R$ 900/mês.",
			"Riscos: Comprar parcelado agora comprometeria sua sobra mensal e reduziria a velocidade da sua reserva de emergência.",
		].join("\n");
	}

	if (lower.includes("tesouro") || lower.includes("cdb")) {
		return [
			"Comparativo rápido (Tesouro Selic x CDB 110% do CDI):",
			"• Ambos seguem a mesma tabela regressiva de IR (22,5% até 15%).",
			"",
			"Vantagens: O CDB 110% do CDI entrega retorno líquido maior no mesmo prazo; o Tesouro Selic tem risco soberano e liquidez diária garantida.",
			"Desvantagens: Alguns CDBs têm carência no resgate; o Tesouro cobra taxa de custódia B3 de 0,20% a.a. acima de R$ 10 mil.",
			"Riscos: No CDB, respeite sempre o limite de R$ 250 mil do FGC por instituição/CPF.",
		].join("\n");
	}

	return [
		`Análise do JARVIS sobre "${message}":`,
		"• Saldo consolidado: R$ 14.850,00 | Patrimônio investido: R$ 42.300,00",
		"• Fluxo mensal: Receitas R$ 8.500,00 | Despesas R$ 4.120,00",
		"",
		"Vantagens: Sua taxa de poupança atual (~51%) dá boa margem para acelerar metas e aportes em renda fixa ou variável.",
		"Desvantagens: Sua reserva de emergência ainda está em 74% da meta (R$ 18.500 de R$ 25.000).",
		"Riscos: Priorize concluir os R$ 6.500 restantes da reserva em ativos de liquidez diária antes de aumentar exposição a risco.",
	].join("\n");
}
