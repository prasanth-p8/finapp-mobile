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
import { useTransactionHistory } from "../hooks/useTransactionHistory";
import { useDebounce } from "../hooks/useDebounce";
import { TransactionItem } from "../components/TransactionItem";
import { Ionicons } from "@expo/vector-icons";
import { Hero } from "../components/themed";
import { colors } from "../theme";

type Filter = "sent" | "received" | undefined;

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: undefined },
  { label: "Sent", value: "sent" },
  { label: "Received", value: "received" },
];

// e-Passbook: full transaction history, opened from Home
export default function Passbook() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(undefined);
  const [text, setText] = useState("");
  const search = useDebounce(text.trim(), 400);

  const q = useTransactionHistory(filter, search);
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <View style={s.safe}>
      <Hero style={{ paddingTop: 8, paddingBottom: 20 }}>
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

      {q.isLoading ? (
        <ActivityIndicator style={{ marginTop: 30 }} color={colors.primary} />
      ) : q.isError ? (
        <Pressable onPress={() => q.refetch()}>
          <Text style={s.empty}>Could not load passbook. Tap to retry.</Text>
        </Pressable>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(t) => t.txnId}
          contentContainerStyle={{ padding: 20, paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <Pressable
              onPress={() => router.push(`/transaction/${item.txnId}`)}
              style={({ pressed }) => [
                s.item,
                index === 0 && s.itemFirst,
                index === items.length - 1 && s.itemLast,
                pressed && { opacity: 0.6 },
              ]}
            >
              <TransactionItem txn={item} />
            </Pressable>
          )}
          ItemSeparatorComponent={() => <View style={s.sep} />}
          onEndReached={() => {
            if (q.hasNextPage && !q.isFetchingNextPage) q.fetchNextPage();
          }}
          onEndReachedThreshold={0.4}
          refreshing={q.isRefetching && !q.isFetchingNextPage}
          onRefresh={() => q.refetch()}
          ListEmptyComponent={
            <Text style={s.empty}>
              {search || filter
                ? "No matching transactions."
                : "No transactions yet."}
            </Text>
          }
          ListFooterComponent={
            q.isFetchingNextPage ? (
              <ActivityIndicator style={{ margin: 16 }} />
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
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
  // List rows join into one white rounded card
  item: { backgroundColor: "#fff", paddingHorizontal: 14 },
  itemFirst: { borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  itemLast: { borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  sep: { height: 1, backgroundColor: colors.divider },
  empty: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
    paddingHorizontal: 20,
  },
});
