import { useCallback, useState } from "react";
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
import { StatusBar } from "expo-status-bar";
import { useRouter, useFocusEffect } from "expo-router";
import { Image } from "expo-image";
import { useWallet } from "../../hooks/useWallet";
import { useAccount } from "../../hooks/useAccount";
import { PinLockBanner } from "../../components/PinLockBanner";
import {
  useRecentTransactions,
  useRecentContacts,
} from "../../hooks/useTransactions";
import { TransactionItem } from "../../components/TransactionItem";
import { MaskedNumber } from "../../components/MaskedNumber";
import { Avatar } from "../../components/Avatar";
import { Hero, Card, Section, themed } from "../../components/themed";
import { RecentContacts } from "../../components/RecentContacts";
import Svg, { Circle, Path } from "react-native-svg";
import type { IconName } from "../../components/themed";
import { formatINR } from "../../utils/format";
import { useAuthStore } from "../../store/auth";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const wallet = useWallet();
  const account = useAccount(); // for the profile photo
  const recent = useRecentTransactions(5);
  const people = useRecentContacts(); // shared with the "Pay again" row
  const [showBalance, setShowBalance] = useState(false);

  // Refresh whenever the tab comes into view (e.g. after a payment),
  // and hide the balance again each time
  useFocusEffect(
    useCallback(() => {
      setShowBalance(false);
      wallet.refetch();
      recent.refetch();
      people.refetch();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const refreshing = wallet.isRefetching || recent.isRefetching;
  const onRefresh = () => {
    wallet.refetch();
    recent.refetch();
    people.refetch();
    account.refetch();
  };

  const accountNumber = wallet.data?.accountNumber ?? user?.accountNumber;

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <StatusBar style="light" />
      <ScrollView
        style={themed.page}
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        <Hero style={{ paddingBottom: 56 }}>
          <View style={s.greeting}>
            <View style={{ flex: 1 }}>
              <Text style={themed.heroSub}>Welcome back</Text>
              <Text style={themed.heroTitle}>
                Hi, {user?.name?.split(" ")[0]} 👋
              </Text>
            </View>
            <Pressable
              onPress={() => router.push("/account")}
              accessibilityRole="button"
              accessibilityLabel="Open account details"
            >
              <Avatar
                name={user?.name}
                photo={account.data?.avatar}
                size={48}
              />
            </Pressable>
          </View>
        </Hero>

        <View style={[s.cardWrap, themed.overlap]}>
          <View style={s.banner}>
            {/* Soft primary waves in the top-right corner */}
            <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
              <Circle
                cx="100%"
                cy="0%"
                r="34%"
                fill={colors.primary}
                fillOpacity={0.08}
              />
              <Circle
                cx="92%"
                cy="0%"
                r="22%"
                fill={colors.primary}
                fillOpacity={0.08}
              />
              <Path
                d="M0 175 Q 90 140 180 170 T 400 160 L 400 400 L 0 400 Z"
                fill={colors.primary}
                fillOpacity={0.04}
              />
            </Svg>

            <View style={s.cardTop}>
              <View style={s.walletIcon}>
                <Ionicons name="wallet" size={20} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.accType}>Savings Account</Text>
                <Text style={s.bank}>FINAPP BANK</Text>
              </View>
              <View style={s.activePill}>
                <View style={s.activeDot} />
                <Text style={s.activeText}>Active</Text>
              </View>
            </View>

            <Text style={s.cardLabel}>Available balance</Text>
            {wallet.isLoading ? (
              <ActivityIndicator
                color={colors.primary}
                style={{ alignSelf: "flex-start", marginTop: 10 }}
              />
            ) : wallet.isError ? (
              <Text style={s.cardError}>Could not load balance</Text>
            ) : (
              <View style={s.balanceRow}>
                <Text style={s.balance}>
                  {showBalance ? formatINR(wallet.data!.balance) : "₹ ••••••"}
                </Text>
                <Pressable
                  onPress={() => setShowBalance((v) => !v)}
                  hitSlop={12}
                  style={s.eyeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showBalance ? "Hide balance" : "Show balance"
                  }
                >
                  <Ionicons
                    name={showBalance ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.primary}
                  />
                </Pressable>
              </View>
            )}

            <View style={s.accRow}>
              <Text style={s.accLabel}>A/c No.</Text>
              <MaskedNumber
                value={accountNumber}
                label="account number"
                style={s.accountNo}
                iconColor={colors.primary}
                iconSize={18}
              />
            </View>

            <Pressable
              onPress={() => router.push("/scan")}
              style={({ pressed }) => [s.upiStrip, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel="Open Scan and Pay"
            >
              <Ionicons name="qr-code" size={18} color={colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={s.upiLabel}>UPI ID</Text>
                <Text style={s.upi} numberOfLines={1}>
                  {user?.upiId}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.primary}
              />
            </Pressable>
          </View>
        </View>

        <Card style={s.actions}>
          <Action
            label={"Account\nDetails"}
            icon="document-text-outline"
            onPress={() => router.push("/account")}
          />
          <Action
            label={"e-Passbook"}
            icon="book-outline"
            onPress={() => router.push("/passbook")}
          />
          <Action
            label={"Pay\nNow"}
            icon="paper-plane-outline"
            onPress={() => router.push("/send")}
          />
        </Card>

        <PinLockBanner />

        <RecentContacts title="Pay again" />

        <Image
          source={require("../../../assets/images/finapp-logo.png")}
          style={s.logo}
          contentFit="contain"
          accessibilityLabel="FinApp"
        />

        <Section
          title="Recent transactions"
          action={{
            label: "View all",
            onPress: () => router.push("/passbook"),
          }}
          style={{ marginTop: 4 }}
        >
          {recent.isLoading ? (
            <ActivityIndicator style={{ marginVertical: 20 }} />
          ) : recent.isError ? (
            <Text style={s.empty}>
              Could not load transactions. Pull down to retry.
            </Text>
          ) : recent.data!.items.length === 0 ? (
            <Text style={s.empty}>
              No transactions yet. Send your first payment!
            </Text>
          ) : (
            recent.data!.items.map((t, i) => (
              <Pressable
                key={t.txnId}
                onPress={() => router.push(`/transaction/${t.txnId}`)}
                style={({ pressed }) => [
                  i > 0 && s.divider,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <TransactionItem txn={t} />
              </Pressable>
            ))
          )}
        </Section>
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
  icon: IconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [s.action, pressed && { opacity: 0.6 }]}
      onPress={onPress}
    >
      <View style={s.actionIcon}>
        <Ionicons name={icon} size={24} color="#fff" />
      </View>
      <Text style={s.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  // Purple behind the status bar; the page itself is the light surface
  safe: { flex: 1, backgroundColor: colors.primary },
  greeting: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardWrap: { paddingHorizontal: 20 },
  // White balance banner: a contrast to the purple debit card
  banner: {
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 18,
    overflow: "hidden",
    shadowColor: colors.primary,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  walletIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  accType: { color: colors.text, fontSize: 15, fontWeight: "800" },
  bank: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 1,
  },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  activeText: { color: colors.success, fontSize: 11, fontWeight: "800" },
  cardLabel: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
  },
  balance: {
    color: colors.primary,
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  eyeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  cardError: { color: colors.danger, marginTop: 8 },
  accRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  accLabel: { color: colors.muted, fontSize: 12, fontWeight: "600" },
  accountNo: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  upiStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  upiLabel: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  upi: { color: colors.primary, fontSize: 14, fontWeight: "800" },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 20,
    marginTop: 18,
    paddingVertical: 16,
  },
  action: { alignItems: "center", gap: 8, width: 90 },
  actionIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    textAlign: "center",
  },
  logo: { width: 160, height: 74, alignSelf: "center", marginTop: 18 },
  divider: { borderTopWidth: 1, borderTopColor: colors.divider },
  empty: { color: colors.muted, marginVertical: 18, textAlign: "center" },
});
