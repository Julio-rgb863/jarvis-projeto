import { ArrowUp, Sparkles } from "lucide-react";
import { type KeyboardEvent, useState } from "react";
import type { ConversationItem } from "../lib/jarvis-client";

const SUGGESTIONS = [
	{
		title: "Posso comprar um notebook?",
		desc: "Analisar impacto no saldo, sobra mensal e reserva",
	},
	{
		title: "Tesouro Selic x CDB 110% CDI",
		desc: "Comparar rentabilidade líquida, liquidez e riscos",
	},
	{
		title: "Como está minha reserva de emergência?",
		desc: "Ver progresso atual e prazo ideal para completar",
	},
	{
		title: "Onde investir R$ 1.000/mês?",
		desc: "Sugestões transparentes com prós, contras e riscos",
	},
];

interface ChatViewProps {
	conversation: ConversationItem;
	onSendMessage: (message: string) => void;
}

export function ChatView({ conversation, onSendMessage }: ChatViewProps) {
	const [draft, setDraft] = useState("");
	const isEmpty = conversation.messages.length === 0;

	function submit(text?: string) {
		const value = (text ?? draft).trim();
		if (!value) return;
		onSendMessage(value);
		if (!text) setDraft("");
	}

	function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			submit();
		}
	}

	return (
		<div className="chat-container">
			<div className="chat-scroll">
				<div className="chat-column">
					{isEmpty ? (
						<div className="welcome-wrap">
							<div className="welcome-icon">
								<Sparkles size={22} />
							</div>
							<h1 className="welcome-heading">
								Olá, Júlio. Como posso ajudar suas finanças hoje?
							</h1>
							<p className="welcome-sub">
								Cada recomendação mostra vantagens, desvantagens e riscos — sem
								ações automáticas.
							</p>
							<div className="suggestions-grid">
								{SUGGESTIONS.map((item) => (
									<button
										key={item.title}
										type="button"
										className="suggestion-card"
										onClick={() => submit(item.title)}
									>
										<div className="suggestion-title">{item.title}</div>
										<div className="suggestion-desc">{item.desc}</div>
									</button>
								))}
							</div>
						</div>
					) : (
						<div className="messages-list">
							{conversation.messages.map((msg) =>
								msg.role === "user" ? (
									<div key={msg.id} className="msg-user">
										{msg.content}
									</div>
								) : (
									<div key={msg.id} className="msg-assistant">
										<div className="msg-avatar">
											<Sparkles size={15} />
										</div>
										<div className="msg-body">{msg.content}</div>
									</div>
								),
							)}
						</div>
					)}
				</div>
			</div>

			<div className="composer-area">
				<div className="composer-box">
					<textarea
						className="composer-input"
						placeholder="Pergunte ao JARVIS sobre gastos, investimentos ou metas..."
						value={draft}
						onChange={(e) => setDraft(e.target.value)}
						onKeyDown={handleKeyDown}
					/>
					<div className="composer-footer">
						<span className="composer-hint">
							JARVIS Financeiro · Enter para enviar
						</span>
						<button
							type="button"
							className="send-btn"
							disabled={!draft.trim()}
							onClick={() => submit()}
						>
							<span>Enviar</span>
							<ArrowUp size={15} />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
