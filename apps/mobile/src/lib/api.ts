import type { AiChatInput, CompoundSimulationInput } from "@jarvis/types";

declare const process: { env?: Record<string, string | undefined> } | undefined;

const API_BASE_URL =
	process?.env?.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

let authToken: string | null = null;

export function setApiToken(token: string | null) {
	authToken = token;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
	};

	const response = await fetch(`${API_BASE_URL}${path}`, {
		...init,
		headers: {
			...headers,
			...(init?.headers as Record<string, string> | undefined),
		},
	});

	if (!response.ok) {
		const errorText = await response.text();
		throw new Error(
			errorText || `Request failed with status ${response.status}`,
		);
	}

	return (await response.json()) as T;
}

export interface AccountSummaryResponse {
	accounts: Array<{
		id: string;
		name: string;
		institution: string;
		type: string;
		balance: string;
	}>;
	totalBalance: string;
}

export interface GoalsResponseItem {
	id: string;
	name: string;
	type: string;
	targetAmount: string;
	currentAmount: string;
	progressPercent: number;
	estimatedMonthsToComplete: number | null;
	status: string;
}

export interface InvestmentsListResponse {
	items: Array<{
		id: string;
		name: string;
		ticker: string | null;
		type: string;
		institution: string;
		totalInvested: string;
		currentValue: string | null;
	}>;
	summary: {
		totalInvested: string;
		totalCurrentValue: string;
		profitLoss: string;
		profitLossPercent: number;
	};
}

export interface CompoundSimulationResponse {
	months: number;
	scenarios: Array<{
		label: "conservative" | "neutral" | "optimistic";
		annualRatePercent: number;
		totalInvested: number;
		grossFinalAmount: number;
		realFinalAmount: number;
	}>;
}

export const jarvisApi = {
	login: (body: { email: string; password: string }) =>
		request<{
			accessToken: string;
			user: { id: string; name: string; email: string };
		}>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
	setup: (body: { name: string; email: string; password: string }) =>
		request<{
			accessToken: string;
			user: { id: string; name: string; email: string };
		}>("/auth/setup", { method: "POST", body: JSON.stringify(body) }),
	getAccounts: () => request<AccountSummaryResponse>("/accounts"),
	getGoals: () => request<GoalsResponseItem[]>("/goals"),
	getInvestments: () => request<InvestmentsListResponse>("/investments"),
	simulateCompound: (body: CompoundSimulationInput) =>
		request<CompoundSimulationResponse>("/investments/simulator/compound", {
			method: "POST",
			body: JSON.stringify(body),
		}),
	chatWithJarvis: (body: AiChatInput) =>
		request<{
			conversationId: string;
			message: { id: string; content: string };
			provider: string;
		}>("/ai/chat", {
			method: "POST",
			body: JSON.stringify(body),
		}),
};
