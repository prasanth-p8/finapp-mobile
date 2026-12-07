import { Pressable, type ColorValue } from "react-native";
import { Tabs, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, purpleHeader } from "../../theme";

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

// Home isn't in the tab bar, so the other tabs get a header with a home button
function HomeButton() {
  return (
    <Pressable
      onPress={() => router.navigate("/")}
      hitSlop={10}
      style={{ marginLeft: 16 }}
      accessibilityRole="button"
      accessibilityLabel="Go to home"
    >
      <Ionicons name="home-outline" size={22} color="#fff" />
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute" // Android back goes to Home
      screenOptions={{
        ...purpleHeader,
        headerShown: true,
        headerLeft: () => <HomeButton />,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: "#9ca3af",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: { borderTopColor: colors.border },
      }}
    >
      {/* Home is the landing screen. Only its button is hidden: `href: null`
          would mark the route hidden, which Expo Router redirects away from. */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          headerShown: false,
          tabBarItemStyle: { display: "none" },
        }}
      />
      <Tabs.Screen
        name="card"
        options={tab("Debit Card", "card", "card-outline")}
      />
      <Tabs.Screen
        name="scan"
        options={tab("Scan & Pay", "qr-code", "qr-code-outline")}
      />
      <Tabs.Screen
        name="profile"
        options={tab("Profile", "person", "person-outline")}
      />
    </Tabs>
  );
}
