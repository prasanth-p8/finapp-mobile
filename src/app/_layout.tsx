import { useEffect } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
import * as ScreenCapture from "expo-screen-capture";
import { Stack } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "../store/auth";
import { bootstrapSession } from "../api/auth";
import { AppLock } from "../components/AppLock";
import { DialogHost } from "../components/Dialog";
import { purpleHeader } from "../theme";

const queryClient = new QueryClient();

export default function RootLayout() {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const device = useAuthStore((s) => s.device);

  useEffect(() => {
    bootstrapSession();
  }, []);

  // Like bank apps: block screenshots and screen recording on every screen
  // (Android shows a black image and a blank recent-apps preview). On iOS
  // also blur the app in the app switcher. Not available on web.
  useEffect(() => {
    if (Platform.OS === "web") return;
    ScreenCapture.preventScreenCaptureAsync("finapp").catch(() => {});
    if (Platform.OS === "ios") {
      ScreenCapture.enableAppSwitcherProtectionAsync(0.8).catch(() => {});
    }
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  // Real banking-app flow:
  //  - registered phone, no session  -> MPIN unlock
  //  - new phone, no session         -> phone + password login / sign-up
  //  - session, phone not registered -> set login MPIN (registers the phone)
  //  - then the 4-digit UPI PIN if not set, then the app
  const loggedIn = !!token && !!user;
  const registered = !!device;
  const needsMpin = loggedIn && !registered;
  const needsPin = loggedIn && registered && !user?.hasPin;
  const ready = loggedIn && registered && !!user?.hasPin;

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!loggedIn && registered}>
          <Stack.Screen name="unlock" />
        </Stack.Protected>
        <Stack.Protected guard={!loggedIn && !registered}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={needsMpin}>
          <Stack.Screen name="setup-mpin" />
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
            name="about"
            options={{ ...purpleHeader, headerShown: true, title: "About" }}
          />
          <Stack.Screen
            name="deactivate"
            options={{
              ...purpleHeader,
              headerShown: true,
              title: "Deactivate account",
            }}
          />
          {/* Profile > Security */}
          <Stack.Screen
            name="security/password"
            options={{
              ...purpleHeader,
              headerShown: true,
              title: "Change password",
            }}
          />
          <Stack.Screen
            name="security/upi-pin"
            options={{ ...purpleHeader, headerShown: true, title: "UPI PIN" }}
          />
          <Stack.Screen
            name="security/mpin"
            options={{ ...purpleHeader, headerShown: true, title: "MPIN" }}
          />
          <Stack.Screen
            name="passbook"
            options={{
              ...purpleHeader,
              headerShown: true,
              title: "e-Passbook",
            }}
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
      <DialogHost />
    </QueryClientProvider>
  );
}
