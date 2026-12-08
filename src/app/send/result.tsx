import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Button } from "../../components/ui";
import {
  Hero,
  Section,
  InfoRow,
  StatusBadge,
  themed,
} from "../../components/themed";
import { formatINR } from "../../utils/format";
import { RemoteAvatar } from "../../components/Avatar";
import { colors } from "../../theme";

export default function Result() {
  const router = useRouter();
  const p = useLocalSearchParams<{
    status: string;
    txnId?: string;
    reason?: string;
    amount: string;
    toName: string;
    toPhoto?: string; // API photo link, "" when none
    toUpi: string;
    note?: string;
  }>();
  const ok = p.status === "success";

  return (
    // Header is hidden here, so colour the status-bar area like the hero
    <SafeAreaView
      style={[s.safe, !ok && { backgroundColor: colors.danger }]}
      edges={["top", "left", "right"]}
    >
      <StatusBar style="light" />
      <ScrollView
        style={themed.page}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <Hero style={[s.hero, !ok && { backgroundColor: colors.danger }]}>
          <View style={s.badgeRing}>
            <StatusBadge ok={ok} size={80} />
          </View>
          <Text style={s.title}>
            {ok ? "Payment successful" : "Payment failed"}
          </Text>
          <Text style={s.amount}>
            {formatINR(Math.round(Number(p.amount) * 100))}
          </Text>
          {/* Who the money went to: their photo (or initial) and name */}
          <View style={s.toChip}>
            <RemoteAvatar name={p.toName} photoUrl={p.toPhoto} size={34} />
            <View style={{ flexShrink: 1 }}>
              <Text style={s.toLabel}>{ok ? "Paid to" : "To"}</Text>
              <Text style={s.toName} numberOfLines={1}>
                {p.toName}
              </Text>
            </View>
          </View>
        </Hero>

        <Section title="Payment details">
          <InfoRow
            icon="person-outline"
            label={ok ? "Paid to" : "To"}
            value={p.toName}
          />
          <InfoRow
            icon="at-outline"
            label="UPI ID"
            value={p.toUpi}
            last={!p.note && !(ok && p.txnId) && !(!ok && p.reason)}
          />
          {!!p.note && (
            <InfoRow
              icon="chatbubble-outline"
              label="Note"
              value={p.note}
              last={!(ok && p.txnId) && !(!ok && p.reason)}
            />
          )}
          {!ok && !!p.reason && (
            <InfoRow
              icon="alert-circle-outline"
              label="Reason"
              value={p.reason}
              tint={colors.danger}
              last
            />
          )}
          {ok && !!p.txnId && (
            <InfoRow
              icon="receipt-outline"
              label="Transaction ID"
              value={p.txnId}
              last
            />
          )}
        </Section>

        <View style={s.buttons}>
          <Button title="Done" onPress={() => router.replace("/")} />
          {!ok && (
            <View style={{ marginTop: 8 }}>
              <Button
                title="Try again"
                variant="secondary"
                onPress={() => router.replace("/send")}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: { alignItems: "center", paddingTop: 28, paddingBottom: 32 },
  badgeRing: { padding: 6, borderRadius: 50, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "800", color: "#fff", marginTop: 16 },
  amount: { fontSize: 36, fontWeight: "800", color: "#fff", marginTop: 6 },
  // Translucent pill under the amount: receiver's photo + name
  toChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
    paddingLeft: 5,
    paddingRight: 16,
    paddingVertical: 5,
    borderRadius: 30,
    maxWidth: "85%",
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  toLabel: { color: "rgba(255,255,255,0.8)", fontSize: 11 },
  toName: { color: "#fff", fontSize: 15, fontWeight: "700" },
  buttons: { marginHorizontal: 20, marginTop: 28 },
});
