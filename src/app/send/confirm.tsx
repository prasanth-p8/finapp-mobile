import { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { isAxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import { PinPad } from "../../components/PinPad";
import { IconCard, ErrorBox } from "../../components/AuthLayout";
import { Hero, themed } from "../../components/themed";
import { sendMoney } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { showMessage } from "../../components/Dialog";
import { formatINR } from "../../utils/format";
import { RemoteAvatar } from "../../components/Avatar";
import { PinLockBanner } from "../../components/PinLockBanner";
import { usePinLock } from "../../hooks/usePinLock";
import { colors } from "../../theme";

export default function Confirm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { toUpi, toName, toPhoto, amount, note } = useLocalSearchParams<{
    toPhoto?: string;
    toUpi: string;
    toName: string;
    amount: string;
    note?: string;
  }>();

  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const pinLock = usePinLock(); // UPI PIN locked after 3 wrong PINs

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
        toPhoto: toPhoto ?? "",
        toUpi,
        note: note ?? "",
      });
    } catch (e) {
      const status = isAxiosError(e) ? e.response?.status : undefined;
      const message = getErrorMessage(e);
      if (status === 423) {
        // PIN locked (3 wrong tries): no point staying here. Explain,
        // then go home once the user taps OK.
        setPin("");
        await showMessage(
          "UPI PIN locked",
          `${message}.\n\nYou can also reset your UPI PIN from Profile > Security.`,
          {
            danger: true,
            icon: "lock-closed",
          },
        );
        router.replace("/");
      } else if (status === 401) {
        // Wrong PIN: stay here and let the user retry
        setError(message);
        setPin("");
      } else {
        qc.invalidateQueries({ queryKey: ["transactions"] });
        goToResult({
          status: "failed",
          reason: message,
          amount,
          toName,
          toPhoto: toPhoto ?? "",
          toUpi,
          note: note ?? "",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 24 }}
    >
      <Hero style={s.hero}>
        {/* Who you're paying: photo (or initial) in a white ring */}
        <View style={s.avatarRing}>
          <RemoteAvatar name={toName} photoUrl={toPhoto} size={56} />
        </View>
        <Text style={s.payee} numberOfLines={1}>
          Paying {toName}
        </Text>
        <Text style={themed.heroSub} numberOfLines={1}>
          {toUpi}
        </Text>
        <Text style={s.amount}>
          {formatINR(Math.round(Number(amount) * 100))}
        </Text>
        {!!note && <Text style={s.note}>“{note}”</Text>}
      </Hero>

      <IconCard
        icon="lock-closed"
        title={
          pinLock.locked
            ? "UPI PIN locked"
            : loading
              ? "Processing…"
              : "Enter your UPI PIN"
        }
        subtitle={
          pinLock.locked
            ? `Too many wrong PINs. Try again in ${pinLock.minsLeft} min, or reset your UPI PIN below.`
            : "Your PIN approves this payment. Never share it with anyone."
        }
      >
        <ErrorBox message={error} />
        {/* Keypad is off while locked; it comes back when the lock ends */}
        <View style={pinLock.locked && s.padLocked}>
          <PinPad
            value={pin}
            onChange={setPin}
            onComplete={submit}
            disabled={loading || pinLock.locked}
          />
        </View>
      </IconCard>

      {/* Shown only while the UPI PIN is locked; tap to reset it */}
      <PinLockBanner />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  padLocked: { opacity: 0.35 },
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
  avatarRing: { padding: 3, borderRadius: 40, backgroundColor: "#fff" },
  payee: { color: "#fff", fontSize: 17, fontWeight: "700", marginTop: 10 },
  amount: { fontSize: 38, fontWeight: "800", color: "#fff", marginTop: 8 },
  note: { color: colors.primaryLight, marginTop: 4 },
});
