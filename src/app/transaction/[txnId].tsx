import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getTransaction } from "../../api/wallet";
import { formatINR, formatDateTime } from "../../utils/format";
import {
  Hero,
  Section,
  InfoRow,
  StatusBadge,
  themed,
} from "../../components/themed";
import { colors } from "../../theme";

export default function TransactionDetail() {
  const { txnId } = useLocalSearchParams<{ txnId: string }>();
  const q = useQuery({
    queryKey: ["transactions", "detail", txnId],
    queryFn: () => getTransaction(txnId),
  });

  if (q.isLoading)
    return (
      <View style={themed.page}>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      </View>
    );
  if (q.isError || !q.data)
    return (
      <View style={themed.page}>
        <Text style={s.error}>Could not load this transaction.</Text>
      </View>
    );

  const t = q.data;
  const sent = t.direction === "sent";
  const ok = t.status === "success";

  return (
    <ScrollView style={themed.page} contentContainerStyle={{ paddingBottom: 32 }}>
      <Hero style={s.hero}>
        <View style={s.badgeRing}>
          <StatusBadge ok={ok} size={72} />
        </View>
        <Text style={s.amount}>
          {ok ? (sent ? "-" : "+") : ""}
          {formatINR(t.amount)}
        </Text>
        <View style={s.pill}>
          <Text style={s.pillText}>
            {ok ? (sent ? "Paid" : "Received") : "Failed"}
          </Text>
        </View>
      </Hero>

      <Section title="Details">
        <InfoRow
          icon={sent ? "arrow-up-circle-outline" : "arrow-down-circle-outline"}
          label={sent ? "Paid to" : "Received from"}
          value={t.counterpartyName}
        />
        <InfoRow icon="at-outline" label="UPI ID" value={t.counterpartyUpi} />
        <InfoRow
          icon="time-outline"
          label="Date & time"
          value={formatDateTime(t.createdAt)}
        />
        {!!t.note && (
          <InfoRow icon="chatbubble-outline" label="Note" value={t.note} />
        )}
        {!ok && !!t.failureReason && (
          <InfoRow
            icon="alert-circle-outline"
            label="Reason"
            value={t.failureReason}
            tint={colors.danger}
          />
        )}
        <InfoRow
          icon="receipt-outline"
          label="Transaction ID"
          value={t.txnId}
          last
        />
      </Section>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 20 },
  badgeRing: { padding: 6, borderRadius: 50, backgroundColor: "#fff" },
  amount: { fontSize: 34, fontWeight: "800", color: "#fff", marginTop: 14 },
  pill: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  pillText: { color: "#fff", fontWeight: "700" },
  error: { textAlign: "center", marginTop: 40, color: colors.danger },
});
