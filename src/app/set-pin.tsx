import { useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PinPad } from "../components/PinPad";
import { setPin as savePin } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";
import { colors } from "../theme";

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
      <View style={s.container}>
        <Text style={s.title}>
          {step === "create" ? "Create your UPI PIN" : "Confirm your UPI PIN"}
        </Text>
        <Text style={s.sub}>
          {step === "create"
            ? "Choose a 4-digit PIN. You will enter it to approve every payment."
            : "Enter the same PIN again to confirm."}
        </Text>
        {!!error && <Text style={s.error}>{error}</Text>}
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
        ) : (
          <PinPad value={pin} onChange={setPin} onComplete={onComplete} />
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  sub: {
    fontSize: 14,
    color: colors.muted,
    textAlign: "center",
    marginTop: 8,
    paddingHorizontal: 12,
  },
  error: { color: colors.danger, marginTop: 14, textAlign: "center" },
});
