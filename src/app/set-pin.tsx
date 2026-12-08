import { useState } from "react";
import { ActivityIndicator } from "react-native";
import { PinPad } from "../components/PinPad";
import { AuthLayout, ErrorBox } from "../components/AuthLayout";
import { setPin as savePin } from "../api/auth";
import { showMessage } from "../components/Dialog";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";
import { colors } from "../theme";

export default function SetPin() {
  const setUser = useAuthStore((s) => s.setUser);
  const [step, setStep] = useState<"create" | "confirm">("create");
  const [first, setFirst] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onComplete = async (value: string) => {
    setError("");

    if (step === "create") {
      setFirst(value);
      setPin("");
      setStep("confirm");
      return;
    }

    if (value !== first) {
      setError("PINs did not match. Please start again.");
      setFirst("");
      setPin("");
      setStep("create");
      return;
    }

    setLoading(true);
    try {
      const { user } = await savePin(value);
      // Small success pop-up; home opens only after OK
      await showMessage(
        "UPI PIN set",
        "Your 4-digit UPI PIN is ready. You'll use it to approve every payment.",
        { icon: "checkmark-circle" },
      );
      setUser(user); // hasPin becomes true, so the app moves to the home tabs
    } catch (e) {
      setError(getErrorMessage(e));
      setPin("");
      setStep("create");
      setFirst("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      compact
      icon="lock-closed"
      title={step === "create" ? "Create your UPI PIN" : "Confirm your UPI PIN"}
      subtitle={
        step === "create"
          ? "Choose a 4-digit PIN. You will enter it to approve every payment."
          : "Enter the same PIN again to confirm."
      }
    >
      <ErrorBox message={error} />
      {loading ? (
        <ActivityIndicator
          style={{ marginVertical: 40 }}
          color={colors.primary}
        />
      ) : (
        <PinPad value={pin} onChange={setPin} onComplete={onComplete} />
      )}
    </AuthLayout>
  );
}
