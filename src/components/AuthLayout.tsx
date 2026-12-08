import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Hero, Card, themed } from "./themed";
import type { IconName } from "./themed";
import { LoginFooter } from "./LoginFooter";
import { colors } from "../theme";

// Shared purple layout for the auth screens (login, register, forgot
// password, set/reset PIN, and the first-time set-pin screen): logo in the purple header, a white form card
// with a round icon overlapping it, links below and the support footer.
export function AuthLayout({
  icon,
  title,
  subtitle,
  children,
  below,
  compact,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  children: React.ReactNode; // form content inside the card
  below?: React.ReactNode; // links under the card
  compact?: boolean; // smaller logo for longer forms
}) {
  return (
    // Purple behind the status bar; the page itself is the light surface
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={themed.page}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={themed.page}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Hero style={[s.hero, compact && { paddingTop: 18 }]}>
            <View style={s.logoBox}>
              <Image
                source={require("../../assets/images/finapp-logo.png")}
                style={compact ? s.logoCompact : s.logo}
                contentFit="contain"
                accessibilityLabel="FinApp"
              />
            </View>
            <Text style={s.tagline}>Fast, safe UPI payments</Text>
          </Hero>

          <IconCard icon={icon} title={title} subtitle={subtitle}>
            {children}
          </IconCard>

          {!!below && <View style={s.below}>{below}</View>}
        </ScrollView>
        <LoginFooter />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// White card that overlaps the Hero, with a round badge on its top edge
// (an icon, or any custom node such as an Avatar), a title and subtitle.
export function IconCard({
  icon,
  badge,
  title,
  subtitle,
  children,
  style,
}: {
  icon?: IconName;
  badge?: React.ReactNode;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Card style={[s.card, style]}>
      <View style={s.badgeSlot}>
        {badge ?? (
          <View style={s.avatar}>
            <Ionicons name={icon ?? "ellipse"} size={34} color="#fff" />
          </View>
        )}
      </View>
      <Text style={s.title}>{title}</Text>
      {!!subtitle && <Text style={s.sub}>{subtitle}</Text>}
      {!!children && <View style={{ marginTop: 20 }}>{children}</View>}
    </Card>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <View style={s.errorBox}>
      <Ionicons name="alert-circle" size={16} color={colors.danger} />
      <Text style={s.error}>{message}</Text>
    </View>
  );
}

export function InfoBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <View style={s.infoBox}>
      <Ionicons name="information-circle" size={16} color={colors.primary} />
      <Text style={s.info}>{message}</Text>
    </View>
  );
}

// Shared link styles for the auth screens
export const authLinks = StyleSheet.create({
  link: { color: colors.muted, fontWeight: "600", textAlign: "center" },
  strong: { color: colors.primary, fontWeight: "800" },
  inCard: {
    color: colors.primary,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 16,
  },
  forgot: {
    color: colors.primary,
    fontWeight: "700",
    alignSelf: "flex-end",
    marginTop: -6,
    marginBottom: 14,
  },
  pill: {
    backgroundColor: colors.primarySoft,
    color: colors.primary,
    fontWeight: "800",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 8,
    overflow: "hidden",
  },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: { alignItems: "center", paddingTop: 28, paddingBottom: 72 },
  // The logo artwork has a white background, so frame it in a white tile
  logoBox: {
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  logo: { width: 170, height: 79 },
  logoCompact: { width: 130, height: 60 },
  tagline: {
    color: colors.primaryLight,
    fontSize: 14,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  card: {
    marginHorizontal: 20,
    marginTop: -44,
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
  },
  // Centred on the card's top edge; badges are 72px tall
  badgeSlot: {
    position: "absolute",
    top: -36,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  sub: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    marginTop: 4,
    textAlign: "center",
  },
  below: { alignItems: "center", gap: 14, marginTop: 20 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.dangerSoft,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  error: { flex: 1, color: colors.danger, fontSize: 13 },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },
  info: { flex: 1, color: colors.primary, fontSize: 13, fontWeight: "700" },
});
