import { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { LayoutChangeEvent, StyleProp, ViewStyle } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Rect,
  Circle,
} from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

const RADIUS = 18;

// App-primary gradient card with soft decorative circles, drawn with SVG.
// Used for the debit card and the Home account banner.
export function GradientCard({
  id,
  children,
  style,
}: {
  id: string; // unique per card on screen (SVG gradient id)
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  // Android sizes a "100%" SVG before the card's final layout, so the
  // gradient came out smaller than the card. Measure the card and draw the
  // SVG at its exact pixel size instead.
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width: w, height: h } = e.nativeEvent.layout;
    setSize((old) => (old && old.w === w && old.h === h ? old : { w, h }));
  };

  return (
    <View style={[s.card, style]} onLayout={onLayout}>
      {size && (
        <Svg
          style={StyleSheet.absoluteFill}
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
        >
          <Defs>
            <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.primary} />
              <Stop offset="1" stopColor={colors.primaryDark} />
            </LinearGradient>
          </Defs>
          <Rect
            width={size.w}
            height={size.h}
            rx={RADIUS}
            fill={`url(#${id})`}
          />
          <Circle
            cx={size.w * 0.9}
            cy={size.h * 0.05}
            r={size.w * 0.3}
            fill="#fff"
            fillOpacity={0.08}
          />
          <Circle
            cx={size.w * 0.05}
            cy={size.h * 1.1}
            r={size.w * 0.36}
            fill="#fff"
            fillOpacity={0.06}
          />
        </Svg>
      )}
      {children}
    </View>
  );
}

function Chip() {
  return (
    <View style={s.chip}>
      <View style={s.chipLine} />
      <View style={[s.chipLine, { top: "62%" }]} />
      <View style={s.chipMid} />
    </View>
  );
}

// Debit card face: label, bank name, chip, number in 4 groups, holder,
// expiry and a generic network mark (not a real card network's logo).
export function DebitCardView({
  number,
  holder,
  expiry,
  showNumber,
  onToggleNumber,
}: {
  number: string; // 16 digits
  holder: string;
  expiry: string; // MM/YY
  showNumber: boolean;
  onToggleNumber: () => void;
}) {
  const groups = number.match(/\d{1,4}/g) ?? [];

  return (
    <GradientCard id="debit-card" style={s.debit}>
      <View style={s.row}>
        <View style={s.labelRow}>
          <Text style={s.label}>Debit card</Text>
          <Pressable
            onPress={onToggleNumber}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={
              showNumber ? "Hide card number" : "Show card number"
            }
          >
            <Ionicons
              name={showNumber ? "eye-off-outline" : "eye-outline"}
              size={16}
              color="#fff"
            />
          </Pressable>
        </View>
        <Text style={s.bank}>FINAPP BANK</Text>
      </View>

      <View style={s.chipRow}>
        <Chip />
        <Ionicons
          name="wifi"
          size={18}
          color="rgba(255,255,255,0.85)"
          style={{ transform: [{ rotate: "90deg" }] }}
        />
      </View>

      <View style={s.numberRow}>
        {groups.map((g, i) => (
          <Text key={i} style={s.number}>
            {showNumber || i === groups.length - 1 ? g : "••••"}
          </Text>
        ))}
      </View>

      <View style={s.bottom}>
        <View style={{ flex: 1 }}>
          <Text style={s.holder} numberOfLines={1}>
            {holder}
          </Text>
          <Text style={s.valid}>
            Valid thru <Text style={s.validDate}>{expiry}</Text>
          </Text>
        </View>
        <View style={s.network}>
          <Text style={s.networkName}>FinPay</Text>
          <Text style={s.networkSub}>DEBIT</Text>
        </View>
      </View>
    </GradientCard>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: RADIUS,
    backgroundColor: colors.primaryDark,
    padding: 18,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  // Compact card: a little wider than a real card so it stays short on phones
  debit: {
    aspectRatio: 1.75,
    maxWidth: 380,
    width: "100%",
    alignSelf: "center",
    justifyContent: "space-between",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontWeight: "600" },
  bank: { color: "#fff", fontSize: 12, fontWeight: "800", letterSpacing: 1 },
  chipRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  chip: {
    width: 34,
    height: 26,
    borderRadius: 5,
    backgroundColor: "#f5d06f",
    overflow: "hidden",
  },
  chipLine: {
    position: "absolute",
    top: "32%",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(120,80,0,0.35)",
  },
  chipMid: {
    position: "absolute",
    left: "40%",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: "rgba(120,80,0,0.35)",
  },
  numberRow: { flexDirection: "row", justifyContent: "space-between" },
  number: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1.5,
    fontVariant: ["tabular-nums"],
  },
  bottom: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  holder: { color: "#fff", fontSize: 14, fontWeight: "800", letterSpacing: 1 },
  valid: { color: "rgba(255,255,255,0.75)", fontSize: 10, marginTop: 2 },
  validDate: { color: "#fff", fontWeight: "700" },
  network: { alignItems: "flex-end" },
  networkName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    fontStyle: "italic",
  },
  networkSub: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 2,
  },
});
