import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Field, Button } from "../../components/ui";
import { useWallet } from "../../hooks/useWallet";
import { formatINR } from "../../utils/format";

export default function Amount() {
  const router = useRouter();
  const { toUpi, toName } = useLocalSearchParams<{
    toUpi: string;
    toName: string;
  }>();
  const wallet = useWallet();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const onContinue = () => {
    setError("");
    const value = Number(amount);
    if (!amount || Number.isNaN(value) || value <= 0)
      return setError("Enter a valid amount");
    if (!/^\d+(\.\d{1,2})?$/.test(amount))
      return setError("Maximum 2 decimal places");
    if (value > 100000) return setError("Maximum per transaction is ₹1,00,000");
    if (wallet.data && Math.round(value * 100) > wallet.data.balance) {
      return setError("Insufficient balance");
    }
    router.push({
      pathname: "/send/confirm",
      params: { toUpi, toName, amount, note },
    });
  };

  return (
    <View style={s.container}>
      <View style={s.receiver}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{toName?.[0]?.toUpperCase()}</Text>
        </View>
        <View>
          <Text style={s.name}>{toName}</Text>
          <Text style={s.upi}>{toUpi}</Text>
        </View>
      </View>

      <Field
        label="Amount (₹)"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        placeholder="0.00"
        style={s.amountInput}
      />
      {wallet.data && (
        <Text style={s.balance}>
          Available: {formatINR(wallet.data.balance)}
        </Text>
      )}
      <Field
        label="Note (optional)"
        value={note}
        onChangeText={setNote}
        maxLength={60}
        placeholder="What's it for?"
        autoCapitalize="sentences"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Proceed" onPress={onContinue} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  receiver: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#eef2ff",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#4f46e5", fontWeight: "800", fontSize: 18 },
  name: { fontSize: 17, fontWeight: "700", color: "#111827" },
  upi: { fontSize: 13, color: "#6b7280" },
  amountInput: { fontSize: 28, fontWeight: "700" },
  balance: { color: "#6b7280", fontSize: 13, marginTop: -6, marginBottom: 16 },
  error: { color: "#dc2626", marginBottom: 10 },
});
