import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "../store/auth";
import { bootstrapSession } from "../api/auth";
import { AppLock } from "../components/AppLock";
import { purpleHeader } from "../theme";

const queryClient = new QueryClient();

export default function RootLayout() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);

  useEffect(() => {
    bootstrapSession();
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  const loggedIn = !!token && !!user;
  const needsPin = loggedIn && !user?.hasPin;
  const ready = loggedIn && !!user?.hasPin;

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!loggedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={needsPin}>
          <Stack.Screen name="set-pin" />
        </Stack.Protected>
        <Stack.Protected guard={ready}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="send" />
          {/* Purple headers blend into each screen's purple Hero */}
          <Stack.Screen
            name="account"
            options={{
              ...purpleHeader,
              headerShown: true,
              title: "Account details",
            }}
          />
          <Stack.Screen
            name="passbook"
            options={{ ...purpleHeader, headerShown: true, title: "e-Passbook" }}
          />
          <Stack.Screen
            name="transaction/[txnId]"
            options={{
              ...purpleHeader,
              headerShown: true,
              title: "Transaction details",
            }}
          />
        </Stack.Protected>
      </Stack>
      {ready && <AppLock />}
    </QueryClientProvider>
  );
}
