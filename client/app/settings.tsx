import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function Settings() {
  const router = useRouter();
  const [orderNotif, setOrderNotif] = useState(true);
  const [saleNotif, setSaleNotif] = useState(true);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user);
    });
  }, []);

  const handleChangePassword = async () => {
    if (!user?.email) return;
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(user.email);
    setLoading(false);
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert("✅ Email Bhej Di!", `Password reset link ${user.email} pe bhej diya gaya!`);
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      "⚠️ Account Delete",
      "Kya aap apna account delete karna chahte hain?\n\nYeh action undo nahi ho sakta!",
      [
        { text: "Nahi", style: "cancel" },
        {
          text: "Delete Karo",
          style: "destructive",
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Kya aap logout karna chahte hain?", [
      { text: "Nahi", style: "cancel" },
      {
        text: "Haan",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/login");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>
      </View>

      <ScrollView style={styles.list}>

        {/* Account Info */}
        <Text style={styles.sectionTitle}>👤 Account</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={() => router.push("/edit-profile")}>
            <View style={[styles.iconBox, { backgroundColor: "#FDF2F8" }]}>
              <Text style={styles.icon}>✏️</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>Edit Profile</Text>
              <Text style={styles.subtitle}>{user?.user_metadata?.name || user?.email || "Profile update karein"}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.row} onPress={handleChangePassword} disabled={loading}>
            <View style={[styles.iconBox, { backgroundColor: "#EEF0FF" }]}>
              <Text style={styles.icon}>🔑</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>Change Password</Text>
              <Text style={styles.subtitle}>Email pe reset link bhejein</Text>
            </View>
            {loading
              ? <ActivityIndicator color="#E91E8C" />
              : <Text style={styles.arrow}>›</Text>
            }
          </TouchableOpacity>

          <TouchableOpacity style={[styles.row, styles.rowLast]} onPress={() => router.push("/my-orders")}>
            <View style={[styles.iconBox, { backgroundColor: "#FEF3C7" }]}>
              <Text style={styles.icon}>📦</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>My Orders</Text>
              <Text style={styles.subtitle}>Order history dekhein</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications */}
        <Text style={styles.sectionTitle}>🔔 Notifications</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: "#FEF3C7" }]}>
              <Text style={styles.icon}>📦</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>Order Updates</Text>
              <Text style={styles.subtitle}>Order status ki notifications</Text>
            </View>
            <Switch
              value={orderNotif}
              onValueChange={setOrderNotif}
              trackColor={{ false: "#E5E7EB", true: "#F9A8D4" }}
              thumbColor={orderNotif ? "#E91E8C" : "#9CA3AF"}
            />
          </View>
          <View style={[styles.row, styles.rowLast]}>
            <View style={[styles.iconBox, { backgroundColor: "#D1FAE5" }]}>
              <Text style={styles.icon}>🔥</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>Sale Alerts</Text>
              <Text style={styles.subtitle}>Discount aur offers</Text>
            </View>
            <Switch
              value={saleNotif}
              onValueChange={setSaleNotif}
              trackColor={{ false: "#E5E7EB", true: "#F9A8D4" }}
              thumbColor={saleNotif ? "#E91E8C" : "#9CA3AF"}
            />
          </View>
        </View>

        {/* Support */}
        <Text style={styles.sectionTitle}>🆘 Support</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={() => router.push("/help")}>
            <View style={[styles.iconBox, { backgroundColor: "#DBEAFE" }]}>
              <Text style={styles.icon}>❓</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>Help & Support</Text>
              <Text style={styles.subtitle}>FAQs aur contact</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <View style={[styles.row, styles.rowLast]}>
            <View style={[styles.iconBox, { backgroundColor: "#F3F4F6" }]}>
              <Text style={styles.icon}>📱</Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.title}>App Version</Text>
              <Text style={styles.subtitle}>v1.0.0</Text>
            </View>
          </View>
        </View>

        {/* Danger Zone */}
        <Text style={styles.sectionTitle}>⚠️ Danger Zone</Text>
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={handleLogout}>
            <View style={[styles.iconBox, { backgroundColor: "#FEE2E2" }]}>
              <Text style={styles.icon}>🚪</Text>
            </View>
            <View style={styles.info}>
              <Text style={[styles.title, { color: "#EF4444" }]}>Logout</Text>
              <Text style={styles.subtitle}>Account se niklo</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.row, styles.rowLast]} onPress={handleDeleteAccount}>
            <View style={[styles.iconBox, { backgroundColor: "#FEE2E2" }]}>
              <Text style={styles.icon}>🗑️</Text>
            </View>
            <View style={styles.info}>
              <Text style={[styles.title, { color: "#EF4444" }]}>Delete Account</Text>
              <Text style={styles.subtitle}>Account hamesha ke liye delete</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: {
    backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 16,
  },
  backText: { color: "#fff", fontSize: 16 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  list: { padding: 16 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#374151", marginBottom: 10, marginTop: 8 },
  card: {
    backgroundColor: "#fff", borderRadius: 16, overflow: "hidden",
    elevation: 2, marginBottom: 16,
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 3,
  },
  row: {
    flexDirection: "row", alignItems: "center", padding: 16,
    borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  rowLast: { borderBottomWidth: 0 },
  iconBox: {
    width: 40, height: 40, borderRadius: 10,
    justifyContent: "center", alignItems: "center", marginRight: 12,
  },
  icon: { fontSize: 20 },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: "600", color: "#1F2937" },
  subtitle: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  arrow: { fontSize: 22, color: "#D1D5DB" },
});