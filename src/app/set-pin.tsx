import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Field, Button } from "../components/ui";
import { setPin } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";

export default function SetPin() {
  const setUser = useAuthStore((s) => s.setUser);
  const [pin, setPinValue] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError("");
    if (!/^\d{4}$/.test(pin)) return setError("PIN must be 4 digits");
    if (pin !== confirm) return setError("PINs do not match");
    setLoading(true);
    try {
      const { user } = await setPin(pin);
      setUser(user); // hasPin becomes true, so the app moves to the home tabs
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>Set your UPI PIN</Text>
      <Text style={s.sub}>
        You will enter this PIN to approve every payment
      </Text>
      <Field
        label="New PIN"
        value={pin}
        onChangeText={setPinValue}
        keyboardType="number-pad"
        maxLength={4}
        secureTextEntry
        placeholder="4 digits"
      />
      <Field
        label="Confirm PIN"
        value={confirm}
        onChangeText={setConfirm}
        keyboardType="number-pad"
        maxLength={4}
        secureTextEntry
        placeholder="Repeat PIN"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Save PIN" onPress={onSubmit} loading={loading} />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#111827" },
  sub: { fontSize: 15, color: "#6b7280", marginBottom: 28, marginTop: 4 },
  error: { color: "#dc2626", marginBottom: 10 },
});
