// App-styled popup that works on Android, iOS and web.
// (React Native's Alert.alert does nothing on web, so buttons that relied
// on it, like Log out, appeared broken in the browser.)
//
//   if (await confirm({ title: "Log out?" })) signOut();
//   showMessage("Saved", "Your PIN was updated");
//   const pick = await choose("Photo", [{ key: "new", text: "Choose" }, ...]);
//
// <DialogHost /> is mounted once in the root layout.
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { create } from "zustand";
import type { IconName } from "./themed";
import { colors } from "../theme";

type ButtonStyle = "primary" | "cancel" | "destructive";
type DialogButton = { key: string; text: string; style?: ButtonStyle };

type Dialog = {
  title: string;
  message?: string;
  icon?: IconName;
  danger?: boolean;
  buttons: DialogButton[];
  resolve: (key: string | null) => void; // null = dismissed
};

const useDialogStore = create<{ dialog: Dialog | null; queue: Dialog[] }>(
  () => ({ dialog: null, queue: [] }),
);

function open(d: Omit<Dialog, "resolve">) {
  return new Promise<string | null>((resolve) => {
    const item = { ...d, resolve };
    const { dialog, queue } = useDialogStore.getState();
    if (dialog) useDialogStore.setState({ queue: [...queue, item] });
    else useDialogStore.setState({ dialog: item });
  });
}

function close(key: string | null) {
  const { dialog, queue } = useDialogStore.getState();
  dialog?.resolve(key);
  const [next, ...rest] = queue;
  useDialogStore.setState({ dialog: next ?? null, queue: rest });
}

// Yes / No question; resolves true when confirmed
export const confirm = (o: {
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  icon?: IconName;
}) =>
  open({
    title: o.title,
    message: o.message,
    icon: o.icon,
    danger: o.destructive,
    buttons: [
      { key: "cancel", text: o.cancelText ?? "No", style: "cancel" },
      {
        key: "ok",
        text: o.confirmText ?? "Yes",
        style: o.destructive ? "destructive" : "primary",
      },
    ],
  }).then((k) => k === "ok");

// Information with a single OK button
export const showMessage = (
  title: string,
  message?: string,
  options?: { icon?: IconName; danger?: boolean },
) =>
  open({
    title,
    message,
    ...options,
    buttons: [
      {
        key: "ok",
        text: "OK",
        style: options?.danger ? "destructive" : "primary",
      },
    ],
  }).then(() => undefined);

// Several choices (stacked); resolves the chosen key, or null if dismissed
export const choose = (
  title: string,
  buttons: DialogButton[],
  options?: { message?: string; icon?: IconName },
) => open({ title, buttons, ...options });

export function DialogHost() {
  const dialog = useDialogStore((s) => s.dialog);
  if (!dialog) return null;

  const danger = !!dialog.danger;
  const icon: IconName =
    dialog.icon ?? (danger ? "alert-circle" : "information-circle");
  const tint = danger ? colors.danger : colors.primary;
  const stacked = dialog.buttons.length > 2;

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={() => close(null)} // Android back button
    >
      <View style={s.backdrop}>
        <View style={s.card} accessibilityRole="alert">
          <View
            style={[
              s.icon,
              {
                backgroundColor: danger
                  ? colors.dangerSoft
                  : colors.primarySoft,
              },
            ]}
          >
            <Ionicons name={icon} size={30} color={tint} />
          </View>
          <Text style={s.title}>{dialog.title}</Text>
          {!!dialog.message && <Text style={s.message}>{dialog.message}</Text>}

          <View style={[s.buttons, stacked && s.stacked]}>
            {dialog.buttons.map((b) => {
              const look =
                b.style === "cancel"
                  ? { bg: colors.primarySoft, fg: colors.primary }
                  : b.style === "destructive"
                    ? { bg: colors.danger, fg: "#fff" }
                    : { bg: colors.primary, fg: "#fff" };
              return (
                <Pressable
                  key={b.key}
                  onPress={() => close(b.key)}
                  style={({ pressed }) => [
                    s.btn,
                    !stacked && { flex: 1 },
                    { backgroundColor: look.bg },
                    pressed && { opacity: 0.8 },
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={[s.btnText, { color: look.fg }]}>{b.text}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(17,24,39,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#fff",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
  },
  icon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
    textAlign: "center",
    marginTop: 6,
  },
  buttons: { flexDirection: "row", gap: 10, marginTop: 20, width: "100%" },
  stacked: { flexDirection: "column" }, // buttons in the order given
  btn: { paddingVertical: 13, borderRadius: 14, alignItems: "center" },
  btnText: { fontWeight: "800", fontSize: 15 },
});
