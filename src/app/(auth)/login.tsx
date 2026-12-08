import { useState } from "react";
import { Text } from "react-native";
import { Link } from "expo-router";
import { Field, PasswordField, Button } from "../../components/ui";
import { AuthLayout, ErrorBox, authLinks } from "../../components/AuthLayout";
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
    <AuthLayout
      icon="person"
      title="Welcome back"
      subtitle="Log in to continue"
      below={
        <>
          <Link href="/register" style={authLinks.link}>
            New User? <Text style={authLinks.strong}>Register here</Text>
          </Link>
          <Link href="/reset-pin" style={authLinks.pill}>
            Set PIN
          </Link>
        </>
      }
    >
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
      <Link href="/forgot-password" style={authLinks.forgot}>
        Forgot Password?
      </Link>

      <ErrorBox message={error} />
      <Button title="Log in" onPress={onSubmit} loading={loading} />
    </AuthLayout>
  );
}
