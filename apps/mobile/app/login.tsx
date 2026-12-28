import { useRouter } from "expo-router";
import { useState } from "react";
import {
	ActivityIndicator,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	View,
} from "react-native";
import { jarvisApi } from "../src/lib/api";
import { useAuth } from "../src/lib/auth-context";

export default function LoginScreen() {
	const router = useRouter();
	const { signIn } = useAuth();
	const [isSetup, setIsSetup] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	async function handleSubmit() {
		setError(null);
		setLoading(true);
		try {
			const res = isSetup
				? await jarvisApi.setup({ name, email, password })
				: await jarvisApi.login({ email, password });
			signIn(res.accessToken, res.user);
			router.replace("/(tabs)");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Erro ao autenticar");
		} finally {
			setLoading(false);
		}
	}

	return (
		<View style={styles.container}>
			<Text style={styles.brand}>JARVIS</Text>
			<Text style={styles.subtitle}>Seu copiloto financeiro pessoal</Text>

			{isSetup && (
				<TextInput
					style={styles.input}
					placeholder="Seu nome"
					placeholderTextColor="#64748B"
					value={name}
					onChangeText={setName}
				/>
			)}
			<TextInput
				style={styles.input}
				placeholder="E-mail"
				placeholderTextColor="#64748B"
				autoCapitalize="none"
				keyboardType="email-address"
				value={email}
				onChangeText={setEmail}
			/>
			<TextInput
				style={styles.input}
				placeholder="Senha"
				placeholderTextColor="#64748B"
				secureTextEntry
				value={password}
				onChangeText={setPassword}
			/>

			{error && <Text style={styles.error}>{error}</Text>}

			<Pressable
				style={styles.button}
				onPress={handleSubmit}
				disabled={loading}
			>
				{loading ? (
					<ActivityIndicator color="#0B1020" />
				) : (
					<Text style={styles.buttonText}>
						{isSetup ? "Criar conta única" : "Entrar"}
					</Text>
				)}
			</Pressable>

			<Pressable onPress={() => setIsSetup((prev) => !prev)}>
				<Text style={styles.toggle}>
					{isSetup
						? "Já tenho conta? Entrar"
						: "Primeiro acesso? Configurar dono"}
				</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#0B1020",
		padding: 24,
		justifyContent: "center",
		gap: 12,
	},
	brand: {
		color: "#38BDF8",
		fontSize: 32,
		fontWeight: "700",
		textAlign: "center",
		letterSpacing: 4,
	},
	subtitle: {
		color: "#94A3B8",
		textAlign: "center",
		marginBottom: 16,
	},
	input: {
		backgroundColor: "#131B2E",
		color: "#F8FAFC",
		borderRadius: 12,
		padding: 14,
		borderWidth: 1,
		borderColor: "#1E293B",
	},
	button: {
		backgroundColor: "#38BDF8",
		padding: 15,
		borderRadius: 12,
		alignItems: "center",
		marginTop: 8,
	},
	buttonText: {
		color: "#0B1020",
		fontWeight: "700",
		fontSize: 16,
	},
	toggle: {
		color: "#38BDF8",
		textAlign: "center",
		marginTop: 12,
	},
	error: {
		color: "#F87171",
		textAlign: "center",
	},
});
