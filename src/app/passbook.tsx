import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTransactionHistory } from "../hooks/useTransactionHistory";
import { useDebounce } from "../hooks/useDebounce";
import { TransactionItem } from "../components/TransactionItem";
import { IconCard } from "../components/AuthLayout";
import { PinLockBanner } from "../components/PinLockBanner";
import { Hero, themed } from "../components/themed";
import { colors } from "../theme";

type Filter = "sent" | "received" | undefined;

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: undefined },
  { label: "Sent", value: "sent" },
  { label: "Received", value: "received" },
];

// e-Passbook: full transaction history, opened from Home. The purple hero
// (search + filters) and the card's top scroll with the list; the rows
// join into one white card under the overlapping header.
export default function Passbook() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(undefined);
  const [text, setText] = useState("");
  const search = useDebounce(text.trim(), 400);

  const q = useTransactionHistory(filter, search);
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  const subtitle =
    filter === "sent"
      ? "Payments you sent"
      : filter === "received"
        ? "Money you received"
        : "All your FinApp payments in one place";

  return (
    <FlatList
      style={themed.page}
      data={items}
      keyExtractor={(t) => t.txnId}
      contentContainerStyle={{ paddingBottom: 30 }}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <>
          <Hero style={s.hero}>
            {/* Shown only while the UPI PIN is locked; tap to reset it */}
            <PinLockBanner style={s.lockBanner} />
            <View style={s.searchBox}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                style={s.search}
                value={text}
                onChangeText={setText}
                placeholder="Search name, UPI ID or note"
                placeholderTextColor="#9ca3af"
                autoCapitalize="none"
                returnKeyType="search"
              />
            </View>

            <View style={s.chips}>
              {FILTERS.map((f) => {
                const active = f.value === filter;
                return (
                  <Pressable
                    key={f.label}
                    onPress={() => setFilter(f.value)}
                    style={[s.chip, active && s.chipActive]}
                  >
                    <Text style={[s.chipText, active && s.chipTextActive]}>
                      {f.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Hero>

          {/* Top of the card; the rows below continue it */}
          <IconCard
            icon="book"
            title="e-Passbook"
            subtitle={subtitle}
            style={s.cardTop}
          />
        </>
      }
      renderItem={({ item, index }) => (
        <Pressable
          onPress={() => router.push(`/transaction/${item.txnId}`)}
          style={({ pressed }) => [
            s.item,
            index > 0 && s.sep,
            index === items.length - 1 && s.itemLast,
            pressed && { opacity: 0.6 },
          ]}
        >
          <TransactionItem txn={item} />
        </Pressable>
      )}
      onEndReached={() => {
        if (q.hasNextPage && !q.isFetchingNextPage) q.fetchNextPage();
      }}
      onEndReachedThreshold={0.4}
      refreshing={q.isRefetching && !q.isFetchingNextPage}
      onRefresh={() => q.refetch()}
      ListEmptyComponent={
        <View style={[s.item, s.itemLast, s.emptyBox]}>
          {q.isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : q.isError ? (
            <Pressable onPress={() => q.refetch()}>
              <Text style={s.errorText}>
                Could not load passbook. Tap to retry.
              </Text>
            </Pressable>
          ) : (
            <Text style={s.empty}>
              {search || filter
                ? "No matching transactions."
                : "No transactions yet."}
            </Text>
          )}
        </View>
      }
      ListFooterComponent={
        q.isFetchingNextPage ? (
          <ActivityIndicator style={{ margin: 16 }} color={colors.primary} />
        ) : undefined
      }
    />
  );
}

const s = StyleSheet.create({
  hero: { paddingTop: 8, paddingBottom: 88 },
  lockBanner: { marginHorizontal: 0, marginTop: 4, marginBottom: 14 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  search: { flex: 1, paddingVertical: 12, fontSize: 15, color: colors.text },
  chips: { flexDirection: "row", gap: 8, marginTop: 14 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  chipActive: { backgroundColor: "#fff" },
  chipText: { fontSize: 13, fontWeight: "700", color: "#fff" },
  chipTextActive: { color: colors.primary },
  // Square bottom and no shadow, so it joins the rows below
  cardTop: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingBottom: 12,
    shadowOpacity: 0,
    elevation: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  item: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    paddingHorizontal: 14,
  },
  sep: { borderTopWidth: 1, borderTopColor: colors.divider },
  itemLast: { borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  emptyBox: { paddingVertical: 32, alignItems: "center" },
  empty: { color: colors.muted, textAlign: "center" },
  errorText: { color: colors.danger, textAlign: "center" },
});
