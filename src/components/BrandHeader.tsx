import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { colors } from "../theme";

// FinApp logo + tagline shown at the top of the auth screens
export function BrandHeader({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[s.hero, compact && { marginBottom: 12 }]}>
      <Image
        source={require("../../assets/images/finapp-logo.png")}
        style={compact ? s.logoCompact : s.logo}
        contentFit="contain"
        accessibilityLabel="FinApp"
      />
      <Text style={s.tagline}>Fast, safe UPI payments</Text>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", marginBottom: 20 },
  logo: { width: 220, height: 102 },
  logoCompact: { width: 170, height: 79 },
  tagline: { fontSize: 14, color: colors.muted, marginTop: 2 },
});
