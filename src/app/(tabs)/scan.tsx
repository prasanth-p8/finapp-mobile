import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { Button, Field } from "../../components/ui";
import { ContactPickButton } from "../../components/ContactPickButton";
import { RecentContacts } from "../../components/RecentContacts";
import { PinLockBanner } from "../../components/PinLockBanner";
import { lookupUpi, lookupPhone } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";
import { buildUpiQr, parseUpiQr } from "../../utils/upiQr";
import { Ionicons } from "@expo/vector-icons";
import { Hero } from "../../components/themed";
import { IconCard, ErrorBox } from "../../components/AuthLayout";
import { Avatar } from "../../components/Avatar";
import { useAccount } from "../../hooks/useAccount";
import type { IconName } from "../../components/themed";
import { colors } from "../../theme";

type Mode = "scan" | "mobile" | "myqr";

export default function Scan() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user);
  const account = useAccount(); // for the profile photo on My QR
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<Mode>("scan");
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const busy = useRef(false);

  // Only keep the camera on while this tab is visible
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      busy.current = false;
      setError("");
      return () => setFocused(false);
    }, []),
  );

  const release = (ms = 2000) => setTimeout(() => (busy.current = false), ms);

  const onScanned = async ({ data }: { data: string }) => {
    if (busy.current) return;
    busy.current = true;
    setError("");

    const upi = parseUpiQr(data);
    if (!upi) {
      setError("This is not a valid payment QR code");
      return release();
    }
    if (upi === me?.upiId) {
      setError("That is your own QR code");
      return release();
    }

    setChecking(true);
    try {
      const receiver = await lookupUpi(upi);
      router.push({
        pathname: "/send/amount",
        params: {
          toUpi: receiver.upiId,
          toName: receiver.name,
          toPhoto: receiver.photoUrl ?? "",
        },
      });
      release(1500);
    } catch (e) {
      setError(getErrorMessage(e));
      release();
    } finally {
      setChecking(false);
    }
  };

  return (
    <SafeAreaView style={s.safe} edges={[]}>
      <Hero style={s.hero}>
        <View style={s.tabs}>
          <Segment
            label="Scan QR"
            icon="scan-outline"
            active={mode === "scan"}
            onPress={() => setMode("scan")}
          />
          <Segment
            label="Mobile"
            icon="call-outline"
            active={mode === "mobile"}
            onPress={() => setMode("mobile")}
          />
          <Segment
            label="My QR"
            icon="qr-code-outline"
            active={mode === "myqr"}
            onPress={() => setMode("myqr")}
          />
        </View>
      </Hero>

      {mode === "mobile" ? (
        <PayToMobile />
      ) : mode === "myqr" ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
          <IconCard
            badge={
              <View style={s.avatarRing}>
                <Avatar
                  name={me?.name}
                  photo={account.data?.avatar}
                  size={64}
                />
              </View>
            }
            title={me?.name ?? ""}
            subtitle={me?.upiId}
          >
            <View style={s.qrBox}>
              <QRCode
                value={buildUpiQr(me?.upiId ?? "", me?.name ?? "")}
                size={200}
                color={colors.primaryDark}
              />
            </View>
            <View style={s.hintPill}>
              <Ionicons
                name="arrow-down-circle-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={s.hint}>Show this code to receive money</Text>
            </View>
          </IconCard>
        </ScrollView>
      ) : !permission ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : !permission.granted ? (
        <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
          <IconCard
            icon="camera"
            title="Allow camera access"
            subtitle="FinApp needs the camera to scan payment QR codes."
          >
            {permission.canAskAgain ? (
              <Button title="Allow camera" onPress={requestPermission} />
            ) : (
              <Button
                title="Open settings"
                onPress={() => Linking.openSettings()}
              />
            )}
          </IconCard>
        </ScrollView>
      ) : (
        // Camera card overlapping the hero, with the same round badge on top
        <View style={s.cameraOuter}>
          <View style={s.cameraWrap}>
            {focused && (
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                onBarcodeScanned={onScanned}
              />
            )}
            <View style={s.frame} pointerEvents="none" />
            <View style={s.bottom}>
              {checking ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[s.scanText, !!error && s.scanError]}>
                  {error || "Point the camera at a payment QR code"}
                </Text>
              )}
            </View>
          </View>
          <View style={s.badgeSlot} pointerEvents="none">
            <View style={s.badge}>
              <Ionicons name="scan" size={30} color="#fff" />
            </View>
          </View>
          {/* Shown only while the UPI PIN is locked */}
          <PinLockBanner style={s.scanLock} />
        </View>
      )}
    </SafeAreaView>
  );
}

