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

export default function TransactionDetail() {
  const { txnId } = useLocalSearchParams<{ txnId: string }>();
  const q = useQuery({
    queryKey: ["transactions", "detail", txnId],
    queryFn: () => getTransaction(txnId),
  });

  if (q.isLoading)
    return <ActivityIndicator style={{ marginTop: 40 }} color="#4f46e5" />;
  if (q.isError || !q.data)
    return <Text style={s.error}>Could not load this transaction.</Text>;

  const t = q.data;
  const sent = t.direction === "sent";
  const ok = t.status === "success";

  return (
    <ScrollView contentContainerStyle={s.container}>
      <View style={[s.badge, { backgroundColor: ok ? "#dcfce7" : "#fee2e2" }]}>
        <Text style={[s.badgeText, { color: ok ? "#16a34a" : "#dc2626" }]}>
          {ok ? "✓" : "✕"}
        </Text>
      </View>
      <Text style={s.amount}>
        {ok ? (sent ? "-" : "+") : ""}
        {formatINR(t.amount)}
      </Text>
      <Text style={[s.status, { color: ok ? "#16a34a" : "#dc2626" }]}>
        {ok ? (sent ? "Paid" : "Received") : "Failed"}
      </Text>

      <View style={s.card}>
        <Row
          label={sent ? "Paid to" : "Received from"}
          value={t.counterpartyName}
        />
        <Row label="UPI ID" value={t.counterpartyUpi} />
        <Row label="Date & time" value={formatDateTime(t.createdAt)} />
        {!!t.note && <Row label="Note" value={t.note} />}
        {!ok && !!t.failureReason && (
          <Row label="Reason" value={t.failureReason} />
        )}
        <Row label="Transaction ID" value={t.txnId} last />
      </View>
    </ScrollView>
  );
}

function Row({
  label,
  value,
  last,
}: {
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[s.row, !last && s.rowBorder]}>
      <Text style={s.label}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    padding: 24,
    alignItems: "center",
    backgroundColor: "#fff",
    flexGrow: 1,
  },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },
  badgeText: { fontSize: 34, fontWeight: "800" },
  amount: { fontSize: 36, fontWeight: "800", color: "#111827", marginTop: 14 },
  status: { fontSize: 15, fontWeight: "700", marginTop: 4 },
  card: {
    alignSelf: "stretch",
    marginTop: 28,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  row: { paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  label: { fontSize: 12, color: "#6b7280", marginBottom: 3 },
  value: { fontSize: 15, color: "#111827", fontWeight: "600" },
  error: { textAlign: "center", marginTop: 40, color: "#dc2626" },
});
