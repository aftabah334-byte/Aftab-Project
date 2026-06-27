import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking, Clipboard } from "react-native";
import { useRouter } from "expo-router";

export default function PaymentMethods() {
  const router = useRouter();
  const WHATSAPP_NUMBER = "923163560662";

  const methods = [
    { id: "cod", name: "Cash on Delivery", icon: "💵", color: "#059669", bg: "#ECFDF5", type: "cod", detail: "Delivery pe payment" },
    { id: "jazzcash", name: "JazzCash", icon: "🔴", color: "#CC0000", bg: "#FFEEEE", type: "mobile", detail: "03293432114" },
    { id: "easypaisa", name: "Easypaisa", icon: "🟢", color: "#00A651", bg: "#EEFFEE", type: "mobile", detail: "03293432114" },
    { id: "nayapay", name: "NayaPay", icon: "🟣", color: "#6B21A8", bg: "#F3EEFF", type: "mobile", detail: "03293432114" },
    { id: "sadapay", name: "SadaPay", icon: "🔵", color: "#1D4ED8", bg: "#EEF0FF", type: "mobile", detail: "03XX-XXXXXXX" },
    { id: "hbl", name: "HBL", icon: "🏦", color: "#006400", bg: "#EEFFEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "meezan", name: "Meezan Bank", icon: "🏦", color: "#006994", bg: "#EEF8FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "ubl", name: "UBL", icon: "🏦", color: "#003580", bg: "#EEF0FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "mcb", name: "MCB", icon: "🏦", color: "#8B0000", bg: "#FFEEEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "allied", name: "Allied Bank", icon: "🏦", color: "#1E3A5F", bg: "#EEF0FF", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "askari", name: "Askari Bank", icon: "🏦", color: "#2D5016", bg: "#EEFFEE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "habib", name: "Bank Al-Habib", icon: "🏦", color: "#8B4513", bg: "#FFF5EE", type: "bank", detail: "XXXX-XXXX-XXXX" },
    { id: "faysal", name: "Faysal Bank", icon: "🏦", color: "#4B0082", bg: "#F3EEFF", type: "bank", detail: "XXXX-XXXX-XXXX" },
  ];

  const handlePaymentInfo = (method: any) => {
    if (method.type === "mobile") {
      Alert.alert(
        method.name,
        `${method.name} se payment karein!\n\nAccount Number:\n${method.detail}\n\nNumber copy karein aur ${method.name} app mein send money karein!\n\nPayment ke baad screenshot WhatsApp pe bhejein!`,
        [
          { text: "📋 Number Copy Karo", onPress: () => { Clipboard.setString(method.detail); Alert.alert("✅ Copied!", `${method.detail} copy ho gaya!`); } },
          { text: "💬 WhatsApp", onPress: () => { const msg = `*${method.name} Payment*\n\nAccount: ${method.detail}\n\nPayment ke baad screenshot bhejein!`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`); } },
          { text: "Band Karo", style: "cancel" },
        ]
      );
      return;
    }

    if (method.type === "bank") {
      Alert.alert(
        method.name,
        `Bank: ${method.name}\nAccount Title: Aftab Store\nAccount No: ${method.detail}\n\nTransfer ke baad screenshot WhatsApp pe bhejein!`,
        [
          { text: "📋 Account Copy Karo", onPress: () => { Clipboard.setString(method.detail); Alert.alert("✅ Copied!", `${method.detail} copy ho gaya!`); } },
          { text: "💬 WhatsApp", onPress: () => { const msg = `*${method.name} Bank Transfer*\n\nAccount Title: Aftab Store\nAccount No: ${method.detail}\n\nTransfer ke baad screenshot bhejein!`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`); } },
          { text: "Band Karo", style: "cancel" },
        ]
      );
      return;
    }

    Alert.alert(
      "💵 Cash on Delivery",
      `COD se order karein!\n\nDelivery ke waqt payment karein!\nDelivery time: 3-5 working days`,
      [
        { text: "💬 WhatsApp Pe Confirm Karo", onPress: () => { const msg = `*Cash on Delivery Order*\n\nMujhe COD pe order karna hai!`; Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`); } },
        { text: "Band Karo", style: "cancel" },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>💳 Payment Methods</Text>
      </View>

      <ScrollView style={styles.list}>
        <Text style={styles.tip}>💡 Kisi bhi method pe tap karein — number copy karein!</Text>

        <Text style={styles.sectionTitle}>🚚 Delivery Option</Text>
        <TouchableOpacity style={[styles.card, { borderColor: "#059669" }]} onPress={() => handlePaymentInfo(methods[0])}>
          <View style={[styles.iconBox, { backgroundColor: "#ECFDF5" }]}>
            <Text style={styles.iconEmoji}>💵</Text>
          </View>
          <View style={styles.info}>
            <Text style={[styles.name, { color: "#059669" }]}>Cash on Delivery</Text>
            <Text style={styles.detail}>Delivery pe payment karein</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>📱 Mobile Payments</Text>
        {methods.filter(m => m.type === "mobile").map(method => (
          <TouchableOpacity key={method.id} style={[styles.card, { borderColor: method.color }]} onPress={() => handlePaymentInfo(method)}>
            <View style={[styles.iconBox, { backgroundColor: method.bg }]}>
              <View style={[styles.colorBox, { backgroundColor: method.color }]}>
                <Text style={styles.colorBoxText}>{method.name.slice(0, 2).toUpperCase()}</Text>
              </View>
            </View>
            <View style={styles.info}>
              <Text style={[styles.name, { color: method.color }]}>{method.name}</Text>
              <Text style={styles.detail}>📋 {method.detail}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>🏦 Bank Transfer</Text>
        {methods.filter(m => m.type === "bank").map(method => (
          <TouchableOpacity key={method.id} style={[styles.card, { borderColor: method.color }]} onPress={() => handlePaymentInfo(method)}>
            <View style={[styles.iconBox, { backgroundColor: method.bg }]}>
              <View style={[styles.colorBox, { backgroundColor: method.color }]}>
                <Text style={styles.colorBoxText}>{method.name.slice(0, 2).toUpperCase()}</Text>
              </View>
            </View>
            <View style={styles.info}>
              <Text style={[styles.name, { color: method.color }]}>{method.name}</Text>
              <Text style={styles.detail}>Account: {method.detail}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}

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
  tip: { backgroundColor: "#FDF2F8", borderRadius: 10, padding: 12, fontSize: 13, color: "#E91E8C", marginBottom: 16, textAlign: "center" },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#374151", marginBottom: 10, marginTop: 8 },
  card: { backgroundColor: "#fff", borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "center", borderWidth: 1.5, elevation: 2 },
  iconBox: { width: 52, height: 52, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 14 },
  iconEmoji: { fontSize: 26 },
  colorBox: { width: 44, height: 36, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  colorBoxText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  info: { flex: 1 },
  name: { fontSize: 15, fontWeight: "bold" },
  detail: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  arrow: { fontSize: 22, color: "#D1D5DB", fontWeight: "bold" },
});