// Pay someone by their registered mobile number (same as Send money)
function PayToMobile() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onContinue = async () => {
    setError("");
    // Accept "98765 43210", "+91 9876543210" or "09876543210"
    let digits = phone.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91"))
      digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0"))
      digits = digits.slice(1);
    if (!/^\d{10}$/.test(digits))
      return setError("Enter a valid 10-digit mobile number");
    if (digits === me?.phone)
      return setError("You cannot send money to yourself");

    setLoading(true);
    try {
      const receiver = await lookupPhone(digits);
      router.push({
        pathname: "/send/amount",
        params: {
          toUpi: receiver.upiId,
          toName: receiver.name,
          toPhoto: receiver.photoUrl ?? "",
        },
      });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={{ paddingBottom: 28 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <IconCard
        icon="call"
        title="Pay to mobile number"
        subtitle="Enter the mobile number registered with FinApp"
      >
        <Field
          label="Receiver mobile number"
          value={phone}
          onChangeText={setPhone}
          placeholder="9876543210"
          keyboardType="phone-pad"
          maxLength={14}
          onSubmitEditing={onContinue}
        />
        <ContactPickButton
          onPicked={(c) => {
            setPhone(c.phone);
            setError("");
          }}
        />
        <ErrorBox message={error} />
        <Button title="Continue" onPress={onContinue} loading={loading} />
      </IconCard>
      {/* Shown only while the UPI PIN is locked */}
      <PinLockBanner />
      <RecentContacts />
      <View style={s.hintPill}>
        <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
        <Text style={s.hint}>You&apos;ll see their name before you pay</Text>
      </View>
    </ScrollView>
  );
}

function Segment({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[s.seg, active && s.segActive]}>
      <Ionicons
        name={icon}
        size={16}
        color={active ? colors.primary : "#fff"}
      />
      <Text style={[s.segText, active && s.segTextActive]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  tabs: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    padding: 4,
  },
  seg: {
    flex: 1,
    flexDirection: "row",
    gap: 5,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  segActive: { backgroundColor: "#fff" },
  segText: { fontWeight: "700", color: "#fff", fontSize: 13 },
  segTextActive: { color: colors.primary },
  hero: { paddingTop: 4, paddingBottom: 84 },
  cameraOuter: {
    flex: 1,
    marginHorizontal: 20,
    marginTop: -44,
    marginBottom: 20,
  },
  // Locked banner under the camera, inside the card's side margins
  scanLock: { marginHorizontal: 0, marginTop: 12 },
  cameraWrap: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 4,
    borderColor: "#fff",
  },
  badgeSlot: {
    position: "absolute",
    top: -36,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  frame: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    width: 220,
    height: 220,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 24,
  },
  bottom: {
    position: "absolute",
    bottom: 32,
    left: 20,
    right: 20,
    alignItems: "center",
  },
  scanText: {
    color: "#fff",
    fontSize: 15,
    textAlign: "center",
    fontWeight: "600",
  },
  scanError: { color: "#fca5a5" },
  avatarRing: { padding: 4, borderRadius: 40, backgroundColor: "#fff" },
  qrBox: {
    alignSelf: "center",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: "#fff",
  },
  hintPill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 6,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  hint: { color: colors.primary, fontWeight: "600" },
});
