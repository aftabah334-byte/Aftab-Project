import { View, Text, ScrollView, TouchableOpacity, Switch, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import * as Notifications from 'expo-notifications';

// ✅ TypeScript error fixed: 'as Notifications.NotificationBehavior' add kar diya
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  } as Notifications.NotificationBehavior), 
});

export default function NotificationsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    orderConfirmation: true,
    orderShipped: true,
    orderDelivered: true,
    saleAlerts: true,
    newProducts: false,
    promotions: false,
  });

  // Permission maangne ka logic
  useEffect(() => {
    (async () => {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        Alert.alert("Permission Error", "Notifications chalane ke liye permission chahiye!");
        return;
      }
    })();
  }, []);

  const toggle = (key: string) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof settings] }));
  };

  // ✅ TypeScript error fixed: trigger ko 'null' set kar diya taake fauran chalay
  const triggerLocalNotification = async () => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🛍️ Aftab Store: Flash Sale!",
        body: "Test Notification: Shoes pe 50% off laga hai. Jaldi check karein!",
        data: { data: 'goes here' },
      },
      trigger: null, 
    });
  };

  const items = [
    { id: "orderConfirmation", icon: "✅", title: "Order Confirmation", subtitle: "Jab order place ho" },
    { id: "orderShipped", icon: "🚚", title: "Order Shipped", subtitle: "Jab order ship ho" },
    { id: "orderDelivered", icon: "📦", title: "Order Delivered", subtitle: "Jab order deliver ho" },
    { id: "saleAlerts", icon: "🔥", title: "Sale Alerts", subtitle: "Special sales aur offers" },
    { id: "newProducts", icon: "🆕", title: "New Products", subtitle: "Naye products aane pe" },
    { id: "promotions", icon: "🎁", title: "Promotions", subtitle: "Discount aur promo codes" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🔔 Notifications</Text>
      </View>

      <ScrollView style={styles.list}>

        <View style={styles.infoCard}>
          <Text style={styles.infoText}>
            🔔 Push notifications live app mein aayengi. Niche test button daba kar notification check karein!
          </Text>
        </View>

        {/* Test Button */}
        <TouchableOpacity style={styles.testBtn} onPress={triggerLocalNotification}>
          <Text style={styles.testBtnText}>📲 Ek Test Notification Bhejo</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Notification Settings</Text>
        <View style={styles.card}>
          {items.map((item, index) => (
            <View key={item.id} style={[styles.row, index === items.length - 1 && styles.rowLast]}>
              <View style={styles.iconBox}>
                <Text style={styles.icon}>{item.icon}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>
              </View>
              <Switch
                value={settings[item.id as keyof typeof settings]}
                onValueChange={() => toggle(item.id)}
                trackColor={{ false: "#E5E7EB", true: "#F9A8D4" }}
                thumbColor={settings[item.id as keyof typeof settings] ? "#E91E8C" : "#9CA3AF"}
              />
            </View>
          ))}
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
  infoCard: {
    backgroundColor: "#FEF3C7", borderRadius: 12, padding: 14,
    marginBottom: 16, borderWidth: 1, borderColor: "#F59E0B",
  },
  infoText: { fontSize: 13, color: "#92400E", textAlign: "center", lineHeight: 20 },
  testBtn: {
    backgroundColor: "#1F2937", padding: 14, borderRadius: 12, 
    alignItems: "center", marginBottom: 20, elevation: 2
  },
  testBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#374151", marginBottom: 10 },
  card: { backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", elevation: 2, marginBottom: 16 },
  row: {
    flexDirection: "row", alignItems: "center", padding: 16,
    borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  rowLast: { borderBottomWidth: 0 },
  iconBox: {
    width: 40, height: 40, borderRadius: 10, backgroundColor: "#FDF2F8",
    justifyContent: "center", alignItems: "center", marginRight: 12,
  },
  icon: { fontSize: 20 },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: "600", color: "#1F2937" },
  subtitle: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
});