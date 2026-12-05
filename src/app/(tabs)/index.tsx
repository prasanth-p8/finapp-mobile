import { useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { useWallet } from "../../hooks/useWallet";
import { useRecentTransactions } from "../../hooks/useTransactions";
import { TransactionItem } from "../../components/TransactionItem";
import { formatINR } from "../../utils/format";
import { useAuthStore } from "../../store/auth";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const wallet = useWallet();
  const recent = useRecentTransactions(5);

  // Refresh whenever the tab comes into view (e.g. after a payment)
  useFocusEffect(
    useCallback(() => {
      wallet.refetch();
      recent.refetch();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const refreshing = wallet.isRefetching || recent.isRefetching;
  const onRefresh = () => {
    wallet.refetch();
    recent.refetch();
  };

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <Text style={s.hello}>Hi, {user?.name?.split(" ")[0]} 👋</Text>

        <View style={s.card}>
          <Text style={s.cardLabel}>Wallet balance</Text>
          {wallet.isLoading ? (
            <ActivityIndicator
              color="#fff"
              style={{ alignSelf: "flex-start", marginTop: 8 }}
            />
          ) : wallet.isError ? (
            <Text style={s.cardError}>Could not load balance</Text>
          ) : (
            <Text style={s.balance}>{formatINR(wallet.data!.balance)}</Text>
          )}
          <Text style={s.upi}>{user?.upiId}</Text>
        </View>

        <View style={s.actions}>
          <Action
            label="Send"
            icon="paper-plane-outline"
            onPress={() => router.push("/send")}
          />
          <Action
            label="Scan"
            icon="qr-code-outline"
            onPress={() => router.push("/scan")}
          />
          <Action
            label="History"
            icon="receipt-outline"
            onPress={() => router.push("/history")}
          />
        </View>
        <Text style={s.section}>Recent transactions</Text>
        {recent.isLoading ? (
          <ActivityIndicator style={{ marginTop: 20 }} />
        ) : recent.isError ? (
          <Text style={s.empty}>
            Could not load transactions. Pull down to retry.
          </Text>
        ) : recent.data!.items.length === 0 ? (
          <Text style={s.empty}>
            No transactions yet. Send your first payment!
          </Text>
        ) : (
          recent.data!.items.map((t) => (
            <TransactionItem key={t.txnId} txn={t} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Action({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  onPress: () => void;
}) {
  return (
    <Pressable style={s.action} onPress={onPress}>
      <View style={s.actionIcon}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <Text style={s.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  hello: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  card: { backgroundColor: "#4f46e5", borderRadius: 18, padding: 22 },
  cardLabel: { color: "#c7d2fe", fontSize: 13, fontWeight: "600" },
  balance: { color: "#fff", fontSize: 34, fontWeight: "800", marginTop: 6 },
  cardError: { color: "#fecaca", marginTop: 8 },
  upi: { color: "#c7d2fe", marginTop: 10, fontSize: 13 },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 24,
  },
  action: { alignItems: "center", gap: 8 },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: { fontSize: 13, fontWeight: "600", color: "#374151" },
  section: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
  },
  empty: { color: "#6b7280", marginTop: 16 },
});
