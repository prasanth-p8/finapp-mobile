import { View, Text, Pressable, StyleSheet } from "react-native";

type Props = {
  value: string;
  onChange: (v: string) => void;
  onComplete: (v: string) => void;
  length?: number;
  disabled?: boolean;
};

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

export function PinPad({
  value,
  onChange,
  onComplete,
  length = 4,
  disabled,
}: Props) {
  const press = (k: string) => {
    if (disabled || !k) return;
    if (k === "⌫") return onChange(value.slice(0, -1));
    if (value.length >= length) return;
    const next = value + k;
    onChange(next);
    if (next.length === length) onComplete(next);
  };

  return (
    <View>
      <View style={s.dots}>
        {Array.from({ length }).map((_, i) => (
          <View key={i} style={[s.dot, i < value.length && s.dotFilled]} />
        ))}
      </View>
      <View style={s.grid}>
        {KEYS.map((k, i) => (
          <Pressable
            key={i}
            style={({ pressed }) => [
              s.key,
              pressed && k !== "" && { backgroundColor: "#eef2ff" },
            ]}
            onPress={() => press(k)}
          >
            <Text style={s.keyText}>{k}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginVertical: 24,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#4f46e5",
  },
  dotFilled: { backgroundColor: "#4f46e5" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    maxWidth: 288, // fits narrow phones inside a padded card
    alignSelf: "center",
  },
  key: {
    width: "33.333%",
    height: 72,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 36,
  },
  keyText: { fontSize: 26, fontWeight: "600", color: "#111827" },
});
