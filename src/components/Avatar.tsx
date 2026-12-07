import { View, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { colors } from "../theme";

// Profile photo, or the capitalised first letter of the name when there is none
export function Avatar({
  name,
  photo,
  size = 88,
}: {
  name: string | null | undefined;
  photo?: string | null;
  size?: number;
}) {
  const initial = name?.trim()?.[0]?.toUpperCase() ?? "?";
  const box = { width: size, height: size, borderRadius: size / 2 };

  if (photo) {
    return (
      <Image
        source={{ uri: photo }}
        style={[box, s.border]}
        contentFit="cover"
        accessibilityLabel="Profile photo"
      />
    );
  }
  return (
    <View style={[box, s.border, s.fallback]} accessibilityLabel={`${initial} avatar`}>
      <Text style={[s.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  border: { borderWidth: 3, borderColor: "#fff" },
  fallback: {
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { color: colors.primary, fontWeight: "800" },
});
