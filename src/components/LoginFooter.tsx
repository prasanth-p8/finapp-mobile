import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  Modal,
  StyleSheet,
  Linking,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSupportInfo } from "../api/support";
import { colors } from "../theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];
type Sheet = "reach" | "tips" | null;

// "Reach us" (bottom left) and "Do's & Don'ts" (bottom right) for the login screen
export function LoginFooter() {
  const [open, setOpen] = useState<Sheet>(null);
  const insets = useSafeAreaInsets();
  const info = useSupportInfo();
  const { contact } = info;

  return (
    <>
      <View style={[s.footer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <FooterButton
          icon="headset-outline"
          label="Reach us"
          onPress={() => setOpen("reach")}
        />
        <FooterButton
          icon="shield-checkmark-outline"
          label="Do's & Don'ts"
          onPress={() => setOpen("tips")}
        />
      </View>

      <Modal
        visible={open !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(null)}
      >
        <Pressable style={s.backdrop} onPress={() => setOpen(null)} />
        <View style={[s.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={s.handle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>
              {open === "reach" ? "Reach us" : "Do's & Don'ts"}
            </Text>
            <Pressable onPress={() => setOpen(null)} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.muted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {open === "reach" ? (
              <>
                <ContactRow
                  icon="logo-whatsapp"
                  tint="#16a34a"
                  title="WhatsApp"
                  value={`+${contact.whatsapp}`}
                  onPress={() =>
                    Linking.openURL(`https://wa.me/${contact.whatsapp}`)
                  }
                />
                <ContactRow
                  icon="call-outline"
                  tint={colors.primary}
                  title="Contact us"
                  value={`${contact.phone}\n${contact.email}`}
                  onPress={() =>
                    Linking.openURL(`tel:${contact.phone.replace(/\s/g, "")}`)
                  }
                  secondaryIcon="mail-outline"
                  onSecondaryPress={() =>
                    Linking.openURL(`mailto:${contact.email}`)
                  }
                />
                <ContactRow
                  icon="location-outline"
                  tint="#ea580c"
                  title="Location"
                  value={contact.address}
                  onPress={() =>
                    Linking.openURL(
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`,
                    )
                  }
                />
              </>
            ) : (
              <>
                <Text style={[s.listHeading, { color: colors.success }]}>
                  Do&apos;s
                </Text>
                {info.dos.map((t, i) => (
                  <TipRow key={`do-${i}`} text={t} ok />
                ))}
                <Text style={[s.listHeading, { color: colors.danger }]}>
                  Don&apos;ts
                </Text>
                {info.donts.map((t, i) => (
                  <TipRow key={`dont-${i}`} text={t} ok={false} />
                ))}
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

function FooterButton({
  icon,
  label,
  onPress,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.footerBtn, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={s.footerText}>{label}</Text>
    </Pressable>
  );
}

function ContactRow({
  icon,
  tint,
  title,
  value,
  onPress,
  secondaryIcon,
  onSecondaryPress,
}: {
  icon: IconName;
  tint: string;
  title: string;
  value: string;
  onPress: () => void;
  secondaryIcon?: IconName;
  onSecondaryPress?: () => void;
}) {
  return (
    <View style={s.contactRow}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [s.contactMain, pressed && { opacity: 0.6 }]}
      >
        <View style={[s.contactIcon, { backgroundColor: `${tint}1a` }]}>
          <Ionicons name={icon} size={22} color={tint} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.contactTitle}>{title}</Text>
          <Text style={s.contactValue}>{value}</Text>
        </View>
      </Pressable>
      {secondaryIcon && onSecondaryPress && (
        <Pressable onPress={onSecondaryPress} hitSlop={8} style={s.secondary}>
          <Ionicons name={secondaryIcon} size={20} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
}

function TipRow({ text, ok }: { text: string; ok: boolean }) {
  return (
    <View style={s.tipRow}>
      <Ionicons
        name={ok ? "checkmark-circle" : "close-circle"}
        size={20}
        color={ok ? colors.success : colors.danger}
      />
      <Text style={s.tipText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.bg,
  },
  footerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  footerText: { color: colors.primary, fontWeight: "700", fontSize: 13 },
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)" },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: "75%",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sheetTitle: { fontSize: 20, fontWeight: "800", color: colors.text },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  contactMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14 },
  contactIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  contactTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  contactValue: { fontSize: 13, color: colors.muted, marginTop: 2 },
  secondary: {
    padding: 10,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
  },
  listHeading: {
    fontSize: 15,
    fontWeight: "800",
    marginTop: 8,
    marginBottom: 6,
  },
  tipRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    paddingVertical: 6,
  },
  tipText: { flex: 1, fontSize: 14, color: colors.text, lineHeight: 20 },
});
