export const colors = {
  primary: "#4f46e5",
  primarySoft: "#eef2ff",
  primaryLight: "#c7d2fe", // text on purple
  primaryDark: "#312e81",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  divider: "#eef0f6",
  bg: "#ffffff",
  surface: "#f5f6ff", // page background behind white cards
  danger: "#dc2626",
  dangerSoft: "#fee2e2",
  success: "#16a34a",
  successSoft: "#dcfce7",
};

// Purple header used by every stack/tab header so it blends into <Hero>
export const purpleHeader = {
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: "#fff",
  headerTitleStyle: { fontWeight: "800" as const },
  headerShadowVisible: false,
};
