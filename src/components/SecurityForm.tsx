import { useEffect, useState, type ReactNode } from "react";
import { ScrollView, Text, StyleSheet } from "react-native";
import { Field, Button } from "./ui";
import { IconCard, ErrorBox, InfoBox, authLinks } from "./AuthLayout";
import { Hero, themed } from "./themed";
import type { IconName } from "./themed";
import { requestSecurityOtp, type SecurityPurpose } from "../api/auth";
import { colors } from "../theme";

// Step 2 of every Profile > Security change: an OTP emailed to the user.
// `send(password)` checks the password on the server and emails the OTP;
// `sent` is set once it has gone out (the screen then shows <OtpStep>).
export function useSecurityOtp(purpose: SecurityPurpose) {
  const [sent, setSent] = useState<{ sentTo: string; devOtp?: string } | null>(
    null,
  );
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0); // seconds until resend

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const send = async (password: string) => {
    const r = await requestSecurityOtp(purpose, password);
    setSent({ sentTo: r.sentTo, devOtp: r.devOtp });
    setCooldown(r.resendAfter);
    setOtp("");
  };

  // Back to the form (e.g. to fix a typo)
  const cancel = () => {
    setSent(null);
    setOtp("");
  };

  return { sent, otp, setOtp, cooldown, send, cancel };
}

// The OTP entry step, shown in place of the form after "Continue"
export function OtpStep({
  sentTo,
  devOtp,
  otp,
  onChangeOtp,
  error,
  loading,
  cooldown,
  verifyTitle,
  onVerify,
  onResend,
  onBack,
}: {
  sentTo: string;
  devOtp?: string;
  otp: string;
  onChangeOtp: (v: string) => void;
  error: string;
  loading: boolean;
  cooldown: number;
  verifyTitle: string;
  onVerify: () => void;
  onResend: () => void;
  onBack: () => void;
}) {
  return (
    <>
      <InfoBox
        message={`We sent a 6-digit OTP to ${sentTo}. It is valid for 10 minutes. Check your spam folder if you don't see it.${devOtp ? `\nTest OTP: ${devOtp}` : ""}`}
      />
      <Field
        label="OTP"
        value={otp}
        onChangeText={(v) => onChangeOtp(v.replace(/\D/g, ""))}
        keyboardType="number-pad"
        maxLength={6}
        placeholder="6-digit code"
        autoFocus
      />
      <ErrorBox message={error} />
      <Button title={verifyTitle} onPress={onVerify} loading={loading} />
      {cooldown > 0 ? (
        <Text style={[authLinks.inCard, { color: colors.muted }]}>
          Resend OTP in {cooldown}s
        </Text>
      ) : (
        <Text style={authLinks.inCard} onPress={loading ? undefined : onResend}>
          Didn&apos;t get it? Resend OTP
        </Text>
      )}
      <Text style={authLinks.inCard} onPress={loading ? undefined : onBack}>
        Go back and edit
      </Text>
    </>
  );
}

// Shared layout for Profile > Security screens: purple hero, then a white
// card with a round icon badge that holds the form.
export function SecurityForm({
  icon,
  heroTitle,
  heroSub,
  title,
  subtitle,
  children,
}: {
  icon: IconName;
  heroTitle: string;
  heroSub: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Hero style={s.hero}>
        <Text style={themed.heroTitle}>{heroTitle}</Text>
        <Text style={themed.heroSub}>{heroSub}</Text>
      </Hero>
      <IconCard icon={icon} title={title} subtitle={subtitle}>
        {children}
      </IconCard>
    </ScrollView>
  );
}

// Hidden digits-only input for a PIN / MPIN
export function PinField({
  label,
  value,
  onChange,
  length,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  length: number;
}) {
  return (
    <Field
      label={label}
      value={value}
      onChangeText={(v) => onChange(v.replace(/\D/g, ""))}
      keyboardType="number-pad"
      maxLength={length}
      secureTextEntry
      placeholder={"•".repeat(length)}
    />
  );
}

// Same rule as the first-time MPIN: no 111111 or 123456-style numbers
export const isWeakPin = (pin: string) =>
  /^(\d)\1+$/.test(pin) ||
  "0123456789".includes(pin) ||
  "9876543210".includes(pin);

const s = StyleSheet.create({
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
});
