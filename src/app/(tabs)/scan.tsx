import { useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import { Button } from "../../components/ui";
import { lookupUpi } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";
import { buildUpiQr, parseUpiQr } from "../../utils/upiQr";
import { Ionicons } from "@expo/vector-icons";
import { Hero } from "../../components/themed";
import type { IconName } from "../../components/themed";
import { colors } from "../../theme";

type Mode = "scan" | "myqr";

export default function Scan() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user);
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
        params: { toUpi: receiver.upiId, toName: receiver.name },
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
      <Hero style={{ paddingTop: 4, paddingBottom: 20 }}>
        <View style={s.tabs}>
          <Segment
            label="Scan QR"
            icon="scan-outline"
            active={mode === "scan"}
            onPress={() => setMode("scan")}
          />
          <Segment
            label="My QR"
            icon="qr-code-outline"
            active={mode === "myqr"}
            onPress={() => setMode("myqr")}
          />
        </View>
      </Hero>

      {mode === "myqr" ? (
        <View style={s.qrWrap}>
          <View style={s.qrCard}>
            <QRCode
              value={buildUpiQr(me?.upiId ?? "", me?.name ?? "")}
              size={220}
              color={colors.primaryDark}
            />
            <Text style={s.qrName}>{me?.name}</Text>
            <Text style={s.qrUpi}>{me?.upiId}</Text>
          </View>
          <View style={s.hintPill}>
            <Ionicons name="arrow-down-circle-outline" size={16} color={colors.primary} />
            <Text style={s.hint}>Show this code to receive money</Text>
          </View>
        </View>
      ) : !permission ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : !permission.granted ? (
        <View style={s.perm}>
          <View style={s.permIcon}>
            <Ionicons name="camera-outline" size={34} color={colors.primary} />
          </View>
          <Text style={s.permText}>
            FinApp needs camera access to scan payment QR codes.
          </Text>
          {permission.canAskAgain ? (
            <Button title="Allow camera" onPress={requestPermission} />
          ) : (
            <Button
              title="Open settings"
              onPress={() => Linking.openSettings()}
            />
          )}
        </View>
      ) : (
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
      )}
    </SafeAreaView>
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
        size={18}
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
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  segActive: { backgroundColor: "#fff" },
  segText: { fontWeight: "700", color: "#fff" },
  segTextActive: { color: colors.primary },
  cameraWrap: {
    flex: 1,
    backgroundColor: "#000",
    margin: 20,
    borderRadius: 24,
    overflow: "hidden",
  },
  frame: {
    position: "absolute",
    top: "18%",
    alignSelf: "center",
    width: 230,
    height: 230,
    borderWidth: 3,
    borderColor: colors.primaryLight,
    borderRadius: 24,
  },
  bottom: {
    position: "absolute",
    bottom: 40,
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
  perm: {
    margin: 20,
    padding: 24,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "stretch",
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  permIcon: {
    alignSelf: "center",
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  permText: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 20,
    textAlign: "center",
  },
  qrWrap: { flex: 1, alignItems: "center", paddingTop: 24 },
  qrCard: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  qrName: { fontSize: 20, fontWeight: "800", color: colors.text, marginTop: 18 },
  qrUpi: { fontSize: 15, color: colors.primary, fontWeight: "600", marginTop: 4 },
  hintPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  hint: { color: colors.primary, fontWeight: "600" },
});
