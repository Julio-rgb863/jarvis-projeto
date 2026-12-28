import { useMutation, useQuery } from "@tanstack/react-query";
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

export default function InvestmentsScreen() {
	const investmentsQuery = useQuery({
		queryKey: ["investments"],
		queryFn: jarvisApi.getInvestments,
	});

	const [initialAmount, setInitialAmount] = useState("1000");
	const [monthlyContribution, setMonthlyContribution] = useState("500");
	const [months, setMonths] = useState("24");
	const [annualRatePercent, setAnnualRatePercent] = useState("12");

	const simMutation = useMutation({
		mutationFn: jarvisApi.simulateCompound,
	});

	function handleSimulate() {
		simMutation.mutate({
			initialAmount: Number(initialAmount) || 0,
			monthlyContribution: Number(monthlyContribution) || 0,
			months: Number(months) || 12,
			annualRatePercent: Number(annualRatePercent) || 10,
			inflationAnnualPercent: 4.5,
		});
	}

	return (
		<ScrollView style={styles.container} contentContainerStyle={styles.content}>
			<Text style={styles.title}>Carteira</Text>
			<View style={styles.card}>
				<Text style={styles.label}>Total investido</Text>
				<Text style={styles.value}>
					R$ {investmentsQuery.data?.summary.totalInvested ?? "0.00"}
				</Text>
			</View>

			<Text style={styles.title}>Simulador de Juros Compostos</Text>
			<View style={styles.form}>
				<TextInput
					style={styles.input}
					placeholder="Valor inicial (R$)"
					placeholderTextColor="#64748B"
					keyboardType="numeric"
					value={initialAmount}
					onChangeText={setInitialAmount}
				/>
				<TextInput
					style={styles.input}
					placeholder="Aporte mensal (R$)"
					placeholderTextColor="#64748B"
					keyboardType="numeric"
					value={monthlyContribution}
					onChangeText={setMonthlyContribution}
				/>
				<TextInput
					style={styles.input}
					placeholder="Meses"
					placeholderTextColor="#64748B"
					keyboardType="numeric"
					value={months}
					onChangeText={setMonths}
				/>
				<TextInput
					style={styles.input}
					placeholder="Taxa anual (%)"
					placeholderTextColor="#64748B"
					keyboardType="numeric"
					value={annualRatePercent}
					onChangeText={setAnnualRatePercent}
				/>
				<Pressable style={styles.button} onPress={handleSimulate}>
					<Text style={styles.buttonText}>Simular cenários</Text>
				</Pressable>
			</View>

			{simMutation.data?.scenarios.map((scenario) => (
				<View key={scenario.label} style={styles.card}>
					<Text style={styles.label}>
						{scenario.label.toUpperCase()} ({scenario.annualRatePercent}% a.a.)
					</Text>
					<Text style={styles.value}>
						R$ {scenario.grossFinalAmount.toFixed(2)}
					</Text>
					<Text style={styles.sub}>
						Real (descontando inflação): R${" "}
						{scenario.realFinalAmount.toFixed(2)}
					</Text>
				</View>
			))}
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: "#0B1020" },
	content: { padding: 20, gap: 12 },
	title: { color: "#F8FAFC", fontSize: 18, fontWeight: "700", marginTop: 8 },
	card: {
		backgroundColor: "#131B2E",
		padding: 16,
		borderRadius: 14,
		gap: 4,
	},
	label: { color: "#94A3B8", fontSize: 12 },
	value: { color: "#38BDF8", fontSize: 20, fontWeight: "700" },
	sub: { color: "#CBD5E1", fontSize: 12 },
	form: { gap: 10 },
	input: {
		backgroundColor: "#131B2E",
		color: "#F8FAFC",
		padding: 12,
		borderRadius: 10,
		borderWidth: 1,
		borderColor: "#1E293B",
	},
	button: {
		backgroundColor: "#38BDF8",
		padding: 14,
		borderRadius: 10,
		alignItems: "center",
	},
	buttonText: { color: "#0B1020", fontWeight: "700" },
});
