import { useCallback, useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { StyleProp, TextStyle } from "react-native";
import { useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { groupDigits, maskDigits } from "../utils/format";

// Shows only the last 4 digits ("XXXX XXXX 9012") with an eye icon to reveal
// the full number. Hides again whenever the screen comes back into view.
export function MaskedNumber({
  value,
  label,
  style,
  iconColor = "#6b7280",
  iconSize = 20,
}: {
  value: string | null | undefined;
  label: string; // for screen readers, e.g. "account number"
  style?: StyleProp<TextStyle>;
  iconColor?: string;
  iconSize?: number;
}) {
  const [visible, setVisible] = useState(false);
  useFocusEffect(useCallback(() => setVisible(false), []));

  if (!value) return <Text style={style}>—</Text>;

  return (
    <View style={s.row}>
      <Text style={style} selectable={visible}>
        {visible ? groupDigits(value) : maskDigits(value)}
      </Text>
      <Pressable
        onPress={() => setVisible((v) => !v)}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel={visible ? `Hide ${label}` : `Show ${label}`}
      >
        <Ionicons
          name={visible ? "eye-off-outline" : "eye-outline"}
          size={iconSize}
          color={iconColor}
        />
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
});
