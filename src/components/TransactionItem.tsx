import { View, Text, StyleSheet } from "react-native";
import type { Txn } from "../types";
import { formatINR, formatDate } from "../utils/format";
import { RemoteAvatar } from "./Avatar";

export function TransactionItem({ txn }: { txn: Txn }) {
  const sent = txn.direction === "sent";
  const failed = txn.status === "failed";
  const sign = failed ? "" : sent ? "-" : "+";
  const color = failed ? "#9ca3af" : sent ? "#111827" : "#16a34a";

  return (
    <View style={s.row}>
      <RemoteAvatar
        name={txn.counterpartyName}
        photoUrl={txn.counterpartyPhotoUrl}
        size={42}
      />
      <View style={{ flex: 1 }}>
        <Text style={s.name}>
          {sent ? "To " : "From "}
          {txn.counterpartyName}
        </Text>
        <Text style={s.meta} numberOfLines={1}>
          {formatDate(txn.createdAt)}
          {txn.note ? ` · ${txn.note}` : ""}
        </Text>
        {failed && <Text style={s.failed}>Failed: {txn.failureReason}</Text>}
      </View>
      <Text style={[s.amount, { color }]}>
        {sign}
        {formatINR(txn.amount)}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  name: { fontSize: 15, fontWeight: "600", color: "#111827" },
  meta: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  failed: { fontSize: 12, color: "#dc2626", marginTop: 2 },
  amount: { fontSize: 15, fontWeight: "700" },
});
