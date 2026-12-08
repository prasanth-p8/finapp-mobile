import { View, Text, ScrollView, Platform, StyleSheet } from "react-native";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { IconCard } from "../components/AuthLayout";
import { Hero, Section, InfoRow, themed } from "../components/themed";
import { useSupportInfo } from "../api/support";
import { colors } from "../theme";

// About: company details (address and contacts come from the server's
// support info, so they stay in sync with "Reach us") and app version.
export default function About() {
  const support = useSupportInfo();
  const config = Constants.expoConfig;

  const version = config?.version ?? "1.0.0";
  const build =
    Platform.OS === "android"
      ? config?.android?.versionCode?.toString()
      : Platform.OS === "ios"
        ? config?.ios?.buildNumber
        : undefined;
  const platform =
    Platform.OS === "android"
      ? `Android ${Platform.Version}`
      : Platform.OS === "ios"
        ? `iOS ${Platform.Version}`
        : "Web";

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <Hero style={s.hero}>
        <View style={s.logoBox}>
          <Image
            source={require("../../assets/images/finapp-logo.png")}
            style={s.logo}
            contentFit="contain"
            accessibilityLabel="FinApp"
          />
        </View>
        <Text style={s.tagline}>Fast, safe UPI payments</Text>
      </Hero>

      <IconCard
        icon="information-circle"
        title={config?.name ?? "FinApp"}
        subtitle={`Version ${version}`}
      >
        <Text style={s.about}>
          FinApp is a digital savings account and UPI payments app. Open an
          account in minutes, check your balance, pay anyone by UPI ID or QR
          code, and keep every transaction in your e-Passbook.
        </Text>
      </IconCard>

      <Section title="Company">
        <InfoRow icon="business-outline" label="Company" value="FinApp" />
        <InfoRow
          icon="location-outline"
          label="Head office"
          value={support.contact.address}
        />
        <InfoRow
          icon="call-outline"
          label="Customer care"
          value={support.contact.phone}
        />
        <InfoRow
          icon="mail-outline"
          label="Email"
          value={support.contact.email}
          last
        />
      </Section>

      <Section title="App">
        <InfoRow icon="pricetag-outline" label="App version" value={version} />
        {!!build && (
          <InfoRow icon="construct-outline" label="Build" value={build} />
        )}
        <InfoRow
          icon="phone-portrait-outline"
          label="Platform"
          value={platform}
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
          FinApp is a demo project. It is not a licensed bank and does not move
          real money.
        </Text>
      </View>

      <Text style={s.copy}>
        © {new Date().getFullYear()} FinApp. All rights reserved.
      </Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 20, paddingBottom: 72 },
  logoBox: {
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  logo: { width: 150, height: 70 },
  tagline: {
    color: colors.primaryLight,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 12,
  },
  about: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },
  note: {
    flexDirection: "row",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 22,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  noteText: { flex: 1, color: colors.primary, fontSize: 12, lineHeight: 18 },
  copy: {
    color: colors.muted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 18,
  },
});
