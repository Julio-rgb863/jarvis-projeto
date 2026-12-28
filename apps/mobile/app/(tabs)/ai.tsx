import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
	Pressable,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";
import { jarvisApi } from "../../src/lib/api";

interface ChatMessage {
	id: string;
	role: "user" | "assistant";
	content: string;
}

export default function AiChatScreen() {
	const [conversationId, setConversationId] = useState<string | undefined>();
	const [input, setInput] = useState("");
	const [messages, setMessages] = useState<ChatMessage[]>([]);

	const chatMutation = useMutation({
		mutationFn: jarvisApi.chatWithJarvis,
		onSuccess: (data) => {
			setConversationId(data.conversationId);
			setMessages((prev) => [
				...prev,
				{
					id: data.message.id,
					role: "assistant",
					content: data.message.content,
				},
			]);
		},
	});

	function handleSend() {
		const trimmed = input.trim();
		if (!trimmed) return;
		setMessages((prev) => [
			...prev,
			{ id: String(Date.now()), role: "user", content: trimmed },
		]);
		setInput("");
		chatMutation.mutate({ conversationId, message: trimmed });
	}

	return (
		<View style={styles.container}>
			<ScrollView
				style={styles.messages}
				contentContainerStyle={styles.messagesContent}
			>
				{messages.map((msg) => (
					<View
						key={msg.id}
						style={[
							styles.bubble,
							msg.role === "user" ? styles.userBubble : styles.aiBubble,
						]}
					>
						<Text style={styles.bubbleText}>{msg.content}</Text>
					</View>
				))}
			</ScrollView>

			<View style={styles.composer}>
				<TextInput
					style={styles.input}
					placeholder="Pergunte ao JARVIS..."
					placeholderTextColor="#64748B"
					value={input}
					onChangeText={setInput}
				/>
				<Pressable style={styles.sendButton} onPress={handleSend}>
					<Text style={styles.sendText}>Enviar</Text>
				</Pressable>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#0B1020" },
	messages: { flex: 1 },
	messagesContent: { padding: 16, gap: 10 },
	bubble: { padding: 12, borderRadius: 12, maxWidth: "88%" },
	userBubble: { alignSelf: "flex-end", backgroundColor: "#0284C7" },
	aiBubble: { alignSelf: "flex-start", backgroundColor: "#131B2E" },
	bubbleText: { color: "#F8FAFC", lineHeight: 20 },
	composer: {
		flexDirection: "row",
		padding: 12,
		gap: 8,
		borderTopWidth: 1,
		borderTopColor: "#1E293B",
		backgroundColor: "#131B2E",
	},
	input: {
		flex: 1,
		color: "#F8FAFC",
		backgroundColor: "#0B1020",
		borderRadius: 10,
		paddingHorizontal: 12,
		paddingVertical: 10,
	},
	sendButton: {
		backgroundColor: "#38BDF8",
		borderRadius: 10,
		paddingHorizontal: 16,
		justifyContent: "center",
	},
	sendText: { color: "#0B1020", fontWeight: "700" },
});
