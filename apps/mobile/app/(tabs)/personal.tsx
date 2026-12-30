import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

export default function PersonalScreen() {
	const queryClient = useQueryClient();
	const [taskTitle, setTaskTitle] = useState("");

	const overviewQuery = useQuery({
		queryKey: ["personal-overview"],
		queryFn: jarvisApi.getPersonalOverview,
	});

	const briefingQuery = useQuery({
		queryKey: ["personal-briefing"],
		queryFn: jarvisApi.getPersonalBriefing,
	});

	const syncMutation = useMutation({
		mutationFn: jarvisApi.syncFinancialToPersonal,
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["personal-overview"] });
			void queryClient.invalidateQueries({ queryKey: ["personal-briefing"] });
		},
	});

	const createTaskMutation = useMutation({
		mutationFn: jarvisApi.createTask,
		onSuccess: () => {
			setTaskTitle("");
			void queryClient.invalidateQueries({ queryKey: ["personal-overview"] });
		},
	});

	const checkInMutation = useMutation({
		mutationFn: jarvisApi.checkInHabit,
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["personal-overview"] });
		},
	});

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<View style={styles.card}>
				<Text style={styles.cardTitle}>Briefing Unificado JARVIS</Text>
				<Text style={styles.cardSub}>
					Saldo em contas: R${" "}
					{briefingQuery.data?.financial.totalAccountBalance.toFixed(2) ??
						"0.00"}{" "}
					· Alertas: {briefingQuery.data?.financial.unreadAlerts.length ?? 0}
				</Text>
				<Pressable
					style={styles.checkBtn}
					onPress={() => syncMutation.mutate()}
				>
					<Text style={styles.checkBtnText}>
						{syncMutation.isPending
							? "Sincronizando..."
							: "Sincronizar Finanças → Agenda"}
					</Text>
				</Pressable>
			</View>

			<Text style={styles.sectionTitle}>Tarefas Pendentes</Text>
			<View style={styles.rowInput}>
				<TextInput
					style={styles.input}
					placeholder="Nova tarefa..."
					placeholderTextColor="#64748B"
					value={taskTitle}
					onChangeText={setTaskTitle}
				/>
				<Pressable
					style={styles.addBtn}
					onPress={() => {
						const title = taskTitle.trim();
						if (title) createTaskMutation.mutate({ title });
					}}
				>
					<Text style={styles.addBtnText}>+</Text>
				</Pressable>
			</View>

			{overviewQuery.data?.pendingTasks.map((task) => (
				<View key={task.id} style={styles.card}>
					<Text style={styles.cardTitle}>{task.title}</Text>
					{task.project && <Text style={styles.cardSub}>{task.project}</Text>}
				</View>
			))}

			<Text style={styles.sectionTitle}>Hábitos & Rotina</Text>
			{overviewQuery.data?.activeHabits.map((habit) => (
				<View key={habit.id} style={styles.habitRow}>
					<View>
						<Text style={styles.cardTitle}>{habit.name}</Text>
						<Text style={styles.cardSub}>Sequência: {habit.streak}</Text>
					</View>
					<Pressable
						style={styles.checkBtn}
						onPress={() => checkInMutation.mutate(habit.id)}
					>
						<Text style={styles.checkBtnText}>Check-in</Text>
					</Pressable>
				</View>
			))}

			<Text style={styles.sectionTitle}>Agenda de Hoje</Text>
			{overviewQuery.data?.todayEvents.map((ev) => (
				<View key={ev.id} style={styles.card}>
					<Text style={styles.cardTitle}>{ev.title}</Text>
					{ev.location && <Text style={styles.cardSub}>{ev.location}</Text>}
				</View>
			))}
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#070A0F" },
	content: { padding: 20, gap: 12 },
	sectionTitle: {
		color: "#F8FAFC",
		fontSize: 17,
		fontWeight: "700",
		marginTop: 8,
	},
	rowInput: { flexDirection: "row", gap: 8 },
	input: {
		flex: 1,
		backgroundColor: "#111622",
		color: "#F8FAFC",
		borderRadius: 10,
		padding: 12,
		borderWidth: 1,
		borderColor: "#1E293B",
	},
	addBtn: {
		backgroundColor: "#1E3A8A",
		borderWidth: 1,
		borderColor: "#38BDF8",
		borderRadius: 10,
		paddingHorizontal: 18,
		justifyContent: "center",
	},
	addBtnText: { color: "#F8FAFC", fontSize: 20, fontWeight: "700" },
	card: {
		backgroundColor: "#111622",
		borderWidth: 1,
		borderColor: "#1E293B",
		padding: 14,
		borderRadius: 12,
		gap: 4,
	},
	habitRow: {
		backgroundColor: "#111622",
		borderWidth: 1,
		borderColor: "#1E293B",
		padding: 14,
		borderRadius: 12,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	cardTitle: { color: "#F8FAFC", fontWeight: "600" },
	cardSub: { color: "#94A3B8", fontSize: 12 },
	checkBtn: {
		backgroundColor: "#1E3A8A",
		paddingHorizontal: 12,
		paddingVertical: 8,
		borderRadius: 8,
	},
	checkBtnText: { color: "#38BDF8", fontWeight: "700", fontSize: 12 },
});
