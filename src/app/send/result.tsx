import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Button } from "../../components/ui";
import {
  Hero,
  Section,
  InfoRow,
  StatusBadge,
  themed,
} from "../../components/themed";
import { formatINR } from "../../utils/format";
import { colors } from "../../theme";

export default function Result() {
  const router = useRouter();
  const p = useLocalSearchParams<{
    status: string;
    txnId?: string;
    reason?: string;
    amount: string;
    toName: string;
    toUpi: string;
    note?: string;
  }>();
  const ok = p.status === "success";

  return (
    <ScrollView style={themed.page} contentContainerStyle={{ paddingBottom: 32 }}>
      <Hero
        style={[s.hero, !ok && { backgroundColor: colors.danger }]}
      >
        <View style={s.badgeRing}>
          <StatusBadge ok={ok} size={80} />
        </View>
        <Text style={s.title}>
          {ok ? "Payment successful" : "Payment failed"}
        </Text>
        <Text style={s.amount}>
          {formatINR(Math.round(Number(p.amount) * 100))}
        </Text>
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
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 48, paddingBottom: 32 },
  badgeRing: { padding: 6, borderRadius: 50, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "800", color: "#fff", marginTop: 16 },
  amount: { fontSize: 36, fontWeight: "800", color: "#fff", marginTop: 6 },
  buttons: { marginHorizontal: 20, marginTop: 28 },
});
