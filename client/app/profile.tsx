import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { supabase } from "../supabase";
import { useState, useEffect } from "react";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orderCount, setOrderCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setUser(session.user);

      const { count: orders } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("user_id", session.user.id);
      setOrderCount(orders || 0);

      const { count: wishlist } = await supabase
        .from("wishlist")
        .select("*", { count: "exact", head: true })
        .eq("user_id", session.user.id);
      setWishlistCount(wishlist || 0);

      const { data: adminData } = await supabase
        .from("admins")
        .select("*")
        .eq("user_id", session.user.id);
      setIsAdmin(!!(adminData && adminData.length > 0));
    } catch (e) {
      console.log("Profile load error:", e);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Kya aap logout karna chahte hain?", [
      { text: "Nahi", style: "cancel" },
      {
        text: "Haan", style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/login");
        },
      },
    ]);
  };

  const menuItems = [
    { id: "1", icon: "📦", title: "My Orders", subtitle: "Track your orders", color: "#F59E0B", onPress: () => router.push("/my-orders" as any) },
    { id: "2", icon: "❤️", title: "Wishlist", subtitle: "Your saved items", color: "#EF4444", onPress: () => router.push("/wishlist" as any) },
    { id: "3", icon: "📍", title: "Addresses", subtitle: "Manage delivery addresses", color: "#E91E8C", onPress: () => router.push("/addresses" as any) },
    { id: "4", icon: "💳", title: "Payment Methods", subtitle: "Cards & wallets", color: "#8B5CF6", onPress: () => router.push("/payment-methods" as any) },
    { id: "5", icon: "🔔", title: "Notifications", subtitle: "Alerts & updates", color: "#F59E0B", onPress: () => router.push("/notifications" as any) },
    { id: "6", icon: "⚙️", title: "Settings", subtitle: "App preferences", color: "#6B7280", onPress: () => router.push("/settings" as any) },
    { id: "7", icon: "❓", title: "Help & Support", subtitle: "FAQs & contact us", color: "#3B82F6", onPress: () => router.push("/help" as any) },
    { id: "8", icon: "🗺️", title: "Store Location", subtitle: "Hamare store ka pata", color: "#10B981", onPress: () => router.push("/store-location" as any) },
    { id: "9", icon: "🎯", title: "Loyalty Points", subtitle: "Points kamayein aur redeem karein", color: "#E91E8C", onPress: () => router.push("/loyalty" as any) },
    { id: "10", icon: "👥", title: "Refer & Earn", subtitle: "Dosto ko invite karo, points pao", color: "#25D366", onPress: () => router.push("/referral" as any) },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {user?.user_metadata?.name
              ? user.user_metadata.name.charAt(0).toUpperCase()
              : user?.email?.charAt(0).toUpperCase() || "U"}
          </Text>
        </View>
        <Text style={styles.name}>{user?.user_metadata?.name || "Aftab Store"}</Text>
        <Text style={styles.email}>{user?.email || "user@email.com"}</Text>
        {isAdmin && (
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>👨‍💼 Admin</Text>
          </View>
        )}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{orderCount}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{wishlistCount}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.editBtn} onPress={() => router.push("/edit-profile" as any)}>
        <Text style={styles.editBtnText}>✏️ Edit Profile</Text>
      </TouchableOpacity>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.menuItem, index === menuItems.length - 1 && styles.menuItemLast]}
            onPress={item.onPress}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: item.color + "20" }]}>
              <Text style={styles.menuIcon}>{item.icon}</Text>
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.adminBtn} onPress={() => router.push("/admin" as any)}>
  <Text style={styles.adminBtnText}>👨‍💼 Admin Panel Kholo</Text>
</TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>🚪 Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: { backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 30, alignItems: "center" },
  avatarContainer: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: "#fff",
    justifyContent: "center", alignItems: "center", marginBottom: 12, elevation: 4,
  },
  avatarText: { fontSize: 36, fontWeight: "bold", color: "#E91E8C" },
  name: { color: "#fff", fontSize: 22, fontWeight: "bold" },
  email: { color: "#f9a8d4", fontSize: 13, marginTop: 4 },
  adminBadge: {
    backgroundColor: "#1F2937", paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 999, marginTop: 8,
  },
  adminBadgeText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  statsRow: {
    flexDirection: "row", marginTop: 20, backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 16, paddingVertical: 12, paddingHorizontal: 24,
  },
  statItem: { alignItems: "center", paddingHorizontal: 20 },
  statNumber: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  statLabel: { color: "#f9a8d4", fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.3)" },
  editBtn: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 16,
    paddingVertical: 12, borderRadius: 12, alignItems: "center", elevation: 2,
  },
  editBtnText: { color: "#E91E8C", fontWeight: "bold", fontSize: 15 },
  menuContainer: {
    backgroundColor: "#fff", marginHorizontal: 16, marginTop: 16,
    borderRadius: 16, overflow: "hidden", elevation: 2,
  },
  menuItem: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 16,
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  menuItemLast: { borderBottomWidth: 0 },
  menuIconContainer: { width: 40, height: 40, borderRadius: 10, justifyContent: "center", alignItems: "center", marginRight: 12 },
  menuIcon: { fontSize: 20 },
  menuTextContainer: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: "600", color: "#1F2937" },
  menuSubtitle: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  menuArrow: { fontSize: 22, color: "#9CA3AF", fontWeight: "bold" },
  adminBtn: {
    backgroundColor: "#1F2937", marginHorizontal: 16, marginTop: 16,
    paddingVertical: 14, borderRadius: 12, alignItems: "center", elevation: 2,
  },
  adminBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  logoutBtn: {
    backgroundColor: "#FEF2F2", marginHorizontal: 16, marginTop: 12, marginBottom: 32,
    paddingVertical: 14, borderRadius: 12, alignItems: "center", borderWidth: 1, borderColor: "#FECACA",
  },
  logoutText: { color: "#EF4444", fontWeight: "bold", fontSize: 15 },
});