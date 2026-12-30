import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";

export const UNAUTHORIZED_DEVICE_MESSAGE =
	"Este dispositivo não possui autorização para executar o JARVIS.";

const KEY_DEVICE_SECRET = "jarvis.device.secret";
const KEY_HARDWARE_SIG = "jarvis.device.hardware";
const KEY_AUTH_TOKEN = "jarvis.auth.token";

export interface DeviceIdentity {
	deviceIdHash: string;
	deviceName: string;
	platform: string;
	hardwareModel: string;
}

export async function getOrCreateDeviceIdentity(): Promise<{
	identity: DeviceIdentity;
	cloningDetected: boolean;
}> {
	const hardwareModel = Device.modelName ?? Device.deviceName ?? "unknown-hw";
	const platform = (Device.osName ?? "android").toLowerCase();
	const deviceName = Device.deviceName ?? hardwareModel;

	let secret = await SecureStore.getItemAsync(KEY_DEVICE_SECRET);
	const savedHardware = await SecureStore.getItemAsync(KEY_HARDWARE_SIG);

	if (!secret) {
		const randomBytes = await Crypto.getRandomBytesAsync(32);
		secret = Array.from(randomBytes)
			.map((b) => b.toString(16).padStart(2, "0"))
			.join("");
		await SecureStore.setItemAsync(KEY_DEVICE_SECRET, secret, {
			keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
		});
		await SecureStore.setItemAsync(KEY_HARDWARE_SIG, hardwareModel, {
			keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
		});
	}

	const cloningDetected =
		Boolean(savedHardware) && savedHardware !== hardwareModel;

	const rawFingerprint = `${secret}:${hardwareModel}:${platform}`;
	const deviceIdHash = await Crypto.digestStringAsync(
		Crypto.CryptoDigestAlgorithm.SHA256,
		rawFingerprint,
	);

	return {
		identity: {
			deviceIdHash,
			deviceName,
			platform,
			hardwareModel,
		},
		cloningDetected,
	};
}

export async function authenticateWithBiometrics(): Promise<{
	success: boolean;
	error?: string;
}> {
	const hasHardware = await LocalAuthentication.hasHardwareAsync();
	const isEnrolled = await LocalAuthentication.isEnrolledAsync();

	if (!hasHardware || !isEnrolled) {
		return { success: true };
	}

	const result = await LocalAuthentication.authenticateAsync({
		promptMessage: "Desbloquear JARVIS",
		cancelLabel: "Cancelar",
		disableDeviceFallback: false,
	});

	if (!result.success) {
		return { success: false, error: "Falha na autenticação biométrica" };
	}
	return { success: true };
}

export async function saveSecureToken(token: string): Promise<void> {
	await SecureStore.setItemAsync(KEY_AUTH_TOKEN, token, {
		keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
	});
}

export async function getSecureToken(): Promise<string | null> {
	return SecureStore.getItemAsync(KEY_AUTH_TOKEN);
}

export async function clearSecureToken(): Promise<void> {
	await SecureStore.deleteItemAsync(KEY_AUTH_TOKEN);
}
