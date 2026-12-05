import type { ColorValue } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../../theme";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

const tab = (title: string, active: IconName, inactive: IconName) => ({
  title,
  tabBarIcon: ({
    color,
    size,
    focused,
  }: {
    color: ColorValue;
    size: number;
    focused: boolean;
  }) => (
    <Ionicons
      name={focused ? active : inactive}
      size={size}
      color={color as string}
    />
  ),
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: { borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={tab("Home", "home", "home-outline")} />
      <Tabs.Screen
        name="history"
        options={tab("History", "receipt", "receipt-outline")}
      />
      <Tabs.Screen
        name="scan"
        options={tab("Scan", "qr-code", "qr-code-outline")}
      />
      <Tabs.Screen
        name="profile"
        options={tab("Profile", "person", "person-outline")}
      />
    </Tabs>
  );
}
