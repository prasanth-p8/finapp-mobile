import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Image, type ImageSource } from "expo-image";
import { colors } from "../theme";
import { usePhotoSource } from "../hooks/usePhotoSource";

// Profile photo, or the capitalised first letter of the name when there is
// none (or the photo fails to load).
//  - photo:  a data URI (your own photo)
//  - source: an image to download, e.g. another user's photo with headers
export function Avatar({
  name,
  photo,
  source,
  size = 88,
}: {
  name: string | null | undefined;
  photo?: string | null;
  source?: ImageSource | null;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initial = name?.trim()?.[0]?.toUpperCase() ?? "?";
  const box = { width: size, height: size, borderRadius: size / 2 };
  const image = source ?? (photo ? { uri: photo } : null);

  if (image && !failed) {
    return (
      <Image
        source={image}
        style={[box, s.border, s.fallback]}
        contentFit="cover"
        cachePolicy="memory-disk"
        transition={150}
        onError={() => setFailed(true)}
        accessibilityLabel="Profile photo"
      />
    );
  }
  return (
    <View
      style={[box, s.border, s.fallback]}
      accessibilityLabel={`${initial} avatar`}
    >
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

// Another user's avatar from a photo link the API returned
// (e.g. counterpartyPhotoUrl); shows their initial when there's no photo.
export function RemoteAvatar({
  name,
  photoUrl,
  size,
}: {
  name: string | null | undefined;
  photoUrl: string | null | undefined;
  size?: number;
}) {
  const source = usePhotoSource(photoUrl);
  return <Avatar name={name} source={source} size={size} />;
}
