import { View, Text, Switch, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../components/ui";
import { useAuthStore } from "../../store/auth";
import { useLockStore } from "../../store/lock";
import { authenticate, biometricsAvailable } from "../../utils/biometrics";

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const enabled = useLockStore((s) => s.enabled);
  const enable = useLockStore((s) => s.enable);
  const disable = useLockStore((s) => s.disable);

  const onToggle = async (value: boolean) => {
    if (!value) return disable();

    if (!(await biometricsAvailable())) {
      return Alert.alert(
        "Not available",
        "Set up a fingerprint, face unlock or screen lock in your phone settings first.",
      );
    }
    // Confirm it works before turning it on
    if (await authenticate("Confirm to turn on app lock")) await enable();
  };

  const onLogout = async () => {
    await disable();
    await signOut();
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <View style={s.container}>
        <Text style={s.name}>{user?.name}</Text>
        <Text style={s.upi}>{user?.upiId}</Text>
        <Text style={s.phone}>{user?.phone}</Text>
        {!!user?.email && <Text style={s.phone}>{user.email}</Text>}

        <View style={s.row}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.rowTitle}>Biometric app lock</Text>
            <Text style={s.rowSub}>
              Ask for fingerprint, face or passcode when you open the app
            </Text>
          </View>
          <Switch value={enabled} onValueChange={onToggle} />
        </View>

        <View style={{ marginTop: 32 }}>
          <Button title="Log out" onPress={onLogout} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  container: { flex: 1, padding: 24 },
  name: { fontSize: 24, fontWeight: "800", color: "#111827" },
  upi: { fontSize: 16, color: "#4f46e5", marginTop: 4, fontWeight: "600" },
  phone: { fontSize: 14, color: "#6b7280", marginTop: 2 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 32,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 14,
  },
  rowTitle: { fontSize: 15, fontWeight: "700", color: "#111827" },
  rowSub: { fontSize: 12, color: "#6b7280", marginTop: 3 },
});
