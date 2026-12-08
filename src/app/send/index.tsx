import { useState } from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Field, Button } from "../../components/ui";
import { ContactPickButton } from "../../components/ContactPickButton";
import { PinLockBanner } from "../../components/PinLockBanner";
import { RecentContacts } from "../../components/RecentContacts";
import { IconCard, ErrorBox } from "../../components/AuthLayout";
import { Hero, themed } from "../../components/themed";
import type { IconName } from "../../components/themed";
import { lookupUpi, lookupPhone, type Receiver } from "../../api/wallet";
import { getErrorMessage } from "../../api/client";
import { useAuthStore } from "../../store/auth";
import { colors } from "../../theme";

type Mode = "phone" | "upi";

// Pay by registered mobile number or by UPI ID. Either way we look up the
// receiver, show their name, and the payment goes to their UPI ID.
export default function SendMoney() {
  const router = useRouter();
  const me = useAuthStore((s) => s.user);
  const [mode, setMode] = useState<Mode>("phone");
  const [phone, setPhone] = useState("");
  const [upi, setUpi] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
  };

  const onContinue = async () => {
    setError("");
    let find: () => Promise<Receiver>;
    if (mode === "phone") {
      let digits = phone.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91"))
        digits = digits.slice(2);
      if (digits.length === 11 && digits.startsWith("0"))
        digits = digits.slice(1);
      if (!/^\d{10}$/.test(digits))
        return setError("Enter a valid 10-digit mobile number");
      if (digits === me?.phone)
        return setError("You cannot send money to yourself");
      find = () => lookupPhone(digits);
    } else {
      const id = upi.trim().toLowerCase();
      if (!id.includes("@"))
        return setError("Enter a valid UPI ID, e.g. ravi@finapp");
      if (id === me?.upiId)
        return setError("You cannot send money to yourself");
      find = () => lookupUpi(id);
    }
    setLoading(true);
    try {
      const receiver = await find();
      router.push({
        pathname: "/send/amount",
        params: {
          toUpi: receiver.upiId,
          toName: receiver.name,
          toPhoto: receiver.photoUrl ?? "",
        },
      });
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <Hero style={s.hero}>
        <Text style={themed.heroTitle}>Pay anyone on UPI</Text>
        <Text style={themed.heroSub}>Money reaches them instantly</Text>
        <View style={s.tabs}>
          <Segment
            label="Mobile number"
            icon="call-outline"
            active={mode === "phone"}
            onPress={() => switchMode("phone")}
          />
          <Segment
            label="UPI ID"
            icon="at-outline"
            active={mode === "upi"}
            onPress={() => switchMode("upi")}
          />
        </View>
      </Hero>

      <IconCard
        icon="paper-plane"
        title="Who do you want to pay?"
        subtitle={
          mode === "phone"
            ? "Enter the mobile number registered with FinApp"
            : "Enter the receiver's UPI ID"
        }
      >
        {mode === "phone" ? (
          <>
            <Field
              key="phone"
              label="Receiver mobile number"
              value={phone}
              onChangeText={setPhone}
              placeholder="9876543210"
              keyboardType="phone-pad"
              maxLength={14}
              onSubmitEditing={onContinue}
            />
            <ContactPickButton
              onPicked={(c) => {
                setPhone(c.phone);
                setError("");
              }}
            />
          </>
        ) : (
          <Field
            key="upi"
            label="Receiver UPI ID"
            value={upi}
            onChangeText={setUpi}
            placeholder="name@finapp"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={onContinue}
          />
        )}
        <ErrorBox message={error} />
        <Button title="Continue" onPress={onContinue} loading={loading} />
      </IconCard>

      {/* Shown only while the UPI PIN is locked */}
      <PinLockBanner />

      <RecentContacts />

      <View style={s.tip}>
        <Ionicons name="shield-checkmark" size={16} color={colors.primary} />
        <Text style={s.tipText}>
          We show the receiver&apos;s name before you pay, so you can check it
          is the right person.
        </Text>
      </View>
    </ScrollView>
  );
}

function Segment({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: IconName;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.seg, active && s.segActive]}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <Ionicons
        name={icon}
        size={16}
        color={active ? colors.primary : "#fff"}
      />
      <Text style={[s.segText, active && s.segTextActive]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    alignSelf: "stretch",
    marginTop: 16,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 14,
    padding: 4,
  },
  seg: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  segActive: { backgroundColor: "#fff" },
  segText: { fontWeight: "700", color: "#fff" },
  segTextActive: { color: colors.primary },
  hero: {
    marginBottom: 20,
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 72,
  },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  tipText: { flex: 1, color: colors.primary, fontSize: 12, lineHeight: 18 },
});
