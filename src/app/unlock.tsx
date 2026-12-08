import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PinPad } from "../components/PinPad";
import { AuthLayout, ErrorBox, authLinks } from "../components/AuthLayout";
import { mpinLogin, forgetThisDevice, errorCode } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";
import { storage } from "../utils/storage";
import {
  biometricLogin,
  canUseBiometricLogin,
  disableBiometricLogin,
  enableBiometricLogin,
  BIO_OFFERED_KEY as OFFERED_KEY, // asked once per phone
} from "../utils/biometricLogin";
import { colors } from "../theme";
import { confirm, showMessage } from "../components/Dialog";

// Shown on every launch once this phone is registered: unlock with the
// 6-digit login MPIN, or with fingerprint/face if that is turned on.
export default function Unlock() {
  const device = useAuthStore((s) => s.device);
  const signIn = useAuthStore((s) => s.signIn);
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const prompted = useRef(false);

  const firstName = device?.name.split(" ")[0] ?? "there";
  const maskedPhone = device ? `XXXXXX${device.phone.slice(-4)}` : "";
  const bioOn = !!device?.biometric;

  // After a successful MPIN login, offer fingerprint login once
  const offerBiometric = async () => {
    if (bioOn || (await storage.get(OFFERED_KEY))) return;
    if (!(await canUseBiometricLogin())) return;
    await storage.set(OFFERED_KEY, "1");
    const ok = await confirm({
      title: "Log in with fingerprint?",
      message:
        "Next time, use your fingerprint or face instead of typing your MPIN. You can change this in Profile.",
      confirmText: "Turn on",
      cancelText: "Not now",
      icon: "finger-print",
    });
    if (!ok) return;
    enableBiometricLogin().catch((e) =>
      showMessage("Could not turn on", getErrorMessage(e), { danger: true }),
    );
  };

  const onComplete = async (value: string) => {
    if (!device) return;
    setError("");
    setLoading(true);
    try {
      const { token, user } = await mpinLogin(device.token, value);
      signIn(token, user);
      offerBiometric();
    } catch (e) {
      setMpin("");
      const code = errorCode(e);
      if (code === "DEVICE_NOT_REGISTERED" || code === "ACCOUNT_DEACTIVATED") {
        showMessage(
          code === "ACCOUNT_DEACTIVATED"
            ? "Account deactivated"
            : "Log in again",
          getErrorMessage(e),
          { danger: true },
        );
        await forgetThisDevice(); // falls back to the password login
      } else {
        setError(getErrorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  const onBiometric = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const res = await biometricLogin();
      if (res.ok) return signIn(res.token, res.user);
      if (res.reason === "unavailable") {
        setError(
          "Fingerprint login was turned off on this phone. Please use your MPIN.",
        );
      }
    } catch (e) {
      const code = errorCode(e);
      if (code === "DEVICE_NOT_REGISTERED" || code === "ACCOUNT_DEACTIVATED") {
        showMessage(
          code === "ACCOUNT_DEACTIVATED"
            ? "Account deactivated"
            : "Log in again",
          getErrorMessage(e),
          { danger: true },
        );
        await forgetThisDevice();
      } else {
        if (code === "BIOMETRIC_INVALID") await disableBiometricLogin();
        setError(getErrorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  }, [signIn]);

  // Open the fingerprint prompt straight away, like banking apps do
  useEffect(() => {
    if (bioOn && !prompted.current) {
      prompted.current = true;
      onBiometric();
    }
  }, [bioOn, onBiometric]);

  // Both go to the phone + password login; a new MPIN is set after it
  const askPasswordLogin = async (title: string, message: string) => {
    const ok = await confirm({
      title,
      message,
      confirmText: "Continue",
      cancelText: "Cancel",
    });
    if (ok) await forgetThisDevice();
  };

  return (
    <AuthLayout
      icon="person"
      title={`Hi, ${firstName}`}
      subtitle={`Enter your 6-digit MPIN to log in\n${maskedPhone}`}
      below={
        <>
          <Pressable
            onPress={() =>
              askPasswordLogin(
                "Forgot MPIN?",
                'Log in with your phone number and password, then choose "Set a new one" to create a new MPIN.',
              )
            }
            hitSlop={8}
          >
            <Text style={authLinks.pill}>Forgot MPIN?</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              askPasswordLogin(
                "Switch account",
                "This phone will be removed from this account. You can log in with any account.",
              )
            }
            hitSlop={8}
          >
            <Text style={authLinks.link}>
              Not {firstName}?{" "}
              <Text style={authLinks.strong}>Switch account</Text>
            </Text>
          </Pressable>
        </>
      }
    >
      <ErrorBox message={error} />
      {loading ? (
        <ActivityIndicator
          style={{ marginVertical: 40 }}
          color={colors.primary}
        />
      ) : (
        <>
          <PinPad
            value={mpin}
            onChange={setMpin}
            onComplete={onComplete}
            length={6}
          />
          {bioOn && (
            <Pressable
              onPress={onBiometric}
              style={({ pressed }) => [s.bioBtn, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel="Log in with fingerprint or face"
            >
              <Ionicons name="finger-print" size={22} color={colors.primary} />
              <Text style={s.bioText}>Use fingerprint / face</Text>
            </Pressable>
          )}
        </>
      )}
    </AuthLayout>
  );
}

const s = StyleSheet.create({
  bioBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  bioText: { color: colors.primary, fontWeight: "800", fontSize: 15 },
});
