import { useState } from "react";
import { Text, StyleSheet } from "react-native";
import { Link } from "expo-router";
import { Screen, Field, PasswordField, Button } from "../../components/ui";
import { BrandHeader } from "../../components/BrandHeader";
import { LoginFooter } from "../../components/LoginFooter";
import { register } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";

export default function Register() {
  const signIn = useAuthStore((s) => s.signIn);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    setError("");
    if (name.trim().length < 2) return setError("Enter your name");
    if (!/^\d{10}$/.test(phone))
      return setError("Enter a 10-digit phone number");
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      return setError("Enter a valid email");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      const { token, user } = await register(
        name.trim(),
        phone,
        email.trim(),
        password,
      );
      await signIn(token, user);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen footer={<LoginFooter />}>
      <BrandHeader compact />
      <Text style={s.title}>Create account</Text>
      <Text style={s.sub}>You get ₹10,000 of demo money</Text>
      <Field
        label="Full name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        placeholder="Your name"
      />
      <Field
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="9999999999"
      />
      <Field
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <PasswordField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 6 characters"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Sign up" onPress={onSubmit} loading={loading} />
      <Link href="/login" style={s.link}>
        Already have an account? Log in
      </Link>
    </Screen>
  );
}

const s = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
  },
  sub: {
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 24,
    marginTop: 4,
    textAlign: "center",
  },
  error: { color: "#dc2626", marginBottom: 10 },
  link: {
    color: "#4f46e5",
    textAlign: "center",
    marginTop: 18,
    fontWeight: "600",
  },
});
