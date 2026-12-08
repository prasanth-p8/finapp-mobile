import { useState } from "react";
import { router } from "expo-router";
import { PasswordField, Button } from "../../components/ui";
import { ErrorBox } from "../../components/AuthLayout";
import {
  SecurityForm,
  OtpStep,
  useSecurityOtp,
} from "../../components/SecurityForm";
import { showMessage } from "../../components/Dialog";
import { changePassword } from "../../api/auth";
import { getErrorMessage } from "../../api/client";

// Profile > Security > Change password
//  1. current + new password -> "Continue" emails an OTP
//  2. enter the OTP -> password changed -> success pop-up -> back to Profile
export default function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const otp = useSecurityOtp("password");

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

  const onContinue = () => {
    setError("");
    if (!current) return setError("Enter your current password");
    if (next.length < 6)
      return setError("New password must be at least 6 characters");
    if (next !== again) return setError("New passwords do not match");
    if (next === current)
      return setError("New password must be different from the old one");
    run(() => otp.send(current));
  };

  const onVerify = () => {
    if (!/^\d{6}$/.test(otp.otp)) return setError("Enter the 6-digit OTP");
    run(async () => {
      const { message } = await changePassword(current, next, otp.otp);
      await showMessage("Password changed", message, {
        icon: "checkmark-circle",
      });
      router.back();
    });
  };

  return (
    <SecurityForm
      icon={otp.sent ? "mail-open" : "key"}
      heroTitle="Change password"
      heroSub="Used when you log in on a new phone"
      title={otp.sent ? "Enter the OTP" : "Choose a new password"}
      subtitle={
        otp.sent
          ? "To keep your account safe, confirm this change with the OTP we emailed you."
          : "At least 6 characters. Don't reuse a password from another app."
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
          verifyTitle="Verify & change password"
          onVerify={onVerify}
          onResend={() => run(() => otp.send(current))}
          onBack={() => {
            setError("");
            otp.cancel();
          }}
        />
      ) : (
        <>
          <PasswordField
            label="Current password"
            value={current}
            onChangeText={setCurrent}
            placeholder="Your current password"
          />
          <PasswordField
            label="New password"
            value={next}
            onChangeText={setNext}
            placeholder="At least 6 characters"
          />
          <PasswordField
            label="Confirm new password"
            value={again}
            onChangeText={setAgain}
            placeholder="Type it again"
          />
          <ErrorBox message={error} />
          <Button title="Continue" onPress={onContinue} loading={loading} />
        </>
      )}
    </SecurityForm>
  );
}
