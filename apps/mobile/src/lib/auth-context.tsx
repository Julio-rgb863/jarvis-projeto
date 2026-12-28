import { createContext, type ReactNode, useContext, useState } from "react";
import { setApiToken } from "./api";

interface AuthUser {
	id: string;
	name: string;
	email: string;
}

interface AuthContextValue {
	user: AuthUser | null;
	token: string | null;
	signIn: (token: string, user: AuthUser) => void;
	signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(null);
	const [user, setUser] = useState<AuthUser | null>(null);

	function signIn(nextToken: string, nextUser: AuthUser) {
		setApiToken(nextToken);
		setToken(nextToken);
		setUser(nextUser);
	}

	function signOut() {
		setApiToken(null);
		setToken(null);
		setUser(null);
	}

	return (
		<AuthContext.Provider value={{ user, token, signIn, signOut }}>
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
