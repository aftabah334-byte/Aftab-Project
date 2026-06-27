import { View, Text, ScrollView, TouchableOpacity, Image, StyleSheet, Linking, Alert, Clipboard, TextInput, ActivityIndicator } from "react-native";
import { useCart } from "../context/CartContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import { supabase } from "../supabase";

export default function Cart() {
  const { cartItems, removeFromCart, increaseQty, decreaseQty, totalPrice } = useCart();
  const router = useRouter();
  const [selectedPayment, setSelectedPayment] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discount, setDiscount] = useState(0);

  const WHATSAPP_NUMBER = "923163560662";
  const finalTotal = totalPrice - discount;

  const applyCoupon = async () => {
    if (!couponCode.trim()) { Alert.alert("Error", "Coupon code likho!"); return; }
    setCouponLoading(true);
    const { data, error } = await supabase.from("coupons").select("*").eq("code", couponCode.toUpperCase()).eq("is_active", true).single();
    if (error || !data) { Alert.alert("❌ Invalid!", "Yeh coupon code galat hai ya expire ho gaya!"); setCouponLoading(false); return; }
    if (data.expires_at && new Date(data.expires_at) < new Date()) { Alert.alert("❌ Expired!", "Yeh coupon expire ho gaya hai!"); setCouponLoading(false); return; }
    if (data.used_count >= data.max_uses) { Alert.alert("❌ Used!", "Yeh coupon ki limit khatam ho gayi!"); setCouponLoading(false); return; }
    if (totalPrice < data.min_order) { Alert.alert("❌ Error!", `Minimum order Rs.${data.min_order} hona chahiye!`); setCouponLoading(false); return; }
    let discountAmount = data.discount_type === "percentage" ? (totalPrice * data.discount_value) / 100 : data.discount_value;
    setAppliedCoupon(data);
    setDiscount(discountAmount);
    Alert.alert("✅ Applied!", `Coupon apply ho gaya!\nDiscount: Rs.${discountAmount.toFixed(0)}`);
    setCouponLoading(false);
  };

  const removeCoupon = () => { setAppliedCoupon(null); setDiscount(0); setCouponCode(""); };

  const saveOrder = async (paymentMethod: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await supabase.from("orders").insert({
      user_id: session.user.id, items: cartItems, total: finalTotal,
      status: "Pending", payment_method: paymentMethod,
      address: session.user.user_metadata?.address || "",
      phone: session.user.user_metadata?.phone || "",
    });
    if (appliedCoupon) {
      await supabase.from("coupons").update({ used_count: appliedCoupon.used_count + 1 }).eq("id", appliedCoupon.id);
    }
    const pointsEarned = Math.floor(finalTotal / 100) * 10;
    if (pointsEarned > 0) {
      const { data: existingPoints } = await supabase.from("loyalty_points").select("*").eq("user_id", session.user.id).single();
      if (existingPoints) {
        await supabase.from("loyalty_points").update({ points: existingPoints.points + pointsEarned, total_earned: existingPoints.total_earned + pointsEarned }).eq("user_id", session.user.id);
      } else {
        await supabase.from("loyalty_points").insert({ user_id: session.user.id, points: pointsEarned, total_earned: pointsEarned });
      }
      await supabase.from("points_history").insert({ user_id: session.user.id, points: pointsEarned, type: "earned", description: `Order se ${pointsEarned} points mile!` });
    }
  };

  const handleWhatsAppOrder = async () => {
    if (cartItems.length === 0) return;
    await saveOrder("WhatsApp");
    let message = "Assalam o Alaikum! Main yeh products order karna chahta hun:\n\n";
    cartItems.forEach((item, index) => {
      message += `*${index + 1}. ${item.name}*\nQty: ${item.quantity} × Rs.${item.price} = Rs.${(item.quantity * item.price).toFixed(2)}\n\n`;
    });
    message += `*Subtotal: Rs.${totalPrice.toFixed(2)}*\n`;
    if (appliedCoupon) message += `*Discount (${appliedCoupon.code}): -Rs.${discount.toFixed(0)}*\n`;
    message += `*Total: Rs.${finalTotal.toFixed(2)}*\n\nPlease confirm!`;
    Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(message)}`).catch(() => alert("WhatsApp install nahi hai!"));
  };

  const paymentMethods = [
    { id: "cod", name: "Cash on Delivery", icon: "💵", color: "#059669", bg: "#ECFDF5", type: "cod" },
    { id: "jazzcash", name: "JazzCash", abbr: "JC", color: "#CC0000", bg: "#FFEEEE", type: "mobile", detail: "03293432114" },
    { id: "easypaisa", name: "Easypaisa", abbr: "EP", color: "#00A651", bg: "#EEFFEE", type: "mobile", detail: "03293432114" },
    { id: "nayapay", name: "NayaPay", abbr: "NP", color: "#6B21A8", bg: "#F3EEFF", type: "mobile", detail: "03293432114" },
    { id: "sadapay", name: "SadaPay", abbr: "SP", color: "#1D4ED8", bg: "#EEF0FF", type: "mobile", detail: "03XX-XXXXXXX" },
    { id: "hbl", name: "HBL", abbr: "HBL", color: "#006400", bg: "#EEFFEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "meezan", name: "Meezan Bank", abbr: "MB", color: "#006994", bg: "#EEF8FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "ubl", name: "UBL", abbr: "UBL", color: "#003580", bg: "#EEF0FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "mcb", name: "MCB", abbr: "MCB", color: "#8B0000", bg: "#FFEEEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "allied", name: "Allied Bank", abbr: "AB", color: "#1E3A5F", bg: "#EEF0FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "askari", name: "Askari Bank", abbr: "AK", color: "#2D5016", bg: "#EEFFEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "habib", name: "Bank Al-Habib", abbr: "BH", color: "#8B4513", bg: "#FFF5EE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "faysal", name: "Faysal Bank", abbr: "FB", color: "#4B0082", bg: "#F3EEFF", type: "bank", detail: "XXXX-XXXX-XXXX" },
  ];

  const handlePayment = async (method: any) => {
    setSelectedPayment(method.id);
    if (method.id === "cod") {
      await saveOrder("Cash on Delivery");
      Alert.alert("💵 Cash on Delivery", `Total: Rs.${finalTotal.toFixed(2)}\n\nDelivery pe payment karein!`, [
        { text: "💬 WhatsApp Pe Confirm Karo", onPress: () => { const msg = `*COD Order*\n\nTotal: Rs.${finalTotal.toFixed(2)}\nPayment: Cash on Delivery`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`).catch(() => alert("WhatsApp install nahi hai!")); } },
        { text: "Band Karo", style: "cancel" },
      ]);
      return;
    }
    if (method.type === "mobile") {
      Alert.alert(method.name, `Account: ${method.detail}\nTotal: Rs.${finalTotal.toFixed(2)}`, [
        { text: "📋 Number Copy Karo", onPress: () => { Clipboard.setString(method.detail); Alert.alert("✅ Copied!"); } },
        { text: "💬 WhatsApp", onPress: async () => { await saveOrder(method.name); const msg = `*${method.name} Payment*\n\nAccount: ${method.detail}\nTotal: Rs.${finalTotal.toFixed(2)}`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`).catch(() => alert("WhatsApp install nahi hai!")); } },
        { text: "Band Karo", style: "cancel" },
      ]);
      return;
    }
    if (method.type === "bank") {
      Alert.alert(method.name, `Account: ${method.detail}\nTotal: Rs.${finalTotal.toFixed(2)}`, [
        { text: "📋 Account Copy Karo", onPress: () => { Clipboard.setString(method.detail); Alert.alert("✅ Copied!"); } },
        { text: "💬 WhatsApp", onPress: async () => { await saveOrder(method.name); const msg = `*${method.name} Transfer*\n\nAccount: ${method.detail}\nTotal: Rs.${finalTotal.toFixed(2)}`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`).catch(() => alert("WhatsApp install nahi hai!")); } },
        { text: "Band Karo", style: "cancel" },
      ]);
    }
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🛒</Text>
        <Text style={styles.emptyTitle}>Cart Khali Hai!</Text>
        <Text style={styles.emptySubtitle}>Koi product add nahi kiya</Text>
        <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
          <Text style={styles.shopBtnText}>Shopping Karo</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🛒 My Cart</Text>
        <Text style={styles.headerSubtitle}>{cartItems.length} items</Text>
      </View>

      <ScrollView style={styles.itemsList}>

        {/* Cart Items */}
        {cartItems.map((item, index) => (
          <View key={index} style={styles.cartItem}>
            <Image source={{ uri: item.image }} style={styles.itemImage} resizeMode="cover" />
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.itemPrice}>Rs.{item.price}</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQty(item.id)}><Text style={styles.qtyBtnText}>−</Text></TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => increaseQty(item.id)}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
              </View>
            </View>
            <View style={styles.itemRight}>
              <Text style={styles.itemTotal}>Rs.{(item.price * item.quantity).toFixed(2)}</Text>
              <TouchableOpacity style={styles.removeBtn} onPress={() => removeFromCart(item.id)}>
                <Text style={styles.removeBtnText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Coupon */}
        <View style={styles.couponCard}>
          <Text style={styles.couponTitle}>🎟️ Coupon Code</Text>
          {appliedCoupon ? (
            <View style={styles.appliedCoupon}>
              <View>
                <Text style={styles.appliedCode}>✅ {appliedCoupon.code}</Text>
                <Text style={styles.appliedDiscount}>{appliedCoupon.discount_type === "percentage" ? `${appliedCoupon.discount_value}% off` : `Rs.${appliedCoupon.discount_value} off`}</Text>
              </View>
              <TouchableOpacity style={styles.removeCodeBtn} onPress={removeCoupon}>
                <Text style={styles.removeCodeBtnText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.couponRow}>
              <TextInput style={styles.couponInput} placeholder="WELCOME10" placeholderTextColor="#9CA3AF" value={couponCode} onChangeText={setCouponCode} autoCapitalize="characters" />
              <TouchableOpacity style={styles.couponBtn} onPress={applyCoupon} disabled={couponLoading}>
                {couponLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.couponBtnText}>Apply</Text>}
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.couponHint}>💡 Try: WELCOME10, SAVE50, AFTAB20</Text>
        </View>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal:</Text>
            <Text style={styles.summaryValue}>Rs.{totalPrice.toFixed(2)}</Text>
          </View>
          {appliedCoupon && (
            <View style={styles.summaryRow}>
              <Text style={styles.discountLabel}>Discount ({appliedCoupon.code}):</Text>
              <Text style={styles.discountValue}>-Rs.{discount.toFixed(0)}</Text>
            </View>
          )}
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery:</Text>
            <Text style={styles.deliveryFree}>FREE 🎉</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalValue}>Rs.{finalTotal.toFixed(2)}</Text>
          </View>
        </View>

        {/* WhatsApp */}
        <TouchableOpacity style={styles.whatsappBtn} onPress={handleWhatsAppOrder}>
          <Text style={styles.whatsappText}>📱 WhatsApp Pe Order Karo</Text>
        </TouchableOpacity>

        {/* Payment Methods */}
        <Text style={styles.paymentTitle}>💳 Payment Method Chunein</Text>

        <Text style={styles.paymentSection}>🚚 Delivery Option</Text>
        <TouchableOpacity style={[styles.codCard, selectedPayment === "cod" && styles.selectedCard]} onPress={() => handlePayment(paymentMethods[0])}>
          <Text style={styles.codIcon}>💵</Text>
          <View style={styles.codInfo}>
            <Text style={styles.codTitle}>Cash on Delivery</Text>
            <Text style={styles.codSubtitle}>Delivery pe payment karein</Text>
          </View>
          <View style={[styles.codBadge, selectedPayment === "cod" && styles.codBadgeActive]}>
            <Text style={[styles.codBadgeText, selectedPayment === "cod" && styles.codBadgeTextActive]}>{selectedPayment === "cod" ? "✓" : "SELECT"}</Text>
          </View>
        </TouchableOpacity>

        <Text style={styles.paymentSection}>📱 Mobile Payments</Text>
        <View style={styles.paymentGrid}>
          {paymentMethods.filter(p => p.type === "mobile").map(method => (
            <TouchableOpacity key={method.id} style={[styles.paymentCard, { borderColor: method.color }, selectedPayment === method.id && styles.selectedCard]} onPress={() => handlePayment(method)}>
              <View style={[styles.abbrBox, { backgroundColor: method.color }]}>
                <Text style={styles.abbrText}>{method.abbr}</Text>
              </View>
              <Text style={[styles.paymentName, { color: method.color }]}>{method.name}</Text>
              <Text style={styles.copyHint}>📋 Tap to copy</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.paymentSection}>🏦 Bank Transfer</Text>
        <View style={styles.paymentGrid}>
          {paymentMethods.filter(p => p.type === "bank").map(method => (
            <TouchableOpacity key={method.id} style={[styles.paymentCard, { borderColor: method.color }, selectedPayment === method.id && styles.selectedCard]} onPress={() => handlePayment(method)}>
              <View style={[styles.abbrBox, { backgroundColor: method.color }]}>
                <Text style={styles.abbrText}>{method.abbr}</Text>
              </View>
              <Text style={[styles.paymentName, { color: method.color }]}>{method.name}</Text>
              <Text style={styles.copyHint}>📋 Tap to copy</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  emptyIcon: { fontSize: 72, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: "bold", color: "#1F2937", marginBottom: 8 },
  emptySubtitle: { fontSize: 14, color: "#9CA3AF", marginBottom: 24 },
  shopBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  shopBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: { backgroundColor: "#E91E8C", paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20 },
  headerTitle: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  headerSubtitle: { color: "#f9a8d4", fontSize: 13, marginTop: 4 },
  itemsList: { flex: 1, padding: 16 },
  cartItem: { backgroundColor: "#fff", borderRadius: 16, padding: 12, marginBottom: 12, flexDirection: "row", elevation: 2 },
  itemImage: { width: 80, height: 80, borderRadius: 12 },
  itemInfo: { flex: 1, paddingHorizontal: 12 },
  itemName: { fontSize: 14, fontWeight: "600", color: "#1F2937", marginBottom: 4 },
  itemPrice: { fontSize: 14, color: "#E91E8C", fontWeight: "bold", marginBottom: 8 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyBtn: { backgroundColor: "#F3F4F6", width: 30, height: 30, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  qtyBtnText: { fontSize: 18, color: "#1F2937", fontWeight: "bold" },
  qtyText: { fontSize: 16, fontWeight: "bold", color: "#1F2937", minWidth: 24, textAlign: "center" },
  itemRight: { alignItems: "flex-end", justifyContent: "space-between" },
  itemTotal: { fontSize: 16, fontWeight: "bold", color: "#1F2937" },
  removeBtn: { padding: 4 },
  removeBtnText: { fontSize: 20 },
  couponCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2 },
  couponTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  couponRow: { flexDirection: "row", gap: 8 },
  couponInput: { flex: 1, backgroundColor: "#F9FAFB", borderRadius: 10, padding: 12, fontSize: 14, color: "#1F2937", borderWidth: 1, borderColor: "#E5E7EB", fontWeight: "bold", letterSpacing: 2 },
  couponBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 20, borderRadius: 10, justifyContent: "center" },
  couponBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  couponHint: { fontSize: 11, color: "#9CA3AF", marginTop: 8 },
  appliedCoupon: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#D1FAE5", borderRadius: 10, padding: 12 },
  appliedCode: { fontSize: 14, fontWeight: "bold", color: "#065F46" },
  appliedDiscount: { fontSize: 12, color: "#059669", marginTop: 2 },
  removeCodeBtn: { backgroundColor: "#FEE2E2", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  removeCodeBtnText: { color: "#EF4444", fontWeight: "bold", fontSize: 12 },
  summaryCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: "#6B7280" },
  summaryValue: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  discountLabel: { fontSize: 14, color: "#059669" },
  discountValue: { fontSize: 14, fontWeight: "600", color: "#059669" },
  deliveryFree: { fontSize: 14, fontWeight: "600", color: "#10B981" },
  totalRow: { borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 8, marginTop: 4, marginBottom: 0 },
  totalLabel: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  totalValue: { fontSize: 18, fontWeight: "bold", color: "#E91E8C" },
  whatsappBtn: { backgroundColor: "#25D366", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginBottom: 20 },
  whatsappText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  paymentTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  paymentSection: { fontSize: 14, fontWeight: "600", color: "#6B7280", marginBottom: 10, marginTop: 4 },
  codCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: "#059669", elevation: 2 },
  codIcon: { fontSize: 32, marginRight: 12 },
  codInfo: { flex: 1 },
  codTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937" },
  codSubtitle: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  codBadge: { borderWidth: 1, borderColor: "#059669", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  codBadgeActive: { backgroundColor: "#059669" },
  codBadgeText: { fontSize: 11, fontWeight: "bold", color: "#059669" },
  codBadgeTextActive: { color: "#fff" },
  selectedCard: { backgroundColor: "#FDF2F8" },
  paymentGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  paymentCard: { backgroundColor: "#fff", borderWidth: 2, borderRadius: 12, padding: 12, alignItems: "center", width: "47%", elevation: 2 },
  abbrBox: { width: 60, height: 36, borderRadius: 8, justifyContent: "center", alignItems: "center", marginBottom: 6 },
  abbrText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  paymentName: { fontSize: 12, fontWeight: "bold", textAlign: "center" },
  copyHint: { fontSize: 10, color: "#9CA3AF", marginTop: 3 },
});
