import { useState } from "react";
import { router } from "expo-router";
import { PasswordField, Button } from "../../components/ui";
import { ErrorBox } from "../../components/AuthLayout";
import {
  SecurityForm,
  PinField,
  OtpStep,
  isWeakPin,
  useSecurityOtp,
} from "../../components/SecurityForm";
import { showMessage } from "../../components/Dialog";
import { changePin } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";

// Profile > Security > Set / reset UPI PIN. Also unlocks a PIN that was
// locked after too many wrong tries.
//  1. password + new PIN -> "Continue" emails an OTP
//  2. enter the OTP -> PIN changed -> success pop-up -> back to Profile
export default function UpiPin() {
  const hasPin = useAuthStore((s) => !!s.user?.hasPin);
  const setUser = useAuthStore((s) => s.setUser);
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const otp = useSecurityOtp("pin");
  const action = hasPin ? "Reset UPI PIN" : "Set UPI PIN";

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
    if (!password) return setError("Enter your password");
    if (pin.length !== 4) return setError("UPI PIN must be 4 digits");
    if (isWeakPin(pin)) return setError("Choose a PIN that is harder to guess");
    if (pin !== again) return setError("PINs do not match");
    run(() => otp.send(password));
  };

  const onVerify = () => {
    if (!/^\d{6}$/.test(otp.otp)) return setError("Enter the 6-digit OTP");
    run(async () => {
      const { message, user } = await changePin(password, pin, otp.otp);
      setUser(user);
      await showMessage(hasPin ? "UPI PIN changed" : "UPI PIN set", message, {
        icon: "checkmark-circle",
      });
      router.back();
    });
  };

  return (
    <SecurityForm
      icon={otp.sent ? "mail-open" : "lock-closed"}
      heroTitle={action}
      heroSub="Approves every payment you make"
      title={otp.sent ? "Enter the OTP" : "Choose a new 4-digit UPI PIN"}
      subtitle={
        otp.sent
          ? "To keep your account safe, confirm this change with the OTP we emailed you."
          : "Confirm with your login password. Never share your PIN with anyone."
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
          verifyTitle={
            hasPin ? "Verify & reset UPI PIN" : "Verify & set UPI PIN"
          }
          onVerify={onVerify}
          onResend={() => run(() => otp.send(password))}
          onBack={() => {
            setError("");
            otp.cancel();
          }}
        />
      ) : (
        <>
          <PasswordField
            label="Login password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
          />
          <PinField
            label="New UPI PIN"
            value={pin}
            onChange={setPin}
            length={4}
          />
          <PinField
            label="Confirm UPI PIN"
            value={again}
            onChange={setAgain}
            length={4}
          />
          <ErrorBox message={error} />
          <Button title="Continue" onPress={onContinue} loading={loading} />
        </>
      )}
    </SecurityForm>
  );
}
