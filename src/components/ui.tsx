import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  TextInput,
  TextInputProps,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../theme";

export function Screen({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer?: React.ReactNode; // pinned below the scroll area; handles its own bottom inset
}) {
  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.bg }}
      edges={footer ? ["top", "left", "right"] : undefined}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={s.screen}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const { label, style, ...rest } = props;
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#9ca3af"
        autoCapitalize="none"
        style={[s.input, style]}
        {...rest}
      />
    </View>
  );
}

// Password input with an eye icon: hold the eye to show the password,
// release to hide it again.
export function PasswordField(
  props: Omit<TextInputProps, "secureTextEntry"> & { label: string },
) {
  const { label, style, ...rest } = props;
  const [visible, setVisible] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={s.label}>{label}</Text>
      <View style={s.passwordWrap}>
        <TextInput
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          autoCorrect={false}
          style={[s.input, s.passwordInput, style]}
          secureTextEntry={!visible}
          {...rest}
        />
        <Pressable
          onPressIn={() => setVisible(true)}
          onPressOut={() => setVisible(false)}
          hitSlop={10}
          style={s.eye}
          accessibilityRole="button"
          accessibilityLabel="Hold to show password"
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={22}
            color={visible ? colors.primary : colors.muted}
          />
        </Pressable>
      </View>
    </View>
  );
}

export function Button({
  title,
  onPress,
  loading,
  variant = "primary",
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  variant?: "primary" | "secondary";
}) {
  const secondary = variant === "secondary";
  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        s.button,
        secondary && s.buttonSecondary,
        (loading || pressed) && { opacity: 0.7 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={secondary ? colors.primary : "#fff"} />
      ) : (
        <Text style={[s.buttonText, secondary && { color: colors.primary }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  screen: { flexGrow: 1, justifyContent: "center", padding: 24 },
  label: { fontSize: 13, color: "#374151", marginBottom: 6, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    color: colors.text,
  },
  passwordWrap: { justifyContent: "center" },
  passwordInput: { paddingRight: 48 },
  eye: { position: "absolute", right: 12, padding: 4 },
  button: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 6,
  },
  buttonSecondary: { backgroundColor: colors.primarySoft },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});
