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
import { UNAUTHORIZED_DEVICE_MESSAGE } from "../src/lib/device-security";

export default function LoginScreen() {
	const router = useRouter();
	const {
		signIn,
		deviceIdentity,
		isDeviceAuthorized,
		token,
		isBiometricUnlocked,
		unlockWithBiometrics,
	} = useAuth();
	const [isSetup, setIsSetup] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);

	if (!isDeviceAuthorized) {
		return (
			<View style={styles.container}>
				<Text style={styles.brand}>JARVIS</Text>
				<View style={styles.lockCard}>
					<Text style={styles.lockTitle}>ACESSO BLOQUEADO</Text>
					<Text style={styles.lockMessage}>{UNAUTHORIZED_DEVICE_MESSAGE}</Text>
				</View>
			</View>
		);
	}

	if (token && !isBiometricUnlocked) {
		return (
			<View style={styles.container}>
				<Text style={styles.brand}>JARVIS</Text>
				<Text style={styles.subtitle}>
					Sistema Pessoal Criptografado · Dispositivo Autorizado
				</Text>
				<Pressable
					style={styles.button}
					onPress={async () => {
						const ok = await unlockWithBiometrics();
						if (ok) {
							router.replace("/(tabs)");
						} else {
							setError("Autenticação biométrica cancelada ou inválida.");
						}
					}}
				>
					<Text style={styles.buttonText}>Desbloquear com Biometria</Text>
				</Pressable>
				{error && <Text style={styles.error}>{error}</Text>}
			</View>
		);
	}

	async function handleSubmit() {
		setError(null);
		setLoading(true);
		try {
			const res = isSetup
				? await jarvisApi.setup({
						name,
						email,
						password,
						device: deviceIdentity ?? undefined,
					})
				: await jarvisApi.login({
						email,
						password,
						device: deviceIdentity ?? undefined,
					});
			await signIn(res.accessToken, res.user);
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
			<Text style={styles.subtitle}>
				Sistema Operacional Pessoal · Acesso Exclusivo
			</Text>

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
					<ActivityIndicator color="#070A0F" />
				) : (
					<Text style={styles.buttonText}>
						{isSetup ? "Vincular este dispositivo" : "Entrar"}
					</Text>
				)}
			</Pressable>

			<Pressable onPress={() => setIsSetup((prev) => !prev)}>
				<Text style={styles.toggle}>
					{isSetup
						? "Já tenho dispositivo vinculado? Entrar"
						: "Primeiro acesso? Vincular aparelho"}
				</Text>
			</Pressable>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#070A0F",
		padding: 24,
		justifyContent: "center",
		gap: 12,
	},
	brand: {
		color: "#38BDF8",
		fontSize: 32,
		fontWeight: "700",
		textAlign: "center",
		letterSpacing: 6,
	},
	subtitle: {
		color: "#94A3B8",
		textAlign: "center",
		marginBottom: 16,
		fontSize: 13,
	},
	lockCard: {
		backgroundColor: "#111622",
		borderWidth: 1,
		borderColor: "#7F1D1D",
		borderRadius: 14,
		padding: 20,
		gap: 8,
		marginTop: 12,
	},
	lockTitle: {
		color: "#F87171",
		fontWeight: "700",
		letterSpacing: 2,
		textAlign: "center",
	},
	lockMessage: {
		color: "#F8FAFC",
		textAlign: "center",
		lineHeight: 20,
	},
	input: {
		backgroundColor: "#111622",
		color: "#F8FAFC",
		borderRadius: 12,
		padding: 14,
		borderWidth: 1,
		borderColor: "#1E293B",
	},
	button: {
		backgroundColor: "#1E3A8A",
		borderWidth: 1,
		borderColor: "#38BDF8",
		padding: 15,
		borderRadius: 12,
		alignItems: "center",
		marginTop: 8,
	},
	buttonText: {
		color: "#F8FAFC",
		fontWeight: "700",
		fontSize: 15,
	},
	toggle: {
		color: "#38BDF8",
		textAlign: "center",
		marginTop: 12,
		fontSize: 13,
	},
	error: {
		color: "#F87171",
		textAlign: "center",
	},
});
