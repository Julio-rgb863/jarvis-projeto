import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { AuthProvider } from "../src/lib/auth-context";

export default function RootLayout() {
	const [queryClient] = useState(() => new QueryClient());

	return (
		<QueryClientProvider client={queryClient}>
			<AuthProvider>
				<StatusBar style="light" />
				<Stack
					screenOptions={{
						headerStyle: { backgroundColor: "#0B1020" },
						headerTintColor: "#F8FAFC",
						contentStyle: { backgroundColor: "#0B1020" },
					}}
				>
					<Stack.Screen name="(tabs)" options={{ headerShown: false }} />
					<Stack.Screen
						name="login"
						options={{ title: "Entrar no JARVIS", headerShown: false }}
					/>
				</Stack>
			</AuthProvider>
		</QueryClientProvider>
	);
}
