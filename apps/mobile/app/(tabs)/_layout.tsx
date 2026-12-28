import { Redirect, Tabs } from "expo-router";
import { useAuth } from "../../src/lib/auth-context";

export default function TabsLayout() {
	const { token } = useAuth();

	if (!token) {
		return <Redirect href="/login" />;
	}

	return (
		<Tabs
			screenOptions={{
				headerStyle: { backgroundColor: "#0B1020" },
				headerTintColor: "#F8FAFC",
				tabBarStyle: {
					backgroundColor: "#131B2E",
					borderTopColor: "#1E293B",
				},
				tabBarActiveTintColor: "#38BDF8",
				tabBarInactiveTintColor: "#94A3B8",
			}}
		>
			<Tabs.Screen name="index" options={{ title: "Dashboard" }} />
			<Tabs.Screen name="investments" options={{ title: "Investimentos" }} />
			<Tabs.Screen name="goals" options={{ title: "Metas" }} />
			<Tabs.Screen name="ai" options={{ title: "JARVIS IA" }} />
		</Tabs>
	);
}
