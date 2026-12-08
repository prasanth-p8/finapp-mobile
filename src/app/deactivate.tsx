import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PasswordField } from "../components/ui";
import { IconCard, ErrorBox } from "../components/AuthLayout";
import { Hero, themed } from "../components/themed";
import type { IconName } from "../components/themed";
import { deactivateAccount, forgetThisDevice } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { OtpStep, useSecurityOtp } from "../components/SecurityForm";
import { confirm, showMessage } from "../components/Dialog";
import { colors } from "../theme";

// Deactivate (not delete) the account. Everything stays in the database;
// the bank can re-activate it at a branch.
export default function Deactivate() {
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Step 2: OTP emailed to the registered email
  const otp = useSecurityOtp("deactivate");

  const run = async (task: () => Promise<void>) => {
    setError("");
    setLoading(true);
    try {
      await task();
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  // Step 1: checkbox + password, confirm, then email the OTP
  const onPress = () => {
    setError("");
    if (!agreed) return setError("Please confirm that you understand.");
    if (!password) return setError("Enter your password to confirm");
    confirm({
      title: "Deactivate account?",
      message:
        "You will be logged out and won't be able to log in again until you visit a branch. We'll email you an OTP to confirm.",
      confirmText: "Yes, send OTP",
      cancelText: "No",
      destructive: true,
      icon: "warning",
    }).then((ok) => {
      if (ok) run(() => otp.send(password));
    });
  };

  const onVerify = () => {
    if (!/^\d{6}$/.test(otp.otp)) return setError("Enter the 6-digit OTP");
    run(async () => {
      const { message } = await deactivateAccount(password, otp.otp);
      // Success pop-up; log out (back to the phone + password login) only
      // after OK
      await showMessage("Account deactivated", message, {
        icon: "checkmark-circle",
      });
      await forgetThisDevice();
    });
  };

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Hero style={s.hero}>
        <Text style={themed.heroTitle}>Deactivate your account</Text>
        <Text style={themed.heroSub}>Please read this before you continue</Text>
      </Hero>

      <IconCard
        badge={
          <View style={s.badge}>
            <Ionicons name="warning" size={32} color="#fff" />
          </View>
        }
        title={otp.sent ? "Enter the OTP" : "What happens next"}
        subtitle={
          otp.sent
            ? "Confirm deactivation with the OTP we emailed you."
            : "Your account is paused, not deleted."
        }
      >
        {otp.sent ? (
          <OtpStep
            sentTo={otp.sent.sentTo}
            devOtp={otp.sent.devOtp}
            otp={otp.otp}
            onChangeOtp={otp.setOtp}
            error={error}
            loading={loading}
            cooldown={otp.cooldown}
            verifyTitle="Verify & deactivate"
            onVerify={onVerify}
            onResend={() => run(() => otp.send(password))}
            onBack={() => {
              setError("");
              otp.cancel();
            }}
          />
        ) : (
          <>
            <Point
              icon="checkmark-circle"
              tint={colors.success}
              text="Your balance, transactions and details are kept safely."
            />
            <Point
              icon="close-circle"
              tint={colors.danger}
              text="You can't log in, send money or receive money."
            />
            <Point
              icon="business"
              tint={colors.primary}
              text="To activate it again, visit the nearest branch with your ID."
            />

            <Pressable
              onPress={() => setAgreed((v) => !v)}
              style={s.agree}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
            >
              <Ionicons
                name={agreed ? "checkbox" : "square-outline"}
                size={22}
                color={agreed ? colors.danger : colors.muted}
              />
              <Text style={s.agreeText}>
                I understand my account will be deactivated
              </Text>
            </Pressable>

            <PasswordField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password to confirm"
            />
            <ErrorBox message={error} />

            <Pressable
              onPress={onPress}
              disabled={loading}
              style={({ pressed }) => [s.danger, pressed && { opacity: 0.8 }]}
              accessibilityRole="button"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={s.dangerText}>Deactivate account</Text>
              )}
            </Pressable>
          </>
        )}
      </IconCard>
    </ScrollView>
  );
}

function Point({
  icon,
  tint,
  text,
}: {
  icon: IconName;
  tint: string;
  text: string;
}) {
  return (
    <View style={s.point}>
      <Ionicons name={icon} size={20} color={tint} />
      <Text style={s.pointText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.danger,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  point: { flexDirection: "row", gap: 10, marginBottom: 12 },
  pointText: { flex: 1, color: colors.text, fontSize: 14, lineHeight: 20 },
  agree: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
  },
  agreeText: { flex: 1, color: colors.danger, fontWeight: "700" },
  danger: {
    backgroundColor: colors.danger,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: "center",
  },
  dangerText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
