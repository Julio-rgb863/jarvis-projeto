import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";
import { jarvisApi, setApiDeviceId, setApiToken } from "./api";
import {
	authenticateWithBiometrics,
	clearSecureToken,
	type DeviceIdentity,
	getOrCreateDeviceIdentity,
	getSecureToken,
	saveSecureToken,
	UNAUTHORIZED_DEVICE_MESSAGE,
} from "./device-security";

interface AuthUser {
	id: string;
	name: string;
	email: string;
}

interface AuthContextValue {
	user: AuthUser | null;
	token: string | null;
	deviceIdentity: DeviceIdentity | null;
	isDeviceAuthorized: boolean;
	isBiometricUnlocked: boolean;
	lockReason: string | null;
	unlockWithBiometrics: () => Promise<boolean>;
	signIn: (token: string, user: AuthUser) => Promise<void>;
	signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(null);
	const [user, setUser] = useState<AuthUser | null>(null);
	const [deviceIdentity, setDeviceIdentity] = useState<DeviceIdentity | null>(
		null,
	);
	const [isDeviceAuthorized, setIsDeviceAuthorized] = useState(true);
	const [isBiometricUnlocked, setIsBiometricUnlocked] = useState(false);
	const [lockReason, setLockReason] = useState<string | null>(null);

	useEffect(() => {
		void (async () => {
			try {
				const { identity, cloningDetected } = await getOrCreateDeviceIdentity();
				setDeviceIdentity(identity);
				setApiDeviceId(identity.deviceIdHash);

				if (cloningDetected) {
					setIsDeviceAuthorized(false);
					setLockReason(UNAUTHORIZED_DEVICE_MESSAGE);
					return;
				}

				const storedToken = await getSecureToken();
				if (storedToken) {
					setApiToken(storedToken);
					setToken(storedToken);
					try {
						await jarvisApi.verifyDevice({
							deviceIdHash: identity.deviceIdHash,
							hardwareModel: identity.hardwareModel,
						});
					} catch {
						setIsDeviceAuthorized(false);
						setLockReason(UNAUTHORIZED_DEVICE_MESSAGE);
					}
				}
			} catch {
				// Ignore init errors in non-native preview environments
			}
		})();
	}, []);

	async function unlockWithBiometrics(): Promise<boolean> {
		const res = await authenticateWithBiometrics();
		if (res.success) {
			setIsBiometricUnlocked(true);
			return true;
		}
		return false;
	}

	async function signIn(nextToken: string, nextUser: AuthUser) {
		await saveSecureToken(nextToken);
		setApiToken(nextToken);
		setToken(nextToken);
		setUser(nextUser);
		setIsBiometricUnlocked(true);
		setIsDeviceAuthorized(true);
		setLockReason(null);
	}

	async function signOut() {
		await clearSecureToken();
		setApiToken(null);
		setToken(null);
		setUser(null);
		setIsBiometricUnlocked(false);
	}

	return (
		<AuthContext.Provider
			value={{
				user,
				token,
				deviceIdentity,
				isDeviceAuthorized,
				isBiometricUnlocked,
				lockReason,
				unlockWithBiometrics,
				signIn,
				signOut,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error("useAuth must be used inside AuthProvider");
	}
	return ctx;
}
