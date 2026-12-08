import { useState } from "react";
import { Pressable, Text, ActivityIndicator, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  contactsSupported,
  pickContactPhone,
  type PickedContact,
} from "../utils/contacts";
import { colors } from "../theme";

// "Choose from contacts" button shown under a mobile number field.
// Hidden on web, where there is no contacts picker.
export function ContactPickButton({
  onPicked,
}: {
  onPicked: (contact: PickedContact) => void;
}) {
  const [busy, setBusy] = useState(false);
  if (!contactsSupported) return null;

  const onPress = async () => {
    setBusy(true);
    try {
      const picked = await pickContactPhone();
      if (picked) onPicked(picked);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={busy}
      style={({ pressed }) => [s.btn, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel="Choose a number from your contacts"
    >
      {busy ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <Ionicons name="people" size={18} color={colors.primary} />
      )}
      <Text style={s.text}>Choose from contacts</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: -4,
    marginBottom: 14,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.primaryLight,
    backgroundColor: colors.primarySoft,
  },
  text: { color: colors.primary, fontWeight: "800", fontSize: 14 },
});
