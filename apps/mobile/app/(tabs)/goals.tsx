import { useQuery } from "@tanstack/react-query";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { jarvisApi } from "../../src/lib/api";

export default function GoalsScreen() {
	const goalsQuery = useQuery({
		queryKey: ["goals"],
		queryFn: jarvisApi.getGoals,
	});

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<Text style={styles.title}>Metas Financeiras</Text>
			{goalsQuery.data?.map((goal) => (
				<View key={goal.id} style={styles.card}>
					<Text style={styles.name}>{goal.name}</Text>
					<Text style={styles.progress}>
						R$ {goal.currentAmount} / R$ {goal.targetAmount} (
						{goal.progressPercent}
						%)
					</Text>
					{goal.estimatedMonthsToComplete !== null && (
						<Text style={styles.sub}>
							Prazo estimado: {goal.estimatedMonthsToComplete} mês(es)
						</Text>
					)}
				</View>
			))}
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#0B1020" },
	content: { padding: 20, gap: 12 },
	title: { color: "#F8FAFC", fontSize: 20, fontWeight: "700" },
	card: {
		backgroundColor: "#131B2E",
		padding: 16,
		borderRadius: 14,
		gap: 4,
	},
	name: { color: "#F8FAFC", fontSize: 16, fontWeight: "600" },
	progress: { color: "#38BDF8", fontWeight: "700" },
	sub: { color: "#94A3B8", fontSize: 12 },
});
