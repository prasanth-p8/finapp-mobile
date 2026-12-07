import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Pressable,
  Alert,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useQueryClient } from "@tanstack/react-query";
import { useAccount } from "../hooks/useAccount";
import { setAvatar, removeAvatar } from "../api/wallet";
import { getErrorMessage } from "../api/client";
import { Avatar } from "../components/Avatar";
import { MaskedNumber } from "../components/MaskedNumber";
import { Hero, Section, InfoRow, themed } from "../components/themed";
import { formatDateTime } from "../utils/format";
import type { AccountDetails as Account } from "../types";
import { colors } from "../theme";

const MAX_PHOTO_CHARS = 300_000; // matches the server limit

export default function AccountDetails() {
  const q = useAccount();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);

  // Updating the cached account also updates the photo on Home and Profile
  const updatePhoto = (avatar: string | null) =>
    queryClient.setQueryData<Account>(["account"], (old) =>
      old ? { ...old, avatar } : old,
    );

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3,
      base64: true,
    });
    const asset = result.canceled ? null : result.assets[0];
    if (!asset?.base64) return;

    const type = asset.mimeType === "image/png" ? "png" : "jpeg";
    const dataUri = `data:image/${type};base64,${asset.base64}`;
    if (dataUri.length > MAX_PHOTO_CHARS) {
      return Alert.alert(
        "Photo too large",
        "Please choose a smaller photo or crop it closer.",
      );
    }

    setSaving(true);
    try {
      const { avatar } = await setAvatar(dataUri);
      updatePhoto(avatar);
    } catch (e) {
      Alert.alert("Could not update photo", getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const deletePhoto = async () => {
    setSaving(true);
    try {
      await removeAvatar();
      updatePhoto(null);
    } catch (e) {
      Alert.alert("Could not remove photo", getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const onEditPhoto = () => {
    if (!q.data?.avatar) return pickPhoto();
    Alert.alert("Profile photo", undefined, [
      { text: "Choose new photo", onPress: pickPhoto },
      { text: "Remove photo", style: "destructive", onPress: deletePhoto },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  if (q.isLoading) {
    return (
      <View style={themed.page}>
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} />
      </View>
    );
  }
  if (q.isError || !q.data) {
    return (
      <Pressable style={themed.page} onPress={() => q.refetch()}>
        <Text style={s.error}>Could not load account details. Tap to retry.</Text>
      </Pressable>
    );
  }

  const a = q.data;

  return (
    <ScrollView
      style={themed.page}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={q.isRefetching}
          onRefresh={() => {
            q.refetch();
          }}
        />
      }
    >
      <Hero style={s.hero}>
        <Pressable
          onPress={onEditPhoto}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Change profile photo"
        >
          <Avatar name={a.name} photo={a.avatar} size={96} />
          <View style={s.camera}>
            {saving ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons name="camera" size={16} color={colors.primary} />
            )}
          </View>
        </Pressable>
        <Text style={s.name}>{a.name}</Text>
        <View style={s.pill}>
          <Ionicons name="shield-checkmark" size={13} color="#fff" />
          <Text style={s.pillText}>{a.accountType} Account</Text>
        </View>
        <Text style={themed.heroSub}>{a.upiId}</Text>
      </Hero>

      <Section title="Account information">
        <InfoRow
          icon="card-outline"
          label="Account number"
          value={
            <MaskedNumber
              value={a.accountNumber}
              label="account number"
              style={s.value}
              iconColor={colors.primary}
              iconSize={18}
            />
          }
        />
        <InfoRow icon="wallet-outline" label="Account type" value={a.accountType} />
        <InfoRow icon="business-outline" label="IFSC" value={a.ifsc} />
        <InfoRow icon="location-outline" label="Branch" value={a.branch} />
        <InfoRow
          icon="calendar-outline"
          label="Account opened"
          value={formatDateTime(a.openedAt)}
          last
        />
      </Section>

      <Section title="Contact & UPI">
        <InfoRow icon="at-outline" label="UPI ID" value={a.upiId} />
        <InfoRow
          icon="call-outline"
          label="Mobile"
          value={a.phone}
          last={!a.email}
        />
        {!!a.email && (
          <InfoRow icon="mail-outline" label="Email" value={a.email} last />
        )}
      </Section>

      <View style={s.note}>
        <Ionicons
          name="information-circle-outline"
          size={18}
          color={colors.primary}
        />
        <Text style={s.noteText}>
          FinApp is a demo app: these account and IFSC details are for display
          only and cannot receive real bank transfers.
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { alignItems: "center", paddingTop: 24 },
  camera: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.primarySoft,
  },
  name: { color: "#fff", fontSize: 22, fontWeight: "800", marginTop: 12 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
  },
  pillText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  value: { color: colors.text, fontSize: 15, fontWeight: "700", marginTop: 2 },
  note: {
    flexDirection: "row",
    gap: 8,
    marginHorizontal: 20,
    marginTop: 20,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
  },
  noteText: { flex: 1, color: colors.primary, fontSize: 12, lineHeight: 18 },
  error: { color: colors.danger, textAlign: "center", marginTop: 40 },
});
