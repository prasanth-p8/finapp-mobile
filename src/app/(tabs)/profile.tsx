import { View, Text, Button } from "react-native";
import { useAuthStore } from "../../store/auth";

export default function Profile() {
  const setToken = useAuthStore((s) => s.setToken);
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Profile</Text>
      <Button title="Logout" onPress={() => setToken(null)} />
    </View>
  );
}
