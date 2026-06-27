import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Share, Clipboard } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { LocalRouteParamsContext } from "expo-router/build/Route";

export default function Referral() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [referralData, setReferralData] = useState<any>(null);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const generateCode = (userId: string) => {
    return "AFTAB" + userId.slice(0, 6).toUpperCase();
  };

  const loadData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace("/login"); return; }

    // Referral code check karo
    let { data: refData } = await supabase
      .from("user_referral_codes")
      .select("*")
      .eq("user_id", session.user.id)
      .single();

    if (!refData) {
      const code = generateCode(session.user.id);
      const { data: newRef } = await supabase
        .from("user_referral_codes")
        .insert({ user_id: session.user.id, referral_code: code, total_referrals: 0 })
        .select()
        .single();
      refData = newRef;
    }
    setReferralData(refData);

    // Referrals list
    const { data: refList } = await supabase
      .from("referrals")
      .select("*")
      .eq("referrer_id", session.user.id)
      .order("created_at", { ascending: false });
    setReferrals(refList || []);

    // Loyalty points
    const { data: points } = await supabase
      .from("loyalty_points")
      .select("points")
      .eq("user_id", session.user.id)
      .single();
    setLoyaltyPoints(points?.points || 0);

    setLoading(false);
  };

  const handleShare = async () => {
    if (!referralData) return;
    try {
      await Share.share({
        message: `🛍️ *Aftab Store* pe shopping karein!\n\nMera referral code use karein:\n*${referralData.referral_code}*\n\nSignup karne pe aapko 50 bonus points milenge! 🎁\n\nWhatsApp: wa.me/923163560662`,
        title: "Aftab Store Referral",
      });
    } catch (e) {
      console.log("Share error:", e);
    }
  };

  const handleCopy = () => {
    if (!referralData) return;
    Clipboard.setString(referralData.referral_code);
    Alert.alert("✅ Copied!", `${referralData.referral_code} copy ho gaya!`);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>👥 Referral System</Text>
      </View>

      <ScrollView style={styles.content}>

        {/* Main Card */}
        <View style={styles.mainCard}>
          <Text style={styles.mainIcon}>🎁</Text>
          <Text style={styles.mainTitle}>Dost Ko Refer Karo!</Text>
          <Text style={styles.mainSubtitle}>Har successful referral pe{"\n"}50 points kamao!</Text>

          {/* Referral Code */}
          <View style={styles.codeContainer}>
            <Text style={styles.codeLabel}>Aapka Referral Code:</Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>{referralData?.referral_code}</Text>
              <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
                <Text style={styles.copyBtnText}>📋 Copy</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{referralData?.total_referrals || 0}</Text>
              <Text style={styles.statLabel}>Referrals</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{(referralData?.total_referrals || 0) * 50}</Text>
              <Text style={styles.statLabel}>Points Earned</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{loyaltyPoints}</Text>
              <Text style={styles.statLabel}>Available</Text>
            </View>
          </View>
        </View>

        {/* Share Button */}
        <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareBtnText}>📤 Dost Ko Share Karo</Text>
        </TouchableOpacity>

        {/* How it Works */}
        <View style={styles.howCard}>
          <Text style={styles.howTitle}>📖 Kaise Kaam Karta Hai?</Text>
          {[
            { step: "1", text: "Apna referral code copy karo" },
            { step: "2", text: "Dost ko WhatsApp/SMS pe bhejo" },
            { step: "3", text: "Dost app download kare aur signup kare" },
            { step: "4", text: "Aapko 50 points mil jayenge!" },
            { step: "5", text: "Points se discount lo cart mein!" },
          ].map((item, i) => (
            <View key={i} style={styles.howItem}>
              <View style={styles.howStep}>
                <Text style={styles.howStepText}>{item.step}</Text>
              </View>
              <Text style={styles.howText}>{item.text}</Text>
            </View>
          ))}
        </View>

        {/* Referrals List */}
        <Text style={styles.sectionTitle}>👥 Mere Referrals ({referrals.length})</Text>
        {referrals.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyText}>Abhi koi referral nahi!\nDosto ko invite karo!</Text>
          </View>
        ) : (
          referrals.map((ref, i) => (
            <View key={i} style={styles.referralItem}>
              <View style={styles.referralAvatar}>
                <Text style={styles.referralAvatarText}>👤</Text>
              </View>
              <View style={styles.referralInfo}>
                <Text style={styles.referralId}>User #{ref.referred_id.slice(0, 8).toUpperCase()}</Text>
                <Text style={styles.referralDate}>
                  {new Date(ref.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                </Text>
              </View>
              <View style={[styles.referralStatus, { backgroundColor: ref.status === "completed" ? "#D1FAE5" : "#FEF3C7" }]}>
                <Text style={[styles.referralStatusText, { color: ref.status === "completed" ? "#065F46" : "#92400E" }]}>
                  {ref.status === "completed" ? "✅ +50 pts" : "⏳ Pending"}
                </Text>
              </View>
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
  mainCard: {
    backgroundColor: "#1F2937", borderRadius: 20, padding: 24,
    alignItems: "center", marginBottom: 16, elevation: 4,
  },
  mainIcon: { fontSize: 56, marginBottom: 12 },
  mainTitle: { color: "#fff", fontSize: 22, fontWeight: "bold", marginBottom: 6 },
  mainSubtitle: { color: "#9CA3AF", fontSize: 14, textAlign: "center", lineHeight: 22, marginBottom: 20 },
  codeContainer: { width: "100%", marginBottom: 20 },
  codeLabel: { color: "#9CA3AF", fontSize: 12, marginBottom: 8, textAlign: "center" },
  codeBox: { backgroundColor: "#374151", borderRadius: 12, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  codeText: { color: "#E91E8C", fontSize: 22, fontWeight: "bold", letterSpacing: 3 },
  copyBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  copyBtnText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  statsRow: { flexDirection: "row", width: "100%" },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  statLabel: { color: "#9CA3AF", fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: "#374151" },
  shareBtn: { backgroundColor: "#25D366", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginBottom: 16 },
  shareBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  howCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 2 },
  howTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  howItem: { flexDirection: "row", alignItems: "center", marginBottom: 12, gap: 12 },
  howStep: { width: 28, height: 28, borderRadius: 14, backgroundColor: "#E91E8C", justifyContent: "center", alignItems: "center" },
  howStepText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  howText: { fontSize: 13, color: "#4B5563", flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  emptyBox: { alignItems: "center", paddingVertical: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { color: "#9CA3AF", fontSize: 14, textAlign: "center", lineHeight: 22 },
  referralItem: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", elevation: 1 },
  referralAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#FDF2F8", justifyContent: "center", alignItems: "center", marginRight: 12 },
  referralAvatarText: { fontSize: 20 },
  referralInfo: { flex: 1 },
  referralId: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
  referralDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  referralStatus: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  referralStatusText: { fontSize: 11, fontWeight: "bold" },
});
