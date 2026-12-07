import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAccount } from "../../hooks/useAccount";
import { MaskedNumber } from "../../components/MaskedNumber";
import { DebitCardView } from "../../components/DebitCardView";
import { Hero, Section, InfoRow, themed } from "../../components/themed";
import { colors } from "../../theme";

export default function DebitCard() {
  const q = useAccount();
  const [showNumber, setShowNumber] = useState(false);

  // Hide the card number again whenever the tab is reopened
  useFocusEffect(useCallback(() => setShowNumber(false), []));

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={q.isRefetching}
          onRefresh={() => {
            q.refetch();
          }}
        />
      }
    >
      <Hero style={{ paddingBottom: 76 }}>
        <Text style={themed.heroSub}>
          Virtual card linked to your savings account
        </Text>
      </Hero>

      {q.isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      ) : q.isError || !q.data ? (
        <Pressable onPress={() => q.refetch()}>
          <Text style={s.error}>Could not load your card. Tap to retry.</Text>
        </Pressable>
      ) : (
        <>
          <View style={{ marginTop: -64, paddingHorizontal: 20 }}>
            <DebitCardView
              number={q.data.debitCard.number}
              holder={q.data.debitCard.holder}
              expiry={q.data.debitCard.expiry}
              showNumber={showNumber}
              onToggleNumber={() => setShowNumber((v) => !v)}
            />
          </View>

          <Section title="Card details">
            <InfoRow
              icon="link-outline"
              label="Linked account"
              value={
                <MaskedNumber
                  value={q.data.accountNumber}
                  label="linked account number"
                  style={s.value}
                  iconColor={colors.primary}
                  iconSize={18}
                />
              }
            />
            <InfoRow
              icon="card-outline"
              label="Card type"
              value="Virtual debit card"
            />
            <InfoRow
              icon="checkmark-circle-outline"
              label="Status"
              value={
                <Text style={[s.value, { color: colors.success }]}>Active</Text>
              }
              tint={colors.success}
              last
            />
          </Section>

          <View style={s.note}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={s.noteText}>
              Demo card for display only. It cannot be used for real payments.
            </Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  error: { color: colors.danger, textAlign: "center", marginTop: 40 },
  value: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 2 },
  note: {
    flexDirection: "row",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  noteText: { flex: 1, color: colors.primary, fontSize: 12, lineHeight: 18 },
});
