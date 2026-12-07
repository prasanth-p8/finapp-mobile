import { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Hero, Card, themed } from "../../components/themed";
import { colors } from "../../theme";
import { useRouter, useLocalSearchParams } from "expo-router";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { PinPad } from "../../components/PinPad";
import { sendMoney } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { formatINR } from "../../utils/format";

export default function Confirm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { toUpi, toName, amount, note } = useLocalSearchParams<{
    toUpi: string;
    toName: string;
    amount: string;
    note?: string;
  }>();

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const goToResult = (params: Record<string, string>) =>
    router.replace({ pathname: "/send/result", params });

  const submit = async (value: string) => {
    setError("");
    setLoading(true);
    try {
      const res = await sendMoney({
        toUpi,
        amount: Number(amount),
        note: note ?? "",
        pin: value,
      });
      qc.invalidateQueries({ queryKey: ["wallet"] });
      qc.invalidateQueries({ queryKey: ["transactions"] });
      goToResult({
        status: "success",
        txnId: res.transaction.txnId,
        amount,
        toName,
        toUpi,
        note: note ?? "",
      });
    } catch (e) {
      const status = axios.isAxiosError(e) ? e.response?.status : undefined;
      const message = getErrorMessage(e);
      if (status === 401 || status === 423) {
        // Wrong PIN or locked: stay here and let the user retry
        setError(message);
        setPin("");
      } else {
        qc.invalidateQueries({ queryKey: ["transactions"] });
        goToResult({
          status: "failed",
          reason: message,
          amount,
          toName,
          toUpi,
          note: note ?? "",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={themed.page} contentContainerStyle={{ paddingBottom: 24 }}>
      <Hero style={s.hero}>
        <Text style={themed.heroSub}>Paying {toName}</Text>
        <Text style={s.upi}>{toUpi}</Text>
        <Text style={s.amount}>
          {formatINR(Math.round(Number(amount) * 100))}
        </Text>
        {!!note && <Text style={s.note}>“{note}”</Text>}
      </Hero>

      <Card style={s.card}>
        <View style={s.enterRow}>
          <Ionicons name="lock-closed" size={16} color={colors.primary} />
          <Text style={s.enter}>
            {loading ? "Processing…" : "Enter your UPI PIN"}
          </Text>
        </View>
        {!!error && <Text style={s.error}>{error}</Text>}

        <PinPad
          value={pin}
          onChange={setPin}
          onComplete={submit}
          disabled={loading}
        />
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingBottom: 48 },
  upi: { fontSize: 13, color: "#fff", fontWeight: "600", marginTop: 2 },
  amount: { fontSize: 38, fontWeight: "800", color: "#fff", marginTop: 12 },
  note: { color: colors.primaryLight, marginTop: 4 },
  card: { marginHorizontal: 20, marginTop: -26, paddingVertical: 18 },
  enterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  enter: { fontSize: 15, fontWeight: "700", color: colors.primary },
  error: { color: colors.danger, marginTop: 8, textAlign: "center" },
});
