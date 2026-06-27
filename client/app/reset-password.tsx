import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function ResetPassword() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    // Check session on load
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionReady(true);
      } else {
        // Fallback agar direct is page par aa jaye bina email link ke
        Alert.alert(
          "Access Denied",
          "Yeh page sirf email reset link ke zariye open hota hai.",
          [{ text: "OK", onPress: () => router.replace("/login") }]
        );
      }
    });

    // Supabase auth listener for password recovery link
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionReady(true);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleReset = async () => {
    if (password.length < 6) {
      Alert.alert("Error", "Password kam az kam 6 characters ka hona chahiye!");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Dono passwords match nahi karte!");
      return;
    }

    setLoading(true);
    // User ka naya password update karein
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    Alert.alert(
      "✅ Password Reset Ho Gaya!",
      "Ab naye password se login karein.",
      [{ text: "Login Karein", onPress: () => router.replace("/login") }]
    );
  };

  if (!sessionReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Session Verify ho raha hai...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.iconText}>🔒</Text>
      </View>

      <Text style={styles.title}>Naya Password</Text>
      <Text style={styles.subtitle}>Apna naya password enter karein</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Naya Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Kam az kam 6 characters"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password Confirm Karein</Text>
        <TextInput
          style={styles.input}
          placeholder="Dobara password likhein"
          placeholderTextColor="#9CA3AF"
          secureTextEntry
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
      </View>

      {confirmPassword.length > 0 && (
        <View style={styles.matchRow}>
          <Text style={{ color: password === confirmPassword ? "#059669" : "#EF4444", fontSize: 13 }}>
            {password === confirmPassword ? "✅ Passwords match kar rahe hain" : "❌ Passwords match nahi karte"}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={handleReset}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>💾 Password Save Karein</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.backBtn} onPress={() => router.replace("/login")}>
        <Text style={styles.backBtnText}>← Wapas Login Pe</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#F8F8F8" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  loadingText: { marginTop: 12, color: "#6B7280", fontSize: 14 },
  iconContainer: { alignItems: "center", marginBottom: 20 },
  iconText: { fontSize: 64 },
  title: { fontSize: 26, fontWeight: "bold", color: "#1F2937", textAlign: "center", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#6B7280", textAlign: "center", marginBottom: 28 },
  inputContainer: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: { backgroundColor: "#fff", borderRadius: 12, padding: 14, fontSize: 15, borderWidth: 1, borderColor: "#E5E7EB", color: "#1F2937" },
  matchRow: { marginBottom: 16, paddingHorizontal: 4 },
  btn: { backgroundColor: "#E91E8C", paddingVertical: 15, borderRadius: 12, alignItems: "center", marginTop: 8, elevation: 2 },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  backBtn: { marginTop: 16, alignItems: "center", paddingVertical: 10 },
  backBtnText: { color: "#6B7280", fontSize: 14 },
});