import { useState } from "react";
import { Text, StyleSheet, Alert } from "react-native";
import { Link, router } from "expo-router";
import { Screen, Field, PasswordField, Button } from "../../components/ui";
import { BrandHeader } from "../../components/BrandHeader";
import { LoginFooter } from "../../components/LoginFooter";
import { resetPin } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { colors } from "../../theme";

// Set or reset the UPI PIN from the login screen. The logged-in first-time
// flow lives in app/set-pin.tsx; this one verifies the password instead.
export default function ResetPin() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError("");
    if (!/^\d{10}$/.test(phone))
      return setError("Enter a 10-digit phone number");
    if (!password) return setError("Enter your password");
    if (!/^\d{4}$/.test(pin)) return setError("PIN must be 4 digits");
    if (pin !== confirm) return setError("PINs do not match");
    setLoading(true);
    try {
      const { message } = await resetPin(phone, password, pin);
      Alert.alert("PIN updated", message);
      router.replace("/login");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen footer={<LoginFooter />}>
      <BrandHeader compact />
      <Text style={s.title}>Set UPI PIN</Text>
      <Text style={s.sub}>
        Verify your account with your password, then choose a new 4-digit PIN.
      </Text>
      <Field
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="9999999999"
      />
      <PasswordField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
      />
      <PasswordField
        label="New PIN"
        value={pin}
        onChangeText={setPin}
        keyboardType="number-pad"
        maxLength={4}
        placeholder="4 digits"
      />
      <PasswordField
        label="Confirm PIN"
        value={confirm}
        onChangeText={setConfirm}
        keyboardType="number-pad"
        maxLength={4}
        placeholder="Re-enter PIN"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Save PIN" onPress={onSubmit} loading={loading} />
      <Link href="/forgot-password" style={s.link}>
        Forgot Password?
      </Link>
      <Link href="/login" style={s.link}>
        Back to log in
      </Link>
    </Screen>
  );
}

const s = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  sub: {
    fontSize: 15,
    color: colors.muted,
    marginBottom: 24,
    marginTop: 4,
    textAlign: "center",
  },
  error: { color: colors.danger, marginBottom: 10 },
  link: {
    color: colors.primary,
    textAlign: "center",
    marginTop: 18,
    fontWeight: "600",
  },
});
