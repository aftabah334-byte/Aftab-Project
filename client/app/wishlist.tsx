import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { useCart } from "../context/CartContext";

export default function Wishlist() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace("/login"); return; }

    const { data, error } = await supabase
      .from("wishlist")
      .select("*, Products(*)")
      .eq("user_id", session.user.id);

    if (!error) setWishlist(data || []);
    setLoading(false);
  };

  const removeFromWishlist = async (wishlistId: string) => {
    await supabase.from("wishlist").delete().eq("id", wishlistId);
    setWishlist(prev => prev.filter(w => w.id !== wishlistId));
  };

  const handleAddToCart = (product: any) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
    router.push("/cart");
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Wishlist load ho rahi hai...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
/TouchableOpacity
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>❤️ Wishlist</Text>
        <Text style={styles.headerCount}>{wishlist.length} items</Text>
      </View>

      <ScrollView style={styles.list}>
        {wishlist.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>❤️</Text>
            <Text style={styles.emptyTitle}>Wishlist Khali Hai!</Text>
            <Text style={styles.emptySubtitle}>Koi product save nahi kiya</Text>
            <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
              <Text style={styles.shopBtnText}>Shopping Karo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          wishlist.map((item) => (
            <View key={item.id} style={styles.card}>
              <Image
                source={{ uri: item.Products?.image }}
                style={styles.productImage}
                resizeMode="cover"
              />
              <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>
                  {item.Products?.name}
                </Text>
                <Text style={styles.productPrice}>Rs.{item.Products?.price}</Text>
                <View style={styles.btnRow}>
                  <TouchableOpacity
                    style={styles.cartBtn}
                    onPress={() => handleAddToCart(item.Products)}
                  >
                    <Text style={styles.cartBtnText}>🛒 Cart Mein Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => removeFromWishlist(item.id)}
                  >
                    <Text style={styles.removeBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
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
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, color: "#6B7280", fontSize: 14 },
  header: {
    backgroundColor: "#E91E8C",
    paddingTop: 56,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  backText: { color: "#fff", fontSize: 16 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold", flex: 1 },
  headerCount: { color: "#f9a8d4", fontSize: 13 },
  list: { padding: 16 },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", color: "#1F2937" },
  emptySubtitle: { fontSize: 14, color: "#9CA3AF", marginTop: 4, marginBottom: 24 },
  shopBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  shopBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  productImage: { width: 90, height: 90, borderRadius: 12 },
  productInfo: { flex: 1, paddingLeft: 12 },
  productName: { fontSize: 14, fontWeight: "600", color: "#1F2937", marginBottom: 4 },
  productPrice: { fontSize: 16, fontWeight: "bold", color: "#E91E8C", marginBottom: 10 },
  btnRow: { flexDirection: "row", gap: 8 },
  cartBtn: {
    backgroundColor: "#E91E8C",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    flex: 1,
    alignItems: "center",
  },
  cartBtnText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  removeBtn: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  removeBtnText: { fontSize: 16 },
});