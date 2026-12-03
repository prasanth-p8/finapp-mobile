import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { Field, Button } from "../../components/ui";
import { login } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";

export default function Login() {
  const signIn = useAuthStore((s) => s.signIn);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError("");
    if (!/^\d{10}$/.test(phone))
      return setError("Enter a 10-digit phone number");
    if (!password) return setError("Enter your password");
    setLoading(true);
    try {
      const { token, user } = await login(phone, password);
      await signIn(token, user);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.title}>FinApp</Text>
      <Text style={s.sub}>Log in to continue</Text>
      <Field
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="9999999999"
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Your password"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Log in" onPress={onSubmit} loading={loading} />
      <Link href={"/register" as any} style={s.link}>
        New here? Create an account
      </Link>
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
  title: { fontSize: 32, fontWeight: "800", color: "#4f46e5" },
  sub: { fontSize: 15, color: "#6b7280", marginBottom: 28, marginTop: 4 },
  error: { color: "#dc2626", marginBottom: 10 },
  link: {
    color: "#4f46e5",
    textAlign: "center",
    marginTop: 18,
    fontWeight: "600",
  },
});
