import { Redirect, Tabs } from "expo-router";
import { useAuth } from "../../src/lib/auth-context";

export default function TabsLayout() {
	const { token, isDeviceAuthorized, isBiometricUnlocked } = useAuth();

	if (!token || !isDeviceAuthorized || !isBiometricUnlocked) {
		return <Redirect href="/login" />;
	}

	return (
		<Tabs
			screenOptions={{
				headerStyle: { backgroundColor: "#070A0F" },
				headerTintColor: "#F8FAFC",
				tabBarStyle: {
					backgroundColor: "#111622",
					borderTopColor: "#1E293B",
				},
				tabBarActiveTintColor: "#38BDF8",
				tabBarInactiveTintColor: "#64748B",
			}}
		>
			<Tabs.Screen name="index" options={{ title: "Dashboard" }} />
			<Tabs.Screen name="personal" options={{ title: "Pessoal" }} />
			<Tabs.Screen name="investments" options={{ title: "Investimentos" }} />
			<Tabs.Screen name="goals" options={{ title: "Metas" }} />
			<Tabs.Screen name="ai" options={{ title: "JARVIS IA" }} />
		</Tabs>
	);
}
