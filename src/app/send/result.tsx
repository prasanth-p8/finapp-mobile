import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Button } from "../../components/ui";
import { formatINR } from "../../utils/format";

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
    <View style={s.container}>
      <View style={[s.badge, { backgroundColor: ok ? "#dcfce7" : "#fee2e2" }]}>
        <Text style={[s.badgeText, { color: ok ? "#16a34a" : "#dc2626" }]}>
          {ok ? "✓" : "✕"}
        </Text>
      </View>
      <Text style={s.title}>
        {ok ? "Payment successful" : "Payment failed"}
      </Text>
      <Text style={s.amount}>
        {formatINR(Math.round(Number(p.amount) * 100))}
      </Text>
      <Text style={s.to}>
        {ok ? "Paid to" : "To"} {p.toName}
      </Text>
      <Text style={s.upi}>{p.toUpi}</Text>
      {!ok && <Text style={s.reason}>{p.reason}</Text>}
      {ok && <Text style={s.txn}>Transaction ID: {p.txnId}</Text>}

      <View style={{ width: "100%", marginTop: 36 }}>
        <Button title="Done" onPress={() => router.replace("/")} />
        {!ok && (
          <View style={{ marginTop: 8 }}>
            <Button title="Try again" onPress={() => router.replace("/send")} />
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { fontSize: 44, fontWeight: "800" },
  title: { fontSize: 22, fontWeight: "800", color: "#111827", marginTop: 20 },
  amount: { fontSize: 36, fontWeight: "800", color: "#111827", marginTop: 8 },
  to: { fontSize: 16, color: "#374151", marginTop: 12 },
  upi: { fontSize: 13, color: "#6b7280" },
  reason: { color: "#dc2626", marginTop: 12, textAlign: "center" },
  txn: { color: "#6b7280", marginTop: 16, fontSize: 12 },
});
