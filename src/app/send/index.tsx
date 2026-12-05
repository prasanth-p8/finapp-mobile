import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Field, Button } from "../../components/ui";
import { lookupUpi } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";

export default function SendMoney() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user);
  const [upi, setUpi] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onContinue = async () => {
    setError("");
    const id = upi.trim().toLowerCase();
    if (!id.includes("@"))
      return setError("Enter a valid UPI ID, e.g. ravi@finapp");
    if (id === me?.upiId) return setError("You cannot send money to yourself");
    setLoading(true);
    try {
      const receiver = await lookupUpi(id);
      router.push({
        pathname: "/send/amount",
        params: { toUpi: receiver.upiId, toName: receiver.name },
      });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.sub}>Who do you want to pay?</Text>
      <Field
        label="Receiver UPI ID"
        value={upi}
        onChangeText={setUpi}
        placeholder="name@finapp"
        keyboardType="email-address"
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Continue" onPress={onContinue} loading={loading} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: "#fff" },
  sub: { fontSize: 16, color: "#374151", marginBottom: 18 },
  error: { color: "#dc2626", marginBottom: 10 },
});
