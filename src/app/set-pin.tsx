import { useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PinPad } from "../components/PinPad";
import { setPin as savePin } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";
import { colors } from "../theme";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { Hero, Card, themed } from "../components/themed";

export default function SetPin() {
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState<"create" | "confirm">("create");
  const [first, setFirst] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onComplete = async (value: string) => {
    setError("");

    if (step === "create") {
      setFirst(value);
      setPin("");
      setStep("confirm");
      return;
    }

    if (value !== first) {
      setError("PINs did not match. Please start again.");
      setFirst("");
      setPin("");
      setStep("create");
      return;
    }

    setLoading(true);
    try {
      const { user } = await savePin(value);
      setUser(user); // hasPin becomes true, so the app moves to the home tabs
    } catch (e) {
      setError(getErrorMessage(e));
      setPin("");
      setStep("create");
      setFirst("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <View style={themed.page}>
        <Hero style={s.hero}>
          <View style={s.icon}>
            <Ionicons name="lock-closed" size={28} color={colors.primary} />
          </View>
          <Text style={s.title}>
            {step === "create" ? "Create your UPI PIN" : "Confirm your UPI PIN"}
          </Text>
          <Text style={s.sub}>
            {step === "create"
              ? "Choose a 4-digit PIN. You will enter it to approve every payment."
              : "Enter the same PIN again to confirm."}
          </Text>
        </Hero>
        <Card style={s.card}>
          {!!error && <Text style={s.error}>{error}</Text>}
          {loading ? (
            <ActivityIndicator
              style={{ marginVertical: 40 }}
              color={colors.primary}
            />
          ) : (
            <PinPad value={pin} onChange={setPin} onComplete={onComplete} />
          )}
        </Card>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  // Purple behind the status bar; the page itself is the light surface
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: { alignItems: "center", paddingTop: 32, paddingBottom: 52 },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
  },
  sub: {
    fontSize: 14,
    color: colors.primaryLight,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 12,
  },
  card: { marginHorizontal: 20, marginTop: -28, paddingVertical: 12 },
  error: { color: colors.danger, marginTop: 12, textAlign: "center" },
});
