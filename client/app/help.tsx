import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking, TextInput, Alert, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { supabase } from "../supabase";

const faqs = [
  { q: "Order kaise karo?", a: "Product select karo → Cart mein add karo → Payment method chunein → WhatsApp pe confirm karo!" },
  { q: "Delivery kitne din mein hogi?", a: "3-5 working days mein delivery ho jati hai. COD orders mein thoda zyada waqt lag sakta hai." },
  { q: "Return policy kya hai?", a: "7 din ke andar return kar sakte hain. Product original condition mein hona chahiye." },
  { q: "Payment safe hai?", a: "Haan! Hum JazzCash, Easypaisa aur bank transfer accept karte hain. Sab secure hai." },
  { q: "Order track kaise karein?", a: "Profile → My Orders mein jao. Wahan aapke sare orders ka status dikh jayega." },
  { q: "Discount code kahan daalen?", a: "Cart screen pe 'Promo Code' field mein apna code daalo aur Apply dabao." },
  { q: "Account kaise banayein?", a: "Login screen pe 'Sign Up' dabao → Email aur password daalo → Account ban jayega!" },
];

export default function Help() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const WHATSAPP_NUMBER = "923163560662"; // Apna number likho
  const SUPPORT_EMAIL = "aftabah334@gmail.com"; // Apni real Gmail likho

  const handleSendMessage = async () => {
    if (!message.trim()) {
      Alert.alert("Error", "Message likho pehle!");
      return;
    }
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userEmail = session?.user?.email || "Guest";
      const whatsappMsg = `*Help Request — Aftab Store*\n\nName: ${name || userEmail}\nEmail: ${userEmail}\n\nMessage:\n${message}`;
      const url = `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(whatsappMsg)}`;
      await Linking.openURL(url);
      setMessage("");
      setName("");
      Alert.alert("✅ Bhej Diya!", "Hum jald jawab denge!");
    } catch (e) {
      Alert.alert("Error", "WhatsApp install nahi hai!");
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>❓ Help & Support</Text>
      </View>

      <ScrollView style={styles.list}>

        {/* Contact Buttons */}
        <Text style={styles.sectionTitle}>📞 Hum Se Rabta Karein</Text>
        <View style={styles.contactRow}>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: "#25D366" }]}
            onPress={() => Linking.openURL(`whatsapp://send?phone=${WHATSAPP_NUMBER}&text=Assalam o Alaikum! Mujhe help chahiye.`)}
          >
            <Text style={styles.contactBtnIcon}>💬</Text>
            <Text style={styles.contactBtnText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: "#3B82F6" }]}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
          >
            <Text style={styles.contactBtnIcon}>📧</Text>
            <Text style={styles.contactBtnText}>Email</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.contactBtn, { backgroundColor: "#E91E8C" }]}
            onPress={() => Linking.openURL(`tel:+${WHATSAPP_NUMBER}`)}
          >
            <Text style={styles.contactBtnIcon}>📞</Text>
            <Text style={styles.contactBtnText}>Call</Text>
          </TouchableOpacity>
        </View>

        {/* Send Message */}
        <Text style={styles.sectionTitle}>✉️ Message Bhejein</Text>
        <View style={styles.messageCard}>
          <TextInput
            style={styles.input}
            placeholder="Apna naam (optional)"
            placeholderTextColor="#9CA3AF"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Apna masla ya sawal likhein..."
            placeholderTextColor="#9CA3AF"
            value={message}
            onChangeText={setMessage}
            multiline
            numberOfLines={4}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={handleSendMessage}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.sendBtnText}>📤 WhatsApp Pe Bhejein</Text>
            }
          </TouchableOpacity>
        </View>

        {/* FAQs */}
        <Text style={styles.sectionTitle}>❓ Aksar Pooche Jane Wale Sawal</Text>
        {faqs.map((faq, index) => (
          <TouchableOpacity
            key={index}
            style={styles.faqCard}
            onPress={() => setOpenFaq(openFaq === index ? null : index)}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQ}>{faq.q}</Text>
              <Text style={styles.faqArrow}>{openFaq === index ? "▲" : "▼"}</Text>
            </View>
            {openFaq === index && (
              <Text style={styles.faqA}>{faq.a}</Text>
            )}
          </TouchableOpacity>
        ))}

        {/* App Info */}
        <View style={styles.infoCard}>
          <Text style={styles.infoText}>📱 Aftab Store v1.0.0</Text>
          <Text style={styles.infoText}>👨‍💻 Developed by Aftab Ali</Text>
          <Text style={styles.infoText}>📧 {SUPPORT_EMAIL}</Text>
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
  contactRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  contactBtn: {
    flex: 1, borderRadius: 14, paddingVertical: 14,
    alignItems: "center", elevation: 2,
  },
  contactBtnIcon: { fontSize: 24, marginBottom: 4 },
  contactBtnText: { color: "#fff", fontWeight: "bold", fontSize: 12 },
  messageCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    marginBottom: 16, elevation: 2,
  },
  input: {
    backgroundColor: "#F9FAFB", borderRadius: 10, padding: 12,
    fontSize: 14, color: "#1F2937", borderWidth: 1,
    borderColor: "#E5E7EB", marginBottom: 10,
  },
  textArea: { height: 100, textAlignVertical: "top" },
  sendBtn: {
    backgroundColor: "#25D366", paddingVertical: 14,
    borderRadius: 12, alignItems: "center",
  },
  sendBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  faqCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16,
    marginBottom: 10, elevation: 1,
  },
  faqHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  faqQ: { fontSize: 14, fontWeight: "600", color: "#1F2937", flex: 1, marginRight: 8 },
  faqArrow: { fontSize: 12, color: "#9CA3AF" },
  faqA: { fontSize: 13, color: "#6B7280", marginTop: 10, lineHeight: 20 },
  infoCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 16,
    marginTop: 8, alignItems: "center", gap: 6,
  },
  infoText: { fontSize: 13, color: "#6B7280" },
});