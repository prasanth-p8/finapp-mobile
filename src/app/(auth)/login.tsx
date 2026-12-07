import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Field, PasswordField, Button } from "../../components/ui";
import { Hero, Card, themed } from "../../components/themed";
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
    // Purple behind the status bar; the page itself is the light surface
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={themed.page}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={themed.page}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Hero style={s.hero}>
            <View style={s.logoBox}>
              <Image
                source={require("../../../assets/images/finapp-logo.png")}
                style={s.logo}
                contentFit="contain"
                accessibilityLabel="FinApp"
              />
            </View>
            <Text style={s.tagline}>Fast, safe UPI payments</Text>
          </Hero>

          <Card style={s.card}>
            <View style={s.avatar}>
              <Ionicons name="person" size={38} color="#fff" />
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

            {!!error && (
              <View style={s.errorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={s.error}>{error}</Text>
              </View>
            )}
            <Button title="Log in" onPress={onSubmit} loading={loading} />
          </Card>

          <View style={s.links}>
            <Link href="/register" style={s.link}>
              New User? <Text style={s.linkStrong}>Register here</Text>
            </Link>
            <Link href="/reset-pin" style={s.pinPill}>
              <Text style={s.pinText}>Set PIN</Text>
            </Link>
          </View>
        </ScrollView>
        <LoginFooter />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: { alignItems: "center", paddingTop: 28, paddingBottom: 72 },
  // The logo artwork has a white background, so frame it in a white tile
  logoBox: {
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  logo: { width: 170, height: 79 },
  tagline: {
    color: colors.primaryLight,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 12,
    letterSpacing: 0.3,
    marginBottom: 12,
  },
  card: {
    marginHorizontal: 20,
    marginTop: -44,
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 20,
  },
  avatar: {
    position: "absolute",
    top: -38,
    alignSelf: "center",
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: "#fff",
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
    fontWeight: "700",
    alignSelf: "flex-end",
    marginTop: -6,
    marginBottom: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  error: { flex: 1, color: colors.danger, fontSize: 13 },
  links: { alignItems: "center", gap: 14, marginTop: 20 },
  link: { color: colors.muted, fontWeight: "600" },
  linkStrong: { color: colors.primary, fontWeight: "800" },
  pinPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    overflow: "hidden",
  },
  pinText: { color: colors.primary, fontWeight: "800" },
});
