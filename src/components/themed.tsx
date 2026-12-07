// Shared building blocks for the purple FinApp look (see Account Details):
// a curved purple <Hero> at the top, then white <Section> cards of <InfoRow>s
// on the light `colors.surface` background.
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";

export type IconName = React.ComponentProps<typeof Ionicons>["name"];

export function Hero({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[s.hero, style]}>{children}</View>;
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Section({
  title,
  action,
  children,
  style,
}: {
  title?: string;
  action?: { label: string; onPress: () => void };
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.section, style]}>
      {(!!title || !!action) && (
        <View style={s.sectionHead}>
          {!!title && <Text style={s.sectionTitle}>{title}</Text>}
          {!!action && (
            <Pressable onPress={action.onPress} hitSlop={8}>
              <Text style={s.sectionAction}>{action.label}</Text>
            </Pressable>
          )}
        </View>
      )}
      <Card>{children}</Card>
    </View>
  );
}

export function InfoRow({
  icon,
  label,
  value,
  last,
  onPress,
  right,
  tint = colors.primary,
}: {
  icon: IconName;
  label: string;
  value?: React.ReactNode;
  last?: boolean;
  onPress?: () => void;
  right?: React.ReactNode; // e.g. a Switch; defaults to a chevron when pressable
  tint?: string;
}) {
  const body = (
    <>
      <View style={[s.rowIcon, { backgroundColor: `${tint}14` }]}>
        <Ionicons name={icon} size={18} color={tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={value === undefined ? s.rowTitle : s.label}>{label}</Text>
        {typeof value === "string" ? (
          <Text style={s.value} selectable={!onPress}>
            {value}
          </Text>
        ) : (
          value
        )}
      </View>
      {right ??
        (onPress && (
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        ))}
    </>
  );

  return onPress ? (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        s.row,
        !last && s.rowBorder,
        pressed && { opacity: 0.6 },
      ]}
    >
      {body}
    </Pressable>
  ) : (
    <View style={[s.row, !last && s.rowBorder]}>{body}</View>
  );
}

// Round status badge used on payment result and transaction details
export function StatusBadge({ ok, size = 80 }: { ok: boolean; size?: number }) {
  return (
    <View
      style={[
        s.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: ok ? colors.successSoft : colors.dangerSoft,
        },
      ]}
    >
      <Ionicons
        name={ok ? "checkmark" : "close"}
        size={size * 0.5}
        color={ok ? colors.success : colors.danger}
      />
    </View>
  );
}

export const themed = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.surface },
  heroTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  heroSub: { color: colors.primaryLight, fontSize: 13, marginTop: 4 },
  // Pulls the first card up so it overlaps the bottom of the Hero
  overlap: { marginTop: -28 },
});

const s = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  card: {
    backgroundColor: colors.bg,
    borderRadius: 18,
    paddingHorizontal: 14,
    shadowColor: colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  section: { paddingHorizontal: 20, marginTop: 22 },
  sectionHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionAction: { fontSize: 13, fontWeight: "700", color: colors.primary },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.divider },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
  label: { color: colors.muted, fontSize: 12 },
  value: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 2 },
  badge: { alignItems: "center", justifyContent: "center" },
});
