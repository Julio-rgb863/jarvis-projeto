import { useState } from "react";
import { ChatView } from "./components/ChatView";
import { DashboardView } from "./components/DashboardView";
import { GoalsView } from "./components/GoalsView";
import { type ActiveTab, Sidebar } from "./components/Sidebar";
import { SimulatorView } from "./components/SimulatorView";
import {
	buildLocalJarvisReply,
	type ConversationItem,
} from "./lib/jarvis-client";

const INITIAL_CONVERSATIONS: ConversationItem[] = [
	{
		id: "conv-1",
		title: "Análise de reserva de emergência",
		messages: [
			{
				id: "m1",
				role: "user",
				content: "Como está minha reserva de emergência?",
			},
			{
				id: "m2",
				role: "assistant",
				content: buildLocalJarvisReply(
					"Como está minha reserva de emergência?",
				),
			},
		],
	},
];

export function App() {
	const [collapsed, setCollapsed] = useState(false);
	const [activeTab, setActiveTab] = useState<ActiveTab>("chat");
	const [conversations, setConversations] = useState<ConversationItem[]>(
		INITIAL_CONVERSATIONS,
	);
	const [activeConversationId, setActiveConversationId] =
		useState<string>("conv-1");

	const activeConversation =
		conversations.find((c) => c.id === activeConversationId) ??
		conversations[0] ??
		(INITIAL_CONVERSATIONS[0] as ConversationItem);

	function handleNewConversation() {
		const id = `conv-${Date.now()}`;
		const fresh: ConversationItem = {
			id,
			title: "Nova conversa",
			messages: [],
		};
		setConversations((prev) => [fresh, ...prev]);
		setActiveConversationId(id);
		setActiveTab("chat");
	}

	function handleSendMessage(text: string) {
		const userMsg = {
			id: `u-${Date.now()}`,
			role: "user" as const,
			content: text,
		};
		const aiMsg = {
			id: `a-${Date.now() + 1}`,
			role: "assistant" as const,
			content: buildLocalJarvisReply(text),
		};

		setConversations((prev) =>
			prev.map((conv) => {
				if (conv.id !== activeConversation.id) return conv;
				return {
					...conv,
					title: conv.messages.length === 0 ? text.slice(0, 42) : conv.title,
					messages: [...conv.messages, userMsg, aiMsg],
				};
			}),
		);
	}

	return (
		<div className="app-shell">
			<Sidebar
				collapsed={collapsed}
				onToggleCollapse={() => setCollapsed((prev) => !prev)}
				activeTab={activeTab}
				onSelectTab={setActiveTab}
				conversations={conversations}
				activeConversationId={activeConversation.id}
				onSelectConversation={setActiveConversationId}
				onNewConversation={handleNewConversation}
			/>

			<main className="main-area">
				<header className="topbar">
					<div className="topbar-title">
						<span>JARVIS</span>
						<span className="pill">Copiloto Financeiro</span>
					</div>
					<span style={{ fontSize: 12, color: "var(--text-muted)" }}>
						Transparente · Sem ações automáticas
					</span>
				</header>

				{activeTab === "chat" && (
					<ChatView
						conversation={activeConversation}
						onSendMessage={handleSendMessage}
					/>
				)}
				{activeTab === "dashboard" && <DashboardView />}
				{activeTab === "simulator" && <SimulatorView />}
				{activeTab === "goals" && <GoalsView />}
			</main>
		</div>
	);
}
