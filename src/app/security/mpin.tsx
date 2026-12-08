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
import { changeMpin } from "../../api/auth";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";

// Profile > Security > Set / reset login MPIN. Registered phones stay
// registered and use the new MPIN from now on.
//  1. password + new MPIN -> "Continue" emails an OTP
//  2. enter the OTP -> MPIN changed -> success pop-up -> back to Profile
export default function Mpin() {
  const hasMpin = useAuthStore((s) => !!s.user?.hasMpin);
  const setUser = useAuthStore((s) => s.setUser);
  const [password, setPassword] = useState("");
  const [mpin, setMpin] = useState("");
  const [again, setAgain] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const otp = useSecurityOtp("mpin");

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
    if (mpin.length !== 6) return setError("MPIN must be 6 digits");
    if (isWeakPin(mpin))
      return setError("Choose an MPIN that is harder to guess");
    if (mpin !== again) return setError("MPINs do not match");
    run(() => otp.send(password));
  };

  const onVerify = () => {
    if (!/^\d{6}$/.test(otp.otp)) return setError("Enter the 6-digit OTP");
    run(async () => {
      const { message, user } = await changeMpin(password, mpin, otp.otp);
      setUser(user);
      await showMessage(hasMpin ? "MPIN changed" : "MPIN set", message, {
        icon: "checkmark-circle",
      });
      router.back();
    });
  };

  return (
    <SecurityForm
      icon={otp.sent ? "mail-open" : "keypad"}
      heroTitle={hasMpin ? "Reset MPIN" : "Set MPIN"}
      heroSub="Logs you in quickly on this phone"
      title={otp.sent ? "Enter the OTP" : "Choose a new 6-digit MPIN"}
      subtitle={
        otp.sent
          ? "To keep your account safe, confirm this change with the OTP we emailed you."
          : "Confirm with your login password. Your phones stay registered and use the new MPIN."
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
          verifyTitle={hasMpin ? "Verify & reset MPIN" : "Verify & set MPIN"}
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
            label="New MPIN"
            value={mpin}
            onChange={setMpin}
            length={6}
          />
          <PinField
            label="Confirm MPIN"
            value={again}
            onChange={setAgain}
            length={6}
          />
          <ErrorBox message={error} />
          <Button title="Continue" onPress={onContinue} loading={loading} />
        </>
      )}
    </SecurityForm>
  );
}
