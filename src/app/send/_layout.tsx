import { Stack } from "expo-router";

export default function SendLayout() {
  return (
    <Stack>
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
