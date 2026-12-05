import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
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
    <View style={s.container}>
      <Text style={s.label}>Paying {toName}</Text>
      <Text style={s.upi}>{toUpi}</Text>
      <Text style={s.amount}>
        {formatINR(Math.round(Number(amount) * 100))}
      </Text>
      {!!note && <Text style={s.note}>“{note}”</Text>}

      <Text style={s.enter}>
        {loading ? "Processing…" : "Enter your UPI PIN"}
      </Text>
      {!!error && <Text style={s.error}>{error}</Text>}

      <PinPad
        value={pin}
        onChange={setPin}
        onComplete={submit}
        disabled={loading}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  label: { fontSize: 16, color: "#374151", marginTop: 8 },
  upi: { fontSize: 13, color: "#6b7280" },
  amount: { fontSize: 38, fontWeight: "800", color: "#111827", marginTop: 12 },
  note: { color: "#6b7280", marginTop: 4 },
  enter: { fontSize: 15, fontWeight: "600", color: "#4f46e5", marginTop: 28 },
  error: { color: "#dc2626", marginTop: 8, textAlign: "center" },
});
