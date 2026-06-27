import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

const POINTS_PER_ORDER = 10; // Har Rs.100 pe 10 points
const POINTS_REDEEM_VALUE = 1; // 1 point = Rs.1

export default function Loyalty() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace("/login"); return; }

    // Points fetch karo
    const { data: pointsData } = await supabase
      .from("loyalty_points")
      .select("*")
      .eq("user_id", session.user.id)
      .single();

    if (!pointsData) {
      // Naya record banao
      const { data: newPoints } = await supabase
        .from("loyalty_points")
        .insert({ user_id: session.user.id, points: 0, total_earned: 0 })
        .select()
        .single();
      setPoints(newPoints);
    } else {
      setPoints(pointsData);
    }

    // History fetch karo
    const { data: historyData } = await supabase
      .from("points_history")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    setHistory(historyData || []);
    setLoading(false);
  };

  const handleRedeem = () => {
    if (!points || points.points < 100) {
      Alert.alert("❌ Kam Points!", `Redeem karne ke liye kam az kam 100 points chahiye!\nAapke paas: ${points?.points || 0} points`);
      return;
    }
    Alert.alert(
      "🎁 Points Redeem Karein",
      `Aapke paas ${points.points} points hain!\n\nRs.${points.points} ki discount milegi cart mein!\n\nRedeem karna chahte hain?`,
      [
        { text: "Haan!", onPress: async () => {
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) return;
          // Points deduct karo
          await supabase.from("loyalty_points")
            .update({ points: 0 })
            .eq("user_id", session.user.id);
          // History add karo
          await supabase.from("points_history").insert({
            user_id: session.user.id,
            points: -points.points,
            type: "redeemed",
            description: `Rs.${points.points} discount cart mein apply ki!`,
          });
          Alert.alert("✅ Done!", `Rs.${points.points} discount cart mein apply ho gai!\n\nCart mein jakar use karein!`);
          loadData();
        }},
        { text: "Nahi", style: "cancel" },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  const progressPercent = Math.min(((points?.points || 0) / 500) * 100, 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🎯 Loyalty Points</Text>
      </View>

      <ScrollView style={styles.content}>

        {/* Points Card */}
        <View style={styles.pointsCard}>
          <Text style={styles.pointsLabel}>Aapke Points</Text>
          <Text style={styles.pointsValue}>{points?.points || 0}</Text>
          <Text style={styles.pointsSubtitle}>= Rs.{points?.points || 0} discount</Text>

          {/* Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.progressText}>{points?.points || 0} / 500 points (Next reward)</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{points?.total_earned || 0}</Text>
              <Text style={styles.statLabel}>Total Earned</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{(points?.total_earned || 0) - (points?.points || 0)}</Text>
              <Text style={styles.statLabel}>Total Used</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{points?.points || 0}</Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
          </View>
        </View>

        {/* How to Earn */}
        <View style={styles.earnCard}>
          <Text style={styles.earnTitle}>💡 Points Kaise Milte Hain?</Text>
          {[
            { icon: "🛒", text: "Har order pe Rs.100 = 10 points" },
            { icon: "⭐", text: "Product review likhne pe = 5 points" },
            { icon: "👥", text: "Dost ko refer karne pe = 50 points" },
            { icon: "🎂", text: "Birthday pe = 100 points (bonus!)" },
          ].map((item, i) => (
            <View key={i} style={styles.earnItem}>
              <Text style={styles.earnIcon}>{item.icon}</Text>
              <Text style={styles.earnText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Redeem Button */}
        <TouchableOpacity
          style={[styles.redeemBtn, (!points || points.points < 100) && styles.redeemBtnDisabled]}
          onPress={handleRedeem}
        >
          <Text style={styles.redeemBtnText}>
            {points?.points >= 100 ? `🎁 Rs.${points.points} Redeem Karein` : `🔒 100 points ke baad redeem karein`}
          </Text>
        </TouchableOpacity>

        {/* Points History */}
        <Text style={styles.sectionTitle}>📋 Points History</Text>
        {history.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyText}>Abhi koi history nahi!\nOrder karein points kamayein!</Text>
          </View>
        ) : (
          history.map((item, i) => (
            <View key={i} style={styles.historyItem}>
              <View style={[styles.historyIcon, { backgroundColor: item.type === "earned" ? "#D1FAE5" : "#FEE2E2" }]}>
                <Text style={styles.historyIconText}>{item.type === "earned" ? "+" : "-"}</Text>
              </View>
              <View style={styles.historyInfo}>
                <Text style={styles.historyDesc}>{item.description}</Text>
                <Text style={styles.historyDate}>
                  {new Date(item.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                </Text>
              </View>
              <Text style={[styles.historyPoints, { color: item.type === "earned" ? "#059669" : "#EF4444" }]}>
                {item.type === "earned" ? "+" : ""}{item.points}
              </Text>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  loadingText: { marginTop: 12, color: "#9CA3AF", fontSize: 14 },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: {
    backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 16,
  },
  backText: { color: "#fff", fontSize: 16 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  content: { padding: 16 },
  pointsCard: {
    backgroundColor: "#1F2937", borderRadius: 20, padding: 24,
    alignItems: "center", marginBottom: 16, elevation: 4,
  },
  pointsLabel: { color: "#9CA3AF", fontSize: 14, marginBottom: 8 },
  pointsValue: { color: "#E91E8C", fontSize: 64, fontWeight: "bold", lineHeight: 72 },
  pointsSubtitle: { color: "#fff", fontSize: 16, marginBottom: 20 },
  progressContainer: { width: "100%", marginBottom: 20 },
  progressBar: { height: 8, backgroundColor: "#374151", borderRadius: 999, marginBottom: 6 },
  progressFill: { height: 8, backgroundColor: "#E91E8C", borderRadius: 999 },
  progressText: { color: "#9CA3AF", fontSize: 11, textAlign: "center" },
  statsRow: { flexDirection: "row", width: "100%" },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  statLabel: { color: "#9CA3AF", fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: "#374151" },
  earnCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2 },
  earnTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  earnItem: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 10 },
  earnIcon: { fontSize: 20 },
  earnText: { fontSize: 13, color: "#4B5563" },
  redeemBtn: { backgroundColor: "#E91E8C", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginBottom: 20 },
  redeemBtnDisabled: { backgroundColor: "#9CA3AF" },
  redeemBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  emptyBox: { alignItems: "center", paddingVertical: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { color: "#9CA3AF", fontSize: 14, textAlign: "center", lineHeight: 22 },
  historyItem: {
    backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 8,
    flexDirection: "row", alignItems: "center", elevation: 1,
  },
  historyIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center", marginRight: 12 },
  historyIconText: { fontSize: 16, fontWeight: "bold", color: "#1F2937" },
  historyInfo: { flex: 1 },
  historyDesc: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
  historyDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  historyPoints: { fontSize: 16, fontWeight: "bold" },
});