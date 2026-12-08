import { useState } from "react";
import {
  View,
  Text,
  Switch,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/auth";
import { useLockStore } from "../../store/lock";
import { useAccount } from "../../hooks/useAccount";
import { usePinLock } from "../../hooks/usePinLock";
import { authenticate, biometricsAvailable } from "../../utils/biometrics";
import {
  canUseBiometricLogin,
  disableBiometricLogin,
  enableBiometricLogin,
} from "../../utils/biometricLogin";
import { getErrorMessage } from "../../api/client";
import { confirm, showMessage } from "../../components/Dialog";
import { Avatar } from "../../components/Avatar";
import { Hero, Section, InfoRow, themed } from "../../components/themed";
import { colors } from "../../theme";

export default function Profile() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const enabled = useLockStore((s) => s.enabled);
  const enable = useLockStore((s) => s.enable);
  const disable = useLockStore((s) => s.disable);
  const account = useAccount(); // for the profile photo
  const { locked: pinLocked, minsLeft } = usePinLock();
  const bioLogin = useAuthStore((s) => !!s.device?.biometric);
  const [bioBusy, setBioBusy] = useState(false);

  // Fingerprint/face login on the MPIN screen
  const onToggleBioLogin = async (value: boolean) => {
    setBioBusy(true);
    try {
      if (!value) return await disableBiometricLogin();
      if (!(await canUseBiometricLogin())) {
        return showMessage(
          "Not available",
          "Set up a fingerprint or face unlock in your phone settings first.",
        );
      }
      await enableBiometricLogin();
    } catch (e) {
      showMessage("Could not turn on", getErrorMessage(e), { danger: true });
    } finally {
      setBioBusy(false);
    }
  };

  const onToggle = async (value: boolean) => {
    if (!value) return disable();

    if (!(await biometricsAvailable())) {
      return showMessage(
        "Not available",
        "Set up a fingerprint, face unlock or screen lock in your phone settings first.",
      );
    }
    // Confirm it works before turning it on
    if (await authenticate("Confirm to turn on app lock")) await enable();
  };

  // Logging out keeps this phone registered, so the MPIN screen shows next
  const onLogout = async () => {
    const ok = await confirm({
      title: "Log out?",
      message: "Are you sure you want to log out of FinApp?",
      confirmText: "Yes, log out",
      cancelText: "No",
      destructive: true,
      icon: "log-out-outline",
    });
    if (ok) signOut();
  };

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <Hero style={s.hero}>
        <Pressable
          onPress={() => router.push("/account")}
          accessibilityRole="button"
          accessibilityLabel="Open account details to change photo"
        >
          {/* Your photo (or initial) in a white ring; the camera badge
              hints that tapping it lets you change the photo */}
          <View style={s.photoRing}>
            <Avatar name={user?.name} photo={account.data?.avatar} size={96} />
          </View>
          <View style={s.cameraBadge}>
            <Ionicons name="camera" size={16} color={colors.primary} />
          </View>
        </Pressable>
        <Text style={s.name}>{user?.name}</Text>
        <Text style={s.upi}>{user?.upiId}</Text>
      </Hero>

      <Section title="Personal details">
        <InfoRow
          icon="call-outline"
          label="Mobile"
          value={user?.phone ?? ""}
          last={!user?.email}
        />
        {!!user?.email && (
          <InfoRow icon="mail-outline" label="Email" value={user.email} last />
        )}
      </Section>

      <Section title="Banking">
        <InfoRow
          icon="document-text-outline"
          label="Account details"
          onPress={() => router.push("/account")}
        />
        <InfoRow
          icon="book-outline"
          label="e-Passbook"
          onPress={() => router.push("/passbook")}
        />
        <InfoRow
          icon="card-outline"
          label="Debit card"
          onPress={() => router.push("/card")}
          last
        />
      </Section>

      <Section title="Security">
        <InfoRow
          icon="key-outline"
          label="Change password"
          onPress={() => router.push("/security/password")}
        />
        <InfoRow
          icon="lock-closed-outline"
          label={user?.hasPin ? "Reset UPI PIN" : "Set UPI PIN"}
          tint={pinLocked ? colors.danger : undefined}
          value={
            pinLocked ? (
              <Text style={s.lockedText}>
                Locked after 3 wrong PINs. Try again in {minsLeft} min, or reset
                it now.
              </Text>
            ) : undefined
          }
          right={
            pinLocked ? (
              <View style={s.lockedRight}>
                <View style={s.lockedPill}>
                  <Ionicons name="lock-closed" size={11} color="#fff" />
                  <Text style={s.lockedPillText}>Locked</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.muted}
                />
              </View>
            ) : undefined
          }
          onPress={() => router.push("/security/upi-pin")}
        />
        <InfoRow
          icon="keypad-outline"
          label={user?.hasMpin ? "Reset MPIN" : "Set MPIN"}
          onPress={() => router.push("/security/mpin")}
        />
        <InfoRow
          icon="finger-print"
          label="Fingerprint login"
          value={
            <Text style={s.rowSub}>
              Log in with fingerprint or face instead of your MPIN
            </Text>
          }
          right={
            <Switch
              value={bioLogin}
              onValueChange={onToggleBioLogin}
              disabled={bioBusy}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#fff"
            />
          }
        />
        <InfoRow
          icon="apps-outline"
          label="App lock"
          value={
            <Text style={s.rowSub}>
              Ask for fingerprint, face or passcode when you open the app
            </Text>
          }
          right={
            <Switch
              value={enabled}
              onValueChange={onToggle}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#fff"
            />
          }
          last
        />
      </Section>

      <Section title="More">
        <InfoRow
          icon="information-circle-outline"
          label="About"
          onPress={() => router.push("/about")}
        />
        <InfoRow
          icon="warning"
          label="Deactivate account"
          tint={colors.danger}
          onPress={() => router.push("/deactivate")}
          last
        />
      </Section>

      <Pressable
        onPress={onLogout}
        style={({ pressed }) => [s.logout, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={s.logoutText}>Log out</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 24 },
  photoRing: { padding: 4, borderRadius: 56, backgroundColor: "#fff" },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: colors.primary,
  },
  name: { color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 12 },
  upi: {
    color: colors.primaryLight,
    fontSize: 14,
    fontWeight: "600",
    marginTop: 4,
  },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 3 },
  // UPI PIN locked
  lockedText: { fontSize: 12, color: colors.danger, marginTop: 3 },
  lockedRight: { flexDirection: "row", alignItems: "center", gap: 4 },
  lockedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: colors.danger,
  },
  lockedPillText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  logout: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 28,
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: colors.dangerSoft,
  },
  logoutText: { color: colors.danger, fontSize: 16, fontWeight: "700" },
});
