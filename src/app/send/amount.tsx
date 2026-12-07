import { useState } from "react";
import { Text, ScrollView, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Field, Button } from "../../components/ui";
import { useWallet } from "../../hooks/useWallet";
import { formatINR } from "../../utils/format";
import { Avatar } from "../../components/Avatar";
import { Hero, Card, themed } from "../../components/themed";
import { colors } from "../../theme";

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
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      <Hero style={s.hero}>
        <Avatar name={toName} size={64} />
        <Text style={s.name}>Paying {toName}</Text>
        <Text style={themed.heroSub}>{toUpi}</Text>
      </Hero>

      <Card style={s.card}>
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
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingBottom: 52 },
  name: { color: "#fff", fontSize: 20, fontWeight: "800", marginTop: 10 },
  card: { marginHorizontal: 20, marginTop: -28, padding: 18 },
  amountInput: { fontSize: 28, fontWeight: "700", color: colors.primary },
  balance: {
    color: colors.muted,
    fontSize: 13,
    marginTop: -6,
    marginBottom: 16,
  },
  error: { color: colors.danger, marginBottom: 10 },
});
