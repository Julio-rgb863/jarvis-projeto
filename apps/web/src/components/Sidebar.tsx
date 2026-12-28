import {
	BarChart3,
	Calculator,
	MessageSquare,
	PanelLeftClose,
	PanelLeftOpen,
	Plus,
	Sparkles,
	Target,
} from "lucide-react";
import type { ConversationItem } from "../lib/jarvis-client";

export type ActiveTab = "chat" | "dashboard" | "simulator" | "goals";

interface SidebarProps {
	collapsed: boolean;
	onToggleCollapse: () => void;
	activeTab: ActiveTab;
	onSelectTab: (tab: ActiveTab) => void;
	conversations: ConversationItem[];
	activeConversationId: string;
	onSelectConversation: (id: string) => void;
	onNewConversation: () => void;
}

export function Sidebar({
	collapsed,
	onToggleCollapse,
	activeTab,
	onSelectTab,
	conversations,
	activeConversationId,
	onSelectConversation,
	onNewConversation,
}: SidebarProps) {
	return (
		<aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
			<div className="sidebar-header">
				{!collapsed && (
					<div className="brand-row">
						<div className="brand-icon">
							<Sparkles size={16} />
						</div>
						<span className="brand-name">JARVIS</span>
					</div>
				)}
				<button
					type="button"
					className="icon-btn"
					onClick={onToggleCollapse}
					title={
						collapsed ? "Expandir barra lateral" : "Recolher barra lateral"
					}
				>
					{collapsed ? (
						<PanelLeftOpen size={18} />
					) : (
						<PanelLeftClose size={18} />
					)}
				</button>
			</div>

			<button
				type="button"
				className="new-chat-btn"
				onClick={onNewConversation}
			>
				<Plus size={16} />
				{!collapsed && <span>Nova conversa</span>}
			</button>

			<div className="nav-list">
				<button
					type="button"
					className={`nav-item ${activeTab === "chat" ? "active" : ""}`}
					onClick={() => onSelectTab("chat")}
				>
					<MessageSquare size={16} />
					{!collapsed && <span className="nav-item-text">Assistente IA</span>}
				</button>
				<button
					type="button"
					className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
					onClick={() => onSelectTab("dashboard")}
				>
					<BarChart3 size={16} />
					{!collapsed && <span className="nav-item-text">Visão Geral</span>}
				</button>
				<button
					type="button"
					className={`nav-item ${activeTab === "simulator" ? "active" : ""}`}
					onClick={() => onSelectTab("simulator")}
				>
					<Calculator size={16} />
					{!collapsed && <span className="nav-item-text">Simulador</span>}
				</button>
				<button
					type="button"
					className={`nav-item ${activeTab === "goals" ? "active" : ""}`}
					onClick={() => onSelectTab("goals")}
				>
					<Target size={16} />
					{!collapsed && <span className="nav-item-text">Metas</span>}
				</button>
			</div>

			{!collapsed && (
				<div className="sidebar-history">
					<div className="sidebar-section-label">Conversas recentes</div>
					<div className="nav-list">
						{conversations.map((conv) => (
							<button
								key={conv.id}
								type="button"
								className={`nav-item ${
									activeTab === "chat" && conv.id === activeConversationId
										? "active"
										: ""
								}`}
								onClick={() => {
									onSelectConversation(conv.id);
									onSelectTab("chat");
								}}
							>
								<span className="nav-item-text">{conv.title}</span>
							</button>
						))}
					</div>
				</div>
			)}

			<div className="sidebar-footer">
				<div className="user-card">
					<div className="avatar">J</div>
					{!collapsed && (
						<div className="user-meta">
							<div className="user-name">Júlio Rolim</div>
							<div className="user-status">Copiloto pessoal</div>
						</div>
					)}
				</div>
			</div>
		</aside>
	);
}
