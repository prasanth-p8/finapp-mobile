import {
  View,
  Text,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { usePinLock } from "../hooks/usePinLock";
import { colors } from "../theme";

// Red "UPI PIN locked" banner (after 3 wrong PINs) with the minutes left.
// Shows nothing while the PIN is not locked. Tapping it opens Reset UPI PIN,
// which unlocks it straight away.
export function PinLockBanner({ style }: { style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  const { locked, minsLeft } = usePinLock();
  if (!locked) return null;

  return (
    <Pressable
      onPress={() => router.push("/security/upi-pin")}
      style={({ pressed }) => [s.banner, style, pressed && { opacity: 0.8 }]}
      accessibilityRole="button"
      accessibilityLabel="UPI PIN locked. Reset UPI PIN"
    >
      <View style={s.icon}>
        <Ionicons name="lock-closed" size={18} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>UPI PIN locked</Text>
        <Text style={s.sub}>
          Payments are paused for {minsLeft} min after 3 wrong PINs. Tap to
          reset your UPI PIN now.
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.danger} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: 20,
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: `${colors.danger}33`,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.danger,
  },
  title: { color: colors.danger, fontSize: 15, fontWeight: "800" },
  sub: { color: colors.text, fontSize: 12, marginTop: 2, lineHeight: 17 },
});
