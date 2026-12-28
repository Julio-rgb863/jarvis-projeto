import { useQuery } from "@tanstack/react-query";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { jarvisApi } from "../../src/lib/api";
import { useAuth } from "../../src/lib/auth-context";

export default function DashboardScreen() {
	const { user } = useAuth();
	const accountsQuery = useQuery({
		queryKey: ["accounts"],
		queryFn: jarvisApi.getAccounts,
	});
	const investmentsQuery = useQuery({
		queryKey: ["investments"],
		queryFn: jarvisApi.getInvestments,
	});

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<Text style={styles.greeting}>Olá, {user?.name ?? "Júlio"}</Text>

			<View style={styles.card}>
				<Text style={styles.cardLabel}>Saldo consolidado em contas</Text>
				<Text style={styles.cardValue}>
					R$ {accountsQuery.data?.totalBalance ?? "0.00"}
				</Text>
			</View>

			<View style={styles.card}>
				<Text style={styles.cardLabel}>Patrimônio em investimentos</Text>
				<Text style={styles.cardValue}>
					R$ {investmentsQuery.data?.summary.totalCurrentValue ?? "0.00"}
				</Text>
			</View>

			<Text style={styles.sectionTitle}>Suas contas</Text>
			{accountsQuery.data?.accounts.map((acc) => (
				<View key={acc.id} style={styles.rowCard}>
					<View>
						<Text style={styles.rowTitle}>{acc.name}</Text>
						<Text style={styles.rowSub}>{acc.institution}</Text>
					</View>
					<Text style={styles.rowValue}>R$ {acc.balance}</Text>
				</View>
			))}
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#0B1020" },
	content: { padding: 20, gap: 14 },
	greeting: { color: "#F8FAFC", fontSize: 22, fontWeight: "700" },
	card: {
		backgroundColor: "#131B2E",
		padding: 18,
		borderRadius: 16,
		borderWidth: 1,
		borderColor: "#1E293B",
		gap: 6,
	},
	cardLabel: { color: "#94A3B8", fontSize: 13 },
	cardValue: { color: "#38BDF8", fontSize: 26, fontWeight: "700" },
	sectionTitle: {
		color: "#F8FAFC",
		fontSize: 16,
		fontWeight: "600",
		marginTop: 8,
	},
	rowCard: {
		backgroundColor: "#131B2E",
		padding: 14,
		borderRadius: 12,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
	},
	rowTitle: { color: "#F8FAFC", fontWeight: "600" },
	rowSub: { color: "#94A3B8", fontSize: 12 },
	rowValue: { color: "#34D399", fontWeight: "700" },
});
