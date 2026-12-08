import { AdminProfileSelector } from "@/components/AdminProfileSelector"
// _layout.tsx
import { CustomToast } from "@/components/CustomToast"
import { AuthContextProvider } from "@/contexts/AuthContext"
import { useAuth } from "@/hooks/useAuth"
import { useNegotiationNotifications } from "@/hooks/useNegotiationNotifications"
import "@/styles/global.css"
import { Stack, useRootNavigationState } from "expo-router"
import { SafeAreaProvider } from "react-native-safe-area-context"
import Toast from "react-native-toast-message"

function RootLayoutNav() {
	const { user, isBootstrapping } = useAuth()
	const nav = useRootNavigationState()
	useNegotiationNotifications(user?.id)

	if (!nav?.key || isBootstrapping) return null

	const isLoggedIn = !!user?.id

	return (
		<SafeAreaProvider>
			<Stack screenOptions={{ headerShown: false }}>
				<Stack.Protected guard={!isLoggedIn}>
					<Stack.Screen name="index" />
					<Stack.Screen name="auth/register" />
					<Stack.Screen name="auth/forgot-password" />
				</Stack.Protected>

				<Stack.Protected guard={isLoggedIn}>
					<Stack.Screen name="(tabs)" />
					<Stack.Screen name="pages" />
				</Stack.Protected>
			</Stack>
			<AdminProfileSelector required />
			<Toast
				config={{
					success: (props) => <CustomToast {...props} type="success" />,
					error: (props) => <CustomToast {...props} type="error" />,
					info: (props) => <CustomToast {...props} type="info" />,
				}}
			/>
		</SafeAreaProvider>
	)
}

export default function RootLayout() {
	return (
		<AuthContextProvider>
			<RootLayoutNav />
		</AuthContextProvider>
	)
}
