import { useState } from "react";
import { Text } from "react-native";
import { showMessage } from "../../components/Dialog";
import { Link, router } from "expo-router";
import { Field, PasswordField, Button } from "../../components/ui";
import { AuthLayout, ErrorBox, authLinks } from "../../components/AuthLayout";
import { resetPin } from "../../api/auth";
import { getErrorMessage } from "../../api/client";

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
      // Success pop-up; back to log in only after OK
      await showMessage("UPI PIN changed", message, {
        icon: "checkmark-circle",
      });
      router.replace("/login");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      compact
      icon="lock-closed"
      title="Set UPI PIN"
      subtitle="Verify your account with your password, then choose a new 4-digit PIN."
      below={
        <Link href="/login" style={authLinks.link}>
          Done here? <Text style={authLinks.strong}>Back to log in</Text>
        </Link>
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
      />
      <Link href="/forgot-password" style={authLinks.forgot}>
        Forgot Password?
      </Link>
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
      <ErrorBox message={error} />
      <Button title="Save PIN" onPress={onSubmit} loading={loading} />
    </AuthLayout>
  );
}
