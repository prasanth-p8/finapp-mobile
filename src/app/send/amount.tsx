import { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Field, Button } from "../../components/ui";
import { IconCard, ErrorBox } from "../../components/AuthLayout";
import { RemoteAvatar } from "../../components/Avatar";
import { Hero, themed } from "../../components/themed";
import { useWallet } from "../../hooks/useWallet";
import { usePinLock } from "../../hooks/usePinLock";
import { PinLockBanner } from "../../components/PinLockBanner";
import { formatINR } from "../../utils/format";
import { colors } from "../../theme";

export default function Amount() {
  const router = useRouter();
  const { toUpi, toName, toPhoto } = useLocalSearchParams<{
    toPhoto?: string; // API photo link, "" when none
    toUpi: string;
    toName: string;
  }>();
  const wallet = useWallet();
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const pinLock = usePinLock(); // UPI PIN locked after 3 wrong PINs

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
    // The PIN step would refuse it anyway, so stop here
    if (pinLock.locked) {
      return setError(
        `Your UPI PIN is locked. Try again in ${pinLock.minsLeft} min, or reset it below.`,
      );
    }
    router.push({
      pathname: "/send/confirm",
      params: { toUpi, toName, toPhoto: toPhoto ?? "", amount, note },
    });
  };

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Hero style={s.hero}>
        <Text style={themed.heroSub}>Available balance</Text>
        <Text style={s.balance}>
          {wallet.data ? formatINR(wallet.data.balance) : "—"}
        </Text>
      </Hero>

      <IconCard
        badge={
          <View style={s.avatarRing}>
            <RemoteAvatar name={toName} photoUrl={toPhoto} size={64} />
          </View>
        }
        title={`Paying ${toName}`}
        subtitle={toUpi}
      >
        <Field
          label="Amount (₹)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          style={s.amountInput}
        />
        <Field
          label="Note (optional)"
          value={note}
          onChangeText={setNote}
          maxLength={60}
          placeholder="What's it for?"
          autoCapitalize="sentences"
        />
        <ErrorBox message={error} />
        <Button title="Proceed" onPress={onContinue} />
      </IconCard>

      {/* Shown only while the UPI PIN is locked; tap to reset it */}
      <PinLockBanner />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
  balance: { color: "#fff", fontSize: 26, fontWeight: "900", marginTop: 4 },
  avatarRing: { padding: 4, borderRadius: 40, backgroundColor: "#fff" },
  amountInput: { fontSize: 28, fontWeight: "700", color: colors.primary },
});
