import { ScrollView, Pressable, Text, View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRecentContacts } from "../hooks/useTransactions";
import { usePinLock } from "../hooks/usePinLock";
import { RemoteAvatar } from "./Avatar";
import { Section } from "./themed";
import { confirm } from "./Dialog";
import { colors } from "../theme";

// Horizontal row of people you recently paid or got money from.
// Tapping one goes straight to the amount screen. Hidden until there's
// at least one. While the UPI PIN is locked the row is greyed out with a
// lock on each photo, and tapping offers to reset the PIN instead.
export function RecentContacts({ title = "Recent" }: { title?: string }) {
  const router = useRouter();
  const q = useRecentContacts();
  const pinLock = usePinLock();
  const contacts = q.data ?? [];
  if (contacts.length === 0) return null;

  const onLockedTap = async (name: string) => {
    const reset = await confirm({
      title: "UPI PIN locked",
      message: `You can't pay ${name} right now. Payments are paused for ${pinLock.minsLeft} min after 3 wrong PINs, or you can reset your UPI PIN now.`,
      confirmText: "Reset UPI PIN",
      cancelText: "OK",
      icon: "lock-closed",
    });
    if (reset) router.push("/security/upi-pin");
  };

  return (
    <Section title={title}>
      {pinLock.locked && (
        <View style={s.lockedNote}>
          <Ionicons name="lock-closed" size={13} color={colors.danger} />
          <Text style={s.lockedText}>
            UPI PIN locked · payments paused for {pinLock.minsLeft} min
          </Text>
        </View>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.row}
      >
        {contacts.map((c) => (
          <Pressable
            key={c.upiId}
            onPress={() =>
              pinLock.locked
                ? onLockedTap(c.name)
                : router.push({
                    pathname: "/send/amount",
                    params: {
                      toUpi: c.upiId,
                      toName: c.name,
                      toPhoto: c.photoUrl ?? "",
                    },
                  })
            }
            style={({ pressed }) => [
              s.item,
              pinLock.locked && s.itemLocked,
              pressed && { opacity: 0.6 },
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              pinLock.locked
                ? `Pay ${c.name}, unavailable: UPI PIN locked`
                : `Pay ${c.name}`
            }
          >
            <View>
              <RemoteAvatar name={c.name} photoUrl={c.photoUrl} size={52} />
              {pinLock.locked && (
                <View style={s.lockBadge}>
                  <Ionicons name="lock-closed" size={10} color="#fff" />
                </View>
              )}
            </View>
            <Text style={s.name} numberOfLines={1}>
              {c.name.split(" ")[0]}
            </Text>
            <Text style={s.upi} numberOfLines={1}>
              {c.upiId}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </Section>
  );
}

const s = StyleSheet.create({
  row: { paddingVertical: 14, gap: 4 },
  item: { width: 78, alignItems: "center" },
  itemLocked: { opacity: 0.55 },
  name: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    maxWidth: 74,
  },
  upi: { fontSize: 10, color: colors.muted, maxWidth: 74, marginTop: 1 },
  // UPI PIN locked
  lockedNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
  },
  lockedText: { color: colors.danger, fontSize: 12, fontWeight: "700" },
  lockBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.danger,
    borderWidth: 2,
    borderColor: "#fff",
  },
});
