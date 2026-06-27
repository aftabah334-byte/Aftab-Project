import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../../supabase";

export default function ShopDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [shop, setShop] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShop();
  }, [id]);

  const fetchShop = async () => {
    const { data: shopData } = await supabase
      .from("shops").select("*").eq("id", id).single();
    setShop(shopData);

    const { data: productsData } = await supabase
      .from("Products").select("*").eq("shop_id", id);
    setProducts(productsData || []);
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: shop?.bg_color || "#E91E8C" }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <View style={styles.shopInfo}>
          <Text style={styles.shopName}>{shop?.name}</Text>
          <Text style={styles.shopDesc}>{shop?.description}</Text>
          <View style={styles.shopMeta}>
            {shop?.phone && <Text style={styles.shopMetaText}>📞 {shop.phone}</Text>}
            {shop?.address && <Text style={styles.shopMetaText}>📍 {shop.address}</Text>}
          </View>
        </View>
        {shop?.whatsapp && (
          <TouchableOpacity
            style={styles.whatsappBtn}
            onPress={() => Linking.openURL(`whatsapp://send?phone=${shop.whatsapp}`)}
          >
            <Text style={styles.whatsappBtnText}>💬 WhatsApp</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.sectionTitle}>📦 Products ({products.length})</Text>
        <View style={styles.productsGrid}>
          {products.map((product, index) => {
            const discount = product.oldPrice > product.price
              ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
            return (
              <TouchableOpacity
                key={index}
                style={styles.productCard}
                onPress={() => router.push(`/product/${product.id}` as any)}
              >
                <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
                {discount > 0 && (
                  <View style={styles.discountBadge}>
                    <Text style={styles.discountText}>-{discount}%</Text>
                  </View>
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                  <Text style={styles.productPrice}>Rs.{product.price}</Text>
                  <Text style={styles.productRating}>⭐ {product.rating}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20 },
  backText: { color: "#fff", fontSize: 16, marginBottom: 12 },
  shopInfo: { marginBottom: 12 },
  shopName: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  shopDesc: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 4 },
  shopMeta: { flexDirection: "row", gap: 12, marginTop: 8, flexWrap: "wrap" },
  shopMetaText: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  whatsappBtn: { backgroundColor: "#25D366", paddingVertical: 10, borderRadius: 12, alignItems: "center" },
  whatsappBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  content: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  productsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  productCard: { backgroundColor: "#fff", width: "48%", marginBottom: 16, borderRadius: 16, overflow: "hidden", elevation: 3 },
  productImage: { width: "100%", height: 160 },
  discountBadge: { position: "absolute", top: 8, right: 8, backgroundColor: "#E91E8C", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  discountText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  productInfo: { padding: 12 },
  productName: { fontWeight: "600", color: "#1F2937", fontSize: 13, marginBottom: 4 },
  productPrice: { color: "#E91E8C", fontWeight: "bold", fontSize: 15 },
  productRating: { color: "#F59E0B", fontSize: 11, marginTop: 2 },
});