import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Linking, TextInput, Alert, Share } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import { useCart } from "../../context/CartContext";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Product = {
  id: string;
  name: string;
  price: number;
  oldPrice: number;
  category: string;
  image: string;
  rating: number;
  reviews: number;
  description: string;
  inStock: boolean;
  variants?: any[];
};

type Review = {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
};

export default function ProductDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [userReviewExists, setUserReviewExists] = useState(false);
  const [wishlistAdded, setWishlistAdded] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);

  const WHATSAPP_NUMBER = "923163560662";
  const RECENTLY_VIEWED_KEY = "recently_viewed";

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    checkWishlist();
    getCurrentUser();
  }, [id]);

  const getCurrentUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUser(session?.user || null);
  };

  const saveRecentlyViewed = async (product: Product) => {
    try {
      const existing = await AsyncStorage.getItem(RECENTLY_VIEWED_KEY);
      let viewed: Product[] = existing ? JSON.parse(existing) : [];
      viewed = viewed.filter(p => p.id !== product.id);
      viewed.unshift(product);
      viewed = viewed.slice(0, 10);
      await AsyncStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(viewed));
    } catch (e) {
      console.log("Recently viewed error:", e);
    }
  };

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("Products")
        .select("*")
        .eq("id", id)
        .single();
      if (!error && data) {
        setProduct(data as Product);
        saveRecentlyViewed(data as Product);
        fetchRelatedProducts(data.category, data.id);
      }
    } catch (e: any) {
      console.log("Exception:", e.message);
    }
    setLoading(false);
  };

  const fetchRelatedProducts = async (category: string, currentId: string) => {
    const { data } = await supabase
      .from("Products")
      .select("*")
      .eq("category", category)
      .neq("id", currentId)
      .limit(4);
    if (data) setRelatedProducts(data as Product[]);
  };

  const fetchReviews = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    const { data, error } = await supabase
      .from("reviews")
      .select("*")
      .eq("product_id", id)
      .order("created_at", { ascending: false });
    if (!error && data) {
      setReviews(data);
      if (session) {
        const myReview = data.find(r => r.user_id === session.user.id);
        if (myReview) {
          setUserReviewExists(true);
          setUserRating(myReview.rating);
          setUserComment(myReview.comment);
        }
      }
    }
  };

  const checkWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("wishlist")
      .select("*")
      .eq("user_id", session.user.id)
      .eq("product_id", id)
      .single();
    if (data) setWishlistAdded(true);
  };

  const handleWishlist = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.push("/login"); return; }
    if (wishlistAdded) {
      await supabase.from("wishlist").delete()
        .eq("user_id", session.user.id).eq("product_id", id);
      setWishlistAdded(false);
      Alert.alert("💔 Removed!", "Wishlist se remove ho gaya!");
    } else {
      await supabase.from("wishlist").insert({ user_id: session.user.id, product_id: id });
      setWishlistAdded(true);
      Alert.alert("❤️ Added!", "Wishlist mein add ho gaya!");
    }
  };

  const handleAddToCart = () => {
    if (product) {
      const price = selectedVariant ? selectedVariant.price : product.price;
      const name = selectedVariant ? `${product.name} (${selectedVariant.value})` : product.name;
      addToCart({ id: product.id, name, price, image: product.image, quantity: 1 });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    }
  };

  const handleWhatsAppOrder = () => {
    const price = selectedVariant ? selectedVariant.price : product?.price;
    const variant = selectedVariant ? `\nVariant: ${selectedVariant.value}` : "";
    const message = `Assalam o Alaikum! Main yeh product order karna chahta hun:\n\n*${product?.name}*${variant}\nPrice: Rs.${price}\n\nPlease confirm!`;
    Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`).catch(() => alert("WhatsApp install nahi hai!"));
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `🛍️ *${product?.name}*\n\nPrice: Rs.${product?.price}\n\nAftab Store pe check karo!\n\nOrder ke liye WhatsApp: wa.me/923163560662`,
        title: product?.name,
      });
    } catch (e) {
      console.log("Share error:", e);
    }
  };

  const handleSubmitReview = async () => {
    if (userRating === 0) { Alert.alert("Error", "Rating select karo!"); return; }
    if (!userComment.trim()) { Alert.alert("Error", "Review likho!"); return; }
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.push("/login"); return; }
    setSubmitting(true);
    if (userReviewExists) {
      await supabase.from("reviews").update({ rating: userRating, comment: userComment })
        .eq("user_id", session.user.id).eq("product_id", id);
      Alert.alert("✅ Updated!", "Review update ho gaya!");
    } else {
      await supabase.from("reviews").insert({ user_id: session.user.id, product_id: id, rating: userRating, comment: userComment });
      setUserReviewExists(true);
      Alert.alert("✅ Shukriya!", "Review submit ho gaya!");
    }
    setSubmitting(false);
    fetchReviews();
  };

  const renderStars = (rating: number, interactive = false) => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map(star => (
        <TouchableOpacity key={star} onPress={() => interactive && setUserRating(star)} disabled={!interactive}>
          <Text style={[styles.star, star <= rating && styles.starFilled]}>{star <= rating ? "⭐" : "☆"}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Product nahi mila!</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Wapas jao</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const discount = Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : product.rating;
  const currentPrice = selectedVariant ? selectedVariant.price : product.price;

  return (
    <ScrollView style={styles.container}>

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backBtnText}>← Wapas</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.wishlistBtn} onPress={handleWishlist}>
        <Text style={styles.wishlistBtnText}>{wishlistAdded ? "❤️" : "🤍"}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
        <Text style={styles.shareBtnText}>📤</Text>
      </TouchableOpacity>

      <View style={styles.imageContainer}>
        <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
        {!product.inStock && (
          <View style={styles.outOfStockBadge}><Text style={styles.outOfStockText}>Out of Stock</Text></View>
        )}
        {discount > 0 && (
          <View style={styles.discountBadge}><Text style={styles.discountText}>-{discount}%</Text></View>
        )}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name}>{product.name}</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.stars}>⭐ {avgRating}</Text>
          <Text style={styles.reviewCount}>({reviews.length} reviews)</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>Rs.{currentPrice}</Text>
          {product.oldPrice > product.price && !selectedVariant && (
            <Text style={styles.oldPrice}>Rs.{product.oldPrice}</Text>
          )}
          {discount > 0 && !selectedVariant && (
            <Text style={styles.discountLabel}>{discount}% OFF</Text>
          )}
        </View>

        <Text style={styles.descTitle}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        {/* Variants */}
        {product.variants && product.variants.length > 0 && (
          <View style={styles.variantsContainer}>
            <Text style={styles.descTitle}>
              {product.variants[0]?.type === "size" ? "📏 Size Chunein" : "🎨 Color Chunein"}
            </Text>
            <View style={styles.variantsList}>
              {product.variants.map((variant: any, i: number) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.variantBtn, selectedVariant?.value === variant.value && styles.variantBtnActive]}
                  onPress={() => setSelectedVariant(selectedVariant?.value === variant.value ? null : variant)}
                >
                  <Text style={[styles.variantText, selectedVariant?.value === variant.value && styles.variantTextActive]}>
                    {variant.value}
                  </Text>
                  <Text style={[styles.variantPrice, selectedVariant?.value === variant.value && styles.variantPriceActive]}>
                    Rs.{variant.price}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.buttonsRow}>
          <TouchableOpacity
            style={[styles.addToCartBtn, !product.inStock && styles.disabledBtn, added && styles.addedBtn]}
            onPress={handleAddToCart} disabled={!product.inStock}
          >
            <Text style={styles.addToCartText}>
              {!product.inStock ? "Out of Stock" : added ? "✅ Added!" : "🛒 Add to Cart"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.buyNowBtn, !product.inStock && styles.disabledBtn]}
            onPress={() => { if (product.inStock) { handleAddToCart(); router.push("/cart"); } }}
            disabled={!product.inStock}
          >
            <Text style={styles.buyNowText}>Buy Now</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsAppOrder}>
          <Text style={styles.whatsappText}>📱 WhatsApp Order</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shareBtnFull} onPress={handleShare}>
          <Text style={styles.shareBtnFullText}>📤 Dost Ko Share Karo</Text>
        </TouchableOpacity>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <>
            <View style={styles.divider} />
            <Text style={styles.sectionTitle}>🛍️ Related Products</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.relatedScroll}>
              {relatedProducts.map(related => (
                <TouchableOpacity
                  key={related.id}
                  style={styles.relatedCard}
                  onPress={() => router.push(`/product/${related.id}` as any)}
                >
                  <Image source={{ uri: related.image }} style={styles.relatedImage} resizeMode="cover" />
                  <Text style={styles.relatedName} numberOfLines={2}>{related.name}</Text>
                  <Text style={styles.relatedPrice}>Rs.{related.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </>
        )}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>⭐ Reviews ({reviews.length})</Text>
        <View style={styles.reviewForm}>
          <Text style={styles.reviewFormTitle}>
            {userReviewExists ? "✏️ Apna Review Update Karo" : "✍️ Review Likho"}
          </Text>
          <Text style={styles.ratingLabel}>Rating:</Text>
          {renderStars(userRating, true)}
          <TextInput
            style={styles.reviewInput}
            placeholder="Apna experience share karein..."
            placeholderTextColor="#9CA3AF"
            value={userComment}
            onChangeText={setUserComment}
            multiline
            numberOfLines={3}
          />
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmitReview} disabled={submitting}>
            {submitting
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.submitBtnText}>{userReviewExists ? "✅ Update Karo" : "📤 Submit Karo"}</Text>
            }
          </TouchableOpacity>
        </View>

        {reviews.length === 0 ? (
          <View style={styles.noReviews}>
            <Text style={styles.noReviewsIcon}>💬</Text>
            <Text style={styles.noReviewsText}>Abhi koi review nahi!</Text>
          </View>
        ) : (
          reviews.map(review => (
            <View key={review.id} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewAvatar}>
                  <Text style={styles.reviewAvatarText}>👤</Text>
                </View>
                <View style={styles.reviewMeta}>
                  <Text style={styles.reviewUser}>{currentUser?.id === review.user_id ? "Aap" : "Customer"}</Text>
                  <Text style={styles.reviewDate}>
                    {new Date(review.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
                  </Text>
                </View>
                <View style={styles.reviewRating}>
                  {[1,2,3,4,5].map(s => <Text key={s} style={{ fontSize: 12 }}>{s <= review.rating ? "⭐" : "☆"}</Text>)}
                </View>
              </View>
              <Text style={styles.reviewComment}>{review.comment}</Text>
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  loadingText: { marginTop: 12, color: "#9CA3AF", fontSize: 14 },
  backLink: { color: "#E91E8C", fontSize: 14, marginTop: 12 },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  backBtn: {
    position: "absolute", top: 48, left: 16, zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, elevation: 3,
  },
  backBtnText: { color: "#E91E8C", fontWeight: "bold", fontSize: 14 },
  wishlistBtn: {
    position: "absolute", top: 48, right: 16, zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, elevation: 3,
  },
  wishlistBtnText: { fontSize: 20 },
  shareBtn: {
    position: "absolute", top: 48, right: 70, zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)", paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, elevation: 3,
  },
  shareBtnText: { fontSize: 20 },
  imageContainer: { position: "relative" },
  productImage: { width: "100%", height: 320 },
  outOfStockBadge: {
    position: "absolute", top: 16, right: 16, backgroundColor: "#EF4444",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
  },
  outOfStockText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  discountBadge: {
    position: "absolute", bottom: 16, left: 16, backgroundColor: "#E91E8C",
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
  },
  discountText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  infoContainer: {
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    marginTop: -20, padding: 24, paddingBottom: 40,
  },
  category: { color: "#E91E8C", fontSize: 13, fontWeight: "600", textTransform: "uppercase", marginBottom: 6 },
  name: { fontSize: 24, fontWeight: "bold", color: "#1F2937", marginBottom: 10 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  stars: { color: "#F59E0B", fontSize: 16, marginRight: 6 },
  reviewCount: { color: "#9CA3AF", fontSize: 13 },
  priceRow: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 8 },
  price: { fontSize: 28, fontWeight: "bold", color: "#E91E8C" },
  oldPrice: { fontSize: 16, color: "#9CA3AF", textDecorationLine: "line-through" },
  discountLabel: {
    backgroundColor: "#FEE2E2", color: "#EF4444", fontSize: 12,
    fontWeight: "bold", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
  },
  descTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 8 },
  description: { fontSize: 14, color: "#6B7280", lineHeight: 22, marginBottom: 20 },
  variantsContainer: { marginBottom: 20 },
  variantsList: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  variantBtn: {
    backgroundColor: "#F9FAFB", borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: "#E5E7EB", alignItems: "center", minWidth: 70,
  },
  variantBtnActive: { backgroundColor: "#FDF2F8", borderColor: "#E91E8C" },
  variantText: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  variantTextActive: { color: "#E91E8C" },
  variantPrice: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  variantPriceActive: { color: "#E91E8C" },
  buttonsRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  addToCartBtn: {
    flex: 1, backgroundColor: "#FDF2F8", borderWidth: 2,
    borderColor: "#E91E8C", paddingVertical: 14, borderRadius: 14, alignItems: "center",
  },
  addedBtn: { backgroundColor: "#D1FAE5", borderColor: "#10B981" },
  addToCartText: { color: "#E91E8C", fontWeight: "bold", fontSize: 15 },
  buyNowBtn: { flex: 1, backgroundColor: "#E91E8C", paddingVertical: 14, borderRadius: 14, alignItems: "center" },
  buyNowText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  disabledBtn: { opacity: 0.5 },
  whatsappBtn: { backgroundColor: "#25D366", paddingVertical: 14, borderRadius: 14, alignItems: "center", marginTop: 4 },
  whatsappText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  shareBtnFull: {
    backgroundColor: "#EEF0FF", paddingVertical: 14, borderRadius: 14,
    alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: "#6B21A8",
  },
  shareBtnFullText: { color: "#6B21A8", fontWeight: "bold", fontSize: 15 },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginVertical: 24 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937", marginBottom: 16 },
  relatedScroll: { marginBottom: 8 },
  relatedCard: {
    backgroundColor: "#F9FAFB", borderRadius: 14, marginRight: 12,
    width: 140, overflow: "hidden", elevation: 1,
  },
  relatedImage: { width: 140, height: 100 },
  relatedName: { fontSize: 12, fontWeight: "600", color: "#1F2937", padding: 8, paddingBottom: 4 },
  relatedPrice: { fontSize: 13, fontWeight: "bold", color: "#E91E8C", paddingHorizontal: 8, paddingBottom: 8 },
  reviewForm: {
    backgroundColor: "#F9FAFB", borderRadius: 16, padding: 16,
    marginBottom: 20, borderWidth: 1, borderColor: "#E5E7EB",
  },
  reviewFormTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  ratingLabel: { fontSize: 13, color: "#6B7280", marginBottom: 6 },
  starsRow: { flexDirection: "row", marginBottom: 12, gap: 4 },
  star: { fontSize: 28, color: "#D1D5DB" },
  starFilled: { color: "#F59E0B" },
  reviewInput: {
    backgroundColor: "#fff", borderRadius: 10, padding: 12, fontSize: 14,
    color: "#1F2937", borderWidth: 1, borderColor: "#E5E7EB",
    height: 80, textAlignVertical: "top", marginBottom: 12,
  },
  submitBtn: { backgroundColor: "#E91E8C", paddingVertical: 12, borderRadius: 10, alignItems: "center" },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  noReviews: { alignItems: "center", paddingVertical: 24 },
  noReviewsIcon: { fontSize: 40, marginBottom: 8 },
  noReviewsText: { fontSize: 14, color: "#9CA3AF" },
  reviewCard: {
    backgroundColor: "#F9FAFB", borderRadius: 14, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: "#E5E7EB",
  },
  reviewHeader: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  reviewAvatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: "#FDF2F8",
    justifyContent: "center", alignItems: "center", marginRight: 10,
  },
  reviewAvatarText: { fontSize: 18 },
  reviewMeta: { flex: 1 },
  reviewUser: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  reviewDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  reviewRating: { flexDirection: "row" },
  reviewComment: { fontSize: 14, color: "#4B5563", lineHeight: 20 },
});