import { View, Text, Button } from "react-native";
import { useAuthStore } from "../../store/auth";

export default function Login() {
  const setToken = useAuthStore((s) => s.setToken);
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Login</Text>
      <Button title="Fake login" onPress={() => setToken("test-token")} />
    </View>
  );
}
