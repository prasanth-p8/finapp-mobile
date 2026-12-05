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
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.tabs}>
        <Segment
          label="Scan QR"
          active={mode === "scan"}
          onPress={() => setMode("scan")}
        />
        <Segment
          label="My QR"
          active={mode === "myqr"}
          onPress={() => setMode("myqr")}
        />
      </View>

      {mode === "myqr" ? (
        <View style={s.qrWrap}>
          <View style={s.qrCard}>
            <QRCode
              value={buildUpiQr(me?.upiId ?? "", me?.name ?? "")}
              size={220}
            />
          </View>
          <Text style={s.qrName}>{me?.name}</Text>
          <Text style={s.qrUpi}>{me?.upiId}</Text>
          <Text style={s.hint}>Show this code to receive money</Text>
        </View>
      ) : !permission ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#4f46e5" />
      ) : !permission.granted ? (
        <View style={s.perm}>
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
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[s.seg, active && s.segActive]}>
      <Text style={[s.segText, active && s.segTextActive]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  tabs: {
    flexDirection: "row",
    margin: 20,
    backgroundColor: "#f3f4f6",
    borderRadius: 12,
    padding: 4,
  },
  seg: { flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center" },
  segActive: { backgroundColor: "#4f46e5" },
  segText: { fontWeight: "700", color: "#4b5563" },
  segTextActive: { color: "#fff" },
  cameraWrap: { flex: 1, backgroundColor: "#000" },
  frame: {
    position: "absolute",
    top: "22%",
    alignSelf: "center",
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: "#fff",
    borderRadius: 20,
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
  perm: { flex: 1, padding: 24, justifyContent: "center" },
  permText: {
    fontSize: 16,
    color: "#374151",
    marginBottom: 20,
    textAlign: "center",
  },
  qrWrap: { flex: 1, alignItems: "center", paddingTop: 20 },
  qrCard: {
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  qrName: { fontSize: 20, fontWeight: "800", color: "#111827", marginTop: 20 },
  qrUpi: { fontSize: 15, color: "#4f46e5", fontWeight: "600", marginTop: 4 },
  hint: { color: "#6b7280", marginTop: 12 },
});
