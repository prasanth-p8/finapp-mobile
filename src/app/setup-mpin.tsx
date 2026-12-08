import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PinPad } from "../components/PinPad";
import { AuthLayout, ErrorBox, authLinks } from "../components/AuthLayout";
import { setMpin as saveMpin, verifyMpin, errorCode } from "../api/auth";
import { getErrorMessage } from "../api/client";
import { useAuthStore } from "../store/auth";
import { confirm, showMessage } from "../components/Dialog";
import { storage } from "../utils/storage";
import type { User } from "../types";
import {
  BIO_OFFERED_KEY,
  canUseBiometricLogin,
  enableBiometricLogin,
} from "../utils/biometricLogin";
import { colors } from "../theme";

type Step = "verify" | "create" | "confirm";

// After a password login on a phone that isn't registered yet.
//  - Account already has an MPIN: enter it once to register this phone
//    (the MPIN is NOT reset), then straight to home.
//  - No MPIN yet (new account, or forgot it): create and confirm one.
// Either way, later launches on this phone only ask for the MPIN.
export default function SetupMpin() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const registerDevice = useAuthStore((s) => s.registerDevice);
  const signOut = useAuthStore((s) => s.signOut);
  const [step, setStep] = useState<Step>(user?.hasMpin ? "verify" : "create");
  const [first, setFirst] = useState("");
  const [mpin, setMpin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Fingerprint/face login for later app opens; only on phones that have it
  const [bioSupported, setBioSupported] = useState(false);
  const [bioWanted, setBioWanted] = useState(true);

  useEffect(() => {
    canUseBiometricLogin().then(setBioSupported);
  }, []);

  // MPIN accepted: register this phone, then turn on fingerprint if chosen
  const finish = async (deviceToken: string, next: User) => {
    await registerDevice(deviceToken, next); // moves on to UPI PIN / home
    if (!bioSupported) return;
    await storage.set(BIO_OFFERED_KEY, "1"); // don't ask again on unlock
    if (bioWanted) {
      enableBiometricLogin().catch((e) =>
        showMessage("Fingerprint login not turned on", getErrorMessage(e), {
          danger: true,
        }),
      );
    }
  };

  const restart = (message: string) => {
    setError(message);
    setFirst("");
    setMpin("");
    setStep("create");
  };

  const onVerify = async (value: string) => {
    setLoading(true);
    try {
      const { deviceToken, user } = await verifyMpin(value);
      await finish(deviceToken, user);
    } catch (e) {
      setMpin("");
      const code = errorCode(e);
      if (code === "MPIN_RESET" || code === "NO_MPIN") {
        // Server cleared the MPIN: set a new one
        if (user) setUser({ ...user, hasMpin: false });
        restart(getErrorMessage(e));
      } else {
        setError(getErrorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  const onComplete = async (value: string) => {
    setError("");
    if (step === "verify") return onVerify(value);

    if (step === "create") {
      if (
        /^(\d)\1{5}$/.test(value) ||
        "0123456789".includes(value) ||
        "9876543210".includes(value)
      ) {
        return restart("Choose an MPIN that is harder to guess.");
      }
      setFirst(value);
      setMpin("");
      setStep("confirm");
      return;
    }

    if (value !== first)
      return restart("MPINs did not match. Please start again.");

    setLoading(true);
    try {
      const { deviceToken, user } = await saveMpin(value);
      // Small success pop-up; the app moves on only after OK
      await showMessage(
        "MPIN set",
        "Your 6-digit MPIN is ready. Use it to log in on this phone from now on.",
        { icon: "checkmark-circle" },
      );
      await finish(deviceToken, user);
    } catch (e) {
      restart(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  // Forgot MPIN: you just logged in with your password, so a new one is ok
  const onForgot = async () => {
    const ok = await confirm({
      title: "Set a new MPIN?",
      message:
        "Your old MPIN will stop working on all your phones. You'll log in with the new one from now on.",
      confirmText: "Set new MPIN",
      cancelText: "Cancel",
      icon: "keypad",
    });
    if (ok) restart("");
  };

  const title =
    step === "verify"
      ? "Enter your MPIN"
      : step === "create"
        ? "Set your login MPIN"
        : "Confirm your MPIN";
  const subtitle =
    step === "verify"
      ? "Enter your 6-digit MPIN to finish logging in on this phone."
      : step === "create"
        ? "Choose a 6-digit MPIN. Next time, you'll log in on this phone with just your MPIN."
        : "Enter the same 6-digit MPIN again.";

  return (
    <AuthLayout
      compact
      icon="keypad"
      title={title}
      subtitle={subtitle}
      below={
        <>
          {step === "verify" && (
            <Pressable onPress={onForgot} hitSlop={8}>
              <Text style={authLinks.link}>
                Forgot MPIN? <Text style={authLinks.strong}>Set a new one</Text>
              </Text>
            </Pressable>
          )}
          <Pressable onPress={signOut} hitSlop={8}>
            <Text style={authLinks.link}>
              Not now? <Text style={authLinks.strong}>Log out</Text>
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
        <PinPad
          value={mpin}
          onChange={setMpin}
          onComplete={onComplete}
          length={6}
        />
      )}
      {bioSupported && !loading && (
        <View style={s.bioRow}>
          <Ionicons name="finger-print" size={22} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={s.bioTitle}>Log in with fingerprint</Text>
            <Text style={s.bioSub}>
              Next time, use your fingerprint or face instead of the MPIN
            </Text>
          </View>
          <Switch
            value={bioWanted}
            onValueChange={setBioWanted}
            trackColor={{ true: colors.primary }}
            accessibilityLabel="Log in with fingerprint next time"
          />
        </View>
      )}
    </AuthLayout>
  );
}

const s = StyleSheet.create({
  bioRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  bioTitle: { color: colors.text, fontWeight: "700", fontSize: 14 },
  bioSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
