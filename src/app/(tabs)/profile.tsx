import {
  Text,
  Switch,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuthStore } from "../../store/auth";
import { useLockStore } from "../../store/lock";
import { useAccount } from "../../hooks/useAccount";
import { authenticate, biometricsAvailable } from "../../utils/biometrics";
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
    <ScrollView style={themed.page} contentContainerStyle={{ paddingBottom: 32 }}>
      <Hero style={s.hero}>
        <Pressable
          onPress={() => router.push("/account")}
          accessibilityRole="button"
          accessibilityLabel="Open account details to change photo"
        >
          <Avatar name={user?.name} photo={account.data?.avatar} size={96} />
        </Pressable>
        <Text style={s.name}>{user?.name}</Text>
        <Text style={s.upi}>{user?.upiId}</Text>
      </Hero>

      <Section title="Personal details">
        <InfoRow icon="call-outline" label="Mobile" value={user?.phone ?? ""} last={!user?.email} />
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
          icon="finger-print-outline"
          label="Biometric app lock"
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
  name: { color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 12 },
  upi: { color: colors.primaryLight, fontSize: 14, fontWeight: "600", marginTop: 4 },
  rowSub: { fontSize: 12, color: colors.muted, marginTop: 3 },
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
