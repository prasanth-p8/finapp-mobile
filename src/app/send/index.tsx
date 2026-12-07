import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Field, Button } from "../../components/ui";
import { lookupUpi } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";
import { Ionicons } from "@expo/vector-icons";
import { Hero, Card, themed } from "../../components/themed";
import { colors } from "../../theme";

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
    <View style={themed.page}>
      <Hero style={s.hero}>
        <View style={s.icon}>
          <Ionicons name="paper-plane" size={26} color={colors.primary} />
        </View>
        <Text style={themed.heroTitle}>Who do you want to pay?</Text>
        <Text style={themed.heroSub}>Enter the receiver&apos;s UPI ID</Text>
      </Hero>
      <Card style={s.card}>
        <Field
          label="Receiver UPI ID"
          value={upi}
          onChangeText={setUpi}
          placeholder="name@finapp"
          keyboardType="email-address"
        />
        {!!error && <Text style={s.error}>{error}</Text>}
        <Button title="Continue" onPress={onContinue} loading={loading} />
      </Card>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingBottom: 52 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  card: { marginHorizontal: 20, marginTop: -28, padding: 18 },
  error: { color: colors.danger, marginBottom: 10 },
});
