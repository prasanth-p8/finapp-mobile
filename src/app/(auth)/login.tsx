import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen, Field, PasswordField, Button } from "../../components/ui";
import { BrandHeader } from "../../components/BrandHeader";
import { LoginFooter } from "../../components/LoginFooter";
import { login } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";
import { colors } from "../../theme";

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
    <Screen footer={<LoginFooter />}>
      <BrandHeader />

      <View style={s.card}>
        <View style={s.avatar}>
          <Ionicons name="person" size={40} color={colors.primary} />
        </View>
        <Text style={s.title}>Welcome back</Text>
        <Text style={s.sub}>Log in to continue</Text>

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
          onSubmitEditing={onSubmit}
        />
        <Link href="/forgot-password" style={s.forgot}>
          Forgot Password?
        </Link>

        {!!error && <Text style={s.error}>{error}</Text>}
        <Button title="Log in" onPress={onSubmit} loading={loading} />
      </View>

      <Link href="/register" style={s.link}>
        New User? <Text style={s.linkStrong}>Register here</Text>
      </Link>
      <Link href="/reset-pin" style={[s.link, s.linkStrong]}>
        Set PIN
      </Link>
    </Screen>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.bg,
    borderRadius: 20,
    padding: 20,
    paddingTop: 52,
    marginTop: 36,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  avatar: {
    position: "absolute",
    top: -40,
    alignSelf: "center",
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primarySoft,
    borderWidth: 4,
    borderColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  sub: {
    fontSize: 14,
    color: colors.muted,
    marginBottom: 20,
    marginTop: 4,
    textAlign: "center",
  },
  forgot: {
    color: colors.primary,
    fontWeight: "600",
    alignSelf: "flex-end",
    marginTop: -6,
    marginBottom: 12,
  },
  error: { color: colors.danger, marginBottom: 10 },
  link: {
    color: colors.muted,
    textAlign: "center",
    marginTop: 18,
    fontWeight: "600",
  },
  linkStrong: { color: colors.primary },
});
