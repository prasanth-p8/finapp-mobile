import { Stack } from "expo-router";
import { purpleHeader } from "../../theme";

export default function SendLayout() {
  return (
    <Stack screenOptions={purpleHeader}>
      <Stack.Screen name="index" options={{ title: "Send money" }} />
      <Stack.Screen name="amount" options={{ title: "Enter amount" }} />
      <Stack.Screen name="confirm" options={{ title: "Confirm payment" }} />
      <Stack.Screen
        name="result"
        options={{ headerShown: false, gestureEnabled: false }}
      />
    </Stack>
  );
}
