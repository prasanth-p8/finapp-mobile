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
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTransactionHistory } from "../../hooks/useTransactionHistory";
import { useDebounce } from "../../hooks/useDebounce";
import { TransactionItem } from "../../components/TransactionItem";

type Filter = "sent" | "received" | undefined;

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: undefined },
  { label: "Sent", value: "sent" },
  { label: "Received", value: "received" },
];

export default function History() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>(undefined);
  const [text, setText] = useState("");
  const search = useDebounce(text.trim(), 400);

  const q = useTransactionHistory(filter, search);
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <Text style={s.title}>History</Text>

      <TextInput
        style={s.search}
        value={text}
        onChangeText={setText}
        placeholder="Search name, UPI ID or note"
        placeholderTextColor="#9ca3af"
        autoCapitalize="none"
        returnKeyType="search"
      />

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

      {q.isLoading ? (
        <ActivityIndicator style={{ marginTop: 30 }} color="#4f46e5" />
      ) : q.isError ? (
        <Text style={s.empty}>Could not load history. Pull down to retry.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(t) => t.txnId}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/transaction/${item.txnId}` as any)}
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
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#111827",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  search: {
    marginHorizontal: 20,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#111827",
  },
  chips: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    marginVertical: 14,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
  },
  chipActive: { backgroundColor: "#4f46e5" },
  chipText: { fontSize: 13, fontWeight: "600", color: "#374151" },
  chipTextActive: { color: "#fff" },
  sep: { height: 1, backgroundColor: "#f3f4f6" },
  empty: {
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
    paddingHorizontal: 20,
  },
});
