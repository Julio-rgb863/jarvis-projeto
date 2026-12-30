import type { AiChatInput, CompoundSimulationInput } from "@jarvis/types";
import type { DeviceIdentity } from "./device-security";

declare const process: { env?: Record<string, string | undefined> } | undefined;

const API_BASE_URL =
	process?.env?.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

let authToken: string | null = null;
let deviceIdHeader: string | null = null;

export function setApiToken(token: string | null) {
	authToken = token;
}

export function setApiDeviceId(deviceIdHash: string | null) {
	deviceIdHeader = deviceIdHash;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
		...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
		...(deviceIdHeader ? { "x-device-id": deviceIdHeader } : {}),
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

export interface AnalyticsSummaryResponse {
	netWorth: number;
	totalAccounts: number;
	totalInvestments: number;
	monthlyIncome: number;
	monthlyExpenses: number;
	monthlySavings: number;
	savingsRatePercent: number;
}

export interface AlertItemResponse {
	id: string;
	title: string;
	message: string;
	severity: string;
	isRead: boolean;
}

export interface PersonalOverviewResponse {
	pendingTasks: Array<{
		id: string;
		title: string;
		priority: number;
		status: string;
		project: string | null;
	}>;
	todayEvents: Array<{
		id: string;
		title: string;
		startAt: string;
		location: string | null;
	}>;
	activeHabits: Array<{
		id: string;
		name: string;
		frequency: string;
		streak: number;
	}>;
	pinnedNotes: Array<{
		id: string;
		title: string;
		category: string;
	}>;
}

export const jarvisApi = {
	login: (body: { email: string; password: string; device?: DeviceIdentity }) =>
		request<{
			accessToken: string;
			user: { id: string; name: string; email: string };
			deviceBound: boolean;
		}>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
	setup: (body: {
		name: string;
		email: string;
		password: string;
		device?: DeviceIdentity;
	}) =>
		request<{
			accessToken: string;
			user: { id: string; name: string; email: string };
			deviceBound: boolean;
		}>("/auth/setup", { method: "POST", body: JSON.stringify(body) }),
	verifyDevice: (body: { deviceIdHash: string; hardwareModel?: string }) =>
		request<{ authorized: boolean; bound: boolean }>("/auth/device/verify", {
			method: "POST",
			body: JSON.stringify(body),
		}),
	getAccounts: () => request<AccountSummaryResponse>("/accounts"),
	getGoals: () => request<GoalsResponseItem[]>("/goals"),
	getInvestments: () => request<InvestmentsListResponse>("/investments"),
	getAnalyticsSummary: () =>
		request<AnalyticsSummaryResponse>("/analytics/summary"),
	getAlerts: () => request<AlertItemResponse[]>("/analytics/alerts"),
	getPersonalOverview: () =>
		request<PersonalOverviewResponse>("/personal/overview"),
	getPersonalBriefing: () =>
		request<{
			personal: PersonalOverviewResponse;
			financial: {
				totalAccountBalance: number;
				unreadAlerts: AlertItemResponse[];
			};
		}>("/personal/briefing"),
	syncFinancialToPersonal: () =>
		request<{
			syncedInvoices: number;
			createdTasks: number;
			createdEvents: number;
		}>("/personal/sync-financial", { method: "POST" }),
	createTask: (body: { title: string; project?: string }) =>
		request("/personal/tasks", { method: "POST", body: JSON.stringify(body) }),
	checkInHabit: (habitId: string) =>
		request(`/personal/habits/${habitId}/check-in`, {
			method: "POST",
			body: JSON.stringify({}),
		}),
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
