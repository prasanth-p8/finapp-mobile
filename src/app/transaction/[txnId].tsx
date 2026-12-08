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
import { Hero, InfoRow, StatusBadge, themed } from "../../components/themed";
import { IconCard } from "../../components/AuthLayout";
import { RemoteAvatar } from "../../components/Avatar";
import { PinLockBanner } from "../../components/PinLockBanner";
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
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <Hero style={s.hero}>
        <Text style={themed.heroSub}>
          {ok ? (sent ? "Amount paid" : "Amount received") : "Amount"}
        </Text>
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

      <IconCard
        badge={
          // Their photo (or initial), with a small tick / cross for the status
          <View>
            <View style={s.badgeRing}>
              <RemoteAvatar
                name={t.counterpartyName}
                photoUrl={t.counterpartyPhotoUrl}
                size={64}
              />
            </View>
            <View style={s.statusDot}>
              <StatusBadge ok={ok} size={24} />
            </View>
          </View>
        }
        title={
          ok
            ? `${sent ? "Paid to" : "Received from"} ${t.counterpartyName}`
            : `Payment to ${t.counterpartyName} failed`
        }
        subtitle={formatDateTime(t.createdAt)}
      >
        <InfoRow
          icon={sent ? "arrow-up-circle-outline" : "arrow-down-circle-outline"}
          label={sent ? "Paid to" : "Received from"}
          value={t.counterpartyName}
        />
        <InfoRow icon="at-outline" label="UPI ID" value={t.counterpartyUpi} />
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
      </IconCard>

      {/* Shown only while the UPI PIN is locked; tap to reset it */}
      <PinLockBanner />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
  // White ring so the status badge stands out on the card edge
  badgeRing: { padding: 4, borderRadius: 40, backgroundColor: "#fff" },
  statusDot: {
    position: "absolute",
    right: -2,
    bottom: -2,
    padding: 2,
    borderRadius: 16,
    backgroundColor: "#fff",
  },
  amount: { fontSize: 34, fontWeight: "800", color: "#fff", marginTop: 4 },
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
