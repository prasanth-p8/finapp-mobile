import { useEffect, useState } from "react";
import { Text } from "react-native";
import { showMessage } from "../../components/Dialog";
import { Link, router } from "expo-router";
import { Field, PasswordField, Button } from "../../components/ui";
import {
  AuthLayout,
  ErrorBox,
  InfoBox,
  authLinks,
} from "../../components/AuthLayout";
import { forgotPassword, resetPassword } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { colors } from "../../theme";

export default function ForgotPassword() {
  const [step, setStep] = useState<"phone" | "reset">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0); // seconds until resend is allowed

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const sendOtp = async () => {
    setError("");
    if (!/^\d{10}$/.test(phone))
      return setError("Enter a 10-digit phone number");
    setLoading(true);
    try {
      // Unregistered numbers throw (404), so we stay on the phone step
      const { resendAfter, devOtp } = await forgotPassword(phone);
      setInfo(devOtp ? `Test OTP: ${devOtp}` : "");
      setCooldown(resendAfter);
      setOtp("");
      setStep("reset");
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const onReset = async () => {
    setError("");
    if (!/^\d{6}$/.test(otp)) return setError("Enter the 6-digit OTP");
    if (password.length < 6)
      return setError("Password must be at least 6 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setLoading(true);
    try {
      const { message } = await resetPassword(phone, otp, password);
      // Success pop-up; back to log in only after OK
      await showMessage("Password changed", message, {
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
      icon={step === "phone" ? "key" : "mail-open"}
      title="Forgot password"
      subtitle={
        step === "phone"
          ? "Enter your registered phone number and we'll email you an OTP."
          : "Enter the OTP sent to your registered email and choose a new password. Check your spam folder if you don't see it."
      }
      below={
        <Link href="/login" style={authLinks.link}>
          Remembered it? <Text style={authLinks.strong}>Back to log in</Text>
        </Link>
      }
    >
      {step === "phone" ? (
        <>
          <Field
            label="Phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="number-pad"
            maxLength={10}
            placeholder="9999999999"
          />
          <ErrorBox message={error} />
          <Button title="Send OTP" onPress={sendOtp} loading={loading} />
        </>
      ) : (
        <>
          <InfoBox message={info} />
          <Field
            label="OTP"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="6-digit code"
          />
          <PasswordField
            label="New password"
            value={password}
            onChangeText={setPassword}
            placeholder="At least 6 characters"
          />
          <PasswordField
            label="Confirm new password"
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Re-enter password"
          />
          <ErrorBox message={error} />
          <Button title="Reset password" onPress={onReset} loading={loading} />
          {cooldown > 0 ? (
            <Text style={[authLinks.inCard, { color: colors.muted }]}>
              Resend OTP in {cooldown}s
            </Text>
          ) : (
            <Text
              style={authLinks.inCard}
              onPress={loading ? undefined : sendOtp}
            >
              Didn&apos;t get it? Resend OTP
            </Text>
          )}
          <Text
            style={authLinks.inCard}
            onPress={() => {
              setStep("phone");
              setOtp("");
              setError("");
              setInfo("");
            }}
          >
            Change phone number
          </Text>
        </>
      )}
    </AuthLayout>
  );
}
