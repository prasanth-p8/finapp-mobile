import { View, Text, StyleSheet } from "react-native";
import { Button } from "../../components/ui";
import { useAuthStore } from "../../store/auth";

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <View style={s.container}>
      <Text style={s.name}>{user?.name}</Text>
      <Text style={s.upi}>{user?.upiId}</Text>
      <Text style={s.phone}>{user?.phone}</Text>
      <View style={{ marginTop: 28 }}>
        <Button title="Log out" onPress={signOut} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
  },
  name: { fontSize: 24, fontWeight: "800", color: "#111827" },
  upi: { fontSize: 16, color: "#4f46e5", marginTop: 4, fontWeight: "600" },
  phone: { fontSize: 14, color: "#6b7280", marginTop: 2 },
});
