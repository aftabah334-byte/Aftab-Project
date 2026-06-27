import { View, Text, StyleSheet, TouchableOpacity, Linking, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import MapView, { Marker, Circle, PROVIDER_DEFAULT, UrlTile, Polyline } from "react-native-maps";
import { supabase } from "../supabase";

const STORE_LOCATION = {
  latitude: 24.924982,
  longitude: 67.130851,
  name: "Aftab Store",
  address: "Karachi, Pakistan",
};

const DELIVERY_RADIUS = 15000;

export default function StoreLocation() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("store");
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<any>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });
    setOrders(data || []);
    if (data && data.length > 0) setSelectedOrder(data[0]);
  };

  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${STORE_LOCATION.latitude},${STORE_LOCATION.longitude}`;
    Linking.openURL(url).catch(() => Alert.alert("Error", "Maps app nahi khuli!"));
  };

  const openDeliveryAddress = (address: string) => {
    const url = `https://www.google.com/maps/search/${encodeURIComponent(address)}`;
    Linking.openURL(url).catch(() => Alert.alert("Error", "Maps app nahi khuli!"));
  };

  const getStatusColor = (status: string) => {
    if (status === "Delivered") return "#059669";
    if (status === "Shipped") return "#1E40AF";
    if (status === "Pending") return "#D97706";
    return "#EF4444";
  };

  const tabs = [
    { id: "store", icon: "🏪", label: "Store" },
    { id: "tracking", icon: "🚚", label: "Tracking" },
    { id: "delivery", icon: "📍", label: "Delivery" },
    { id: "orders", icon: "📦", label: "Orders" },
  ];

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🗺️ Maps & Tracking</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* STORE LOCATION TAB */}
      {activeTab === "store" && (
        <View style={styles.flex}>
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={{
              latitude: STORE_LOCATION.latitude,
              longitude: STORE_LOCATION.longitude,
              latitudeDelta: 0.3,
              longitudeDelta: 0.3,
            }}
          >
            <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
            <Marker
              coordinate={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
              title={STORE_LOCATION.name}
              description={STORE_LOCATION.address}
            />
            <Circle
              center={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
              radius={DELIVERY_RADIUS}
              fillColor="rgba(233, 30, 140, 0.1)"
              strokeColor="rgba(233, 30, 140, 0.5)"
              strokeWidth={2}
            />
          </MapView>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🏪</Text>
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>{STORE_LOCATION.name}</Text>
                <Text style={styles.infoAddress}>{STORE_LOCATION.address}</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🚚</Text>
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>Delivery Area</Text>
                <Text style={styles.infoAddress}>15km radius mein delivery available!</Text>
              </View>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>⏰</Text>
              <View style={styles.infoText}>
                <Text style={styles.infoTitle}>Store Hours</Text>
                <Text style={styles.infoAddress}>Mon-Sat: 9am - 9pm</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.directionsBtn} onPress={openGoogleMaps}>
              <Text style={styles.directionsBtnText}>🗺️ Directions Lo</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* ORDER TRACKING TAB */}
      {activeTab === "tracking" && (
        <View style={styles.flex}>
          {orders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>Koi order nahi abhi!</Text>
              <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
                <Text style={styles.shopBtnText}>Shopping Karo</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.flex}>
              <MapView
                style={styles.mapSmall}
                provider={PROVIDER_DEFAULT}
                initialRegion={{
                  latitude: STORE_LOCATION.latitude,
                  longitude: STORE_LOCATION.longitude,
                  latitudeDelta: 0.5,
                  longitudeDelta: 0.5,
                }}
              >
                <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
                <Marker
                  coordinate={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
                  title="Aftab Store"
                  pinColor="#E91E8C"
                />
                {selectedOrder?.address && (
                  <Marker
                    coordinate={{ latitude: STORE_LOCATION.latitude - 0.05, longitude: STORE_LOCATION.longitude + 0.05 }}
                    title="Delivery Location"
                    pinColor="#059669"
                  />
                )}
              </MapView>

              <ScrollView style={styles.ordersList}>
                <Text style={styles.ordersListTitle}>📦 Orders Select Karo:</Text>
                {orders.map((order) => (
                  <TouchableOpacity
                    key={order.id}
                    style={[styles.orderSelectCard, selectedOrder?.id === order.id && styles.orderSelectCardActive]}
                    onPress={() => setSelectedOrder(order)}
                  >
                    <View style={styles.orderSelectLeft}>
                      <Text style={styles.orderSelectId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                      <Text style={styles.orderSelectDate}>
                        {new Date(order.created_at).toLocaleDateString("en-PK")}
                      </Text>
                    </View>
                    <View style={[styles.orderStatusBadge, { backgroundColor: getStatusColor(order.status) + "20" }]}>
                      <Text style={[styles.orderStatusText, { color: getStatusColor(order.status) }]}>
                        {order.status === "Pending" ? "⏳" : order.status === "Shipped" ? "🚚" : order.status === "Delivered" ? "✅" : "❌"} {order.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      )}

      {/* DELIVERY AREA TAB */}
      {activeTab === "delivery" && (
        <View style={styles.flex}>
          <MapView
            style={styles.map}
            provider={PROVIDER_DEFAULT}
            initialRegion={{
              latitude: STORE_LOCATION.latitude,
              longitude: STORE_LOCATION.longitude,
              latitudeDelta: 0.5,
              longitudeDelta: 0.5,
            }}
          >
            <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} flipY={false} />
            <Marker
              coordinate={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
              title="Aftab Store"
            />
            <Circle
              center={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
              radius={DELIVERY_RADIUS}
              fillColor="rgba(233, 30, 140, 0.15)"
              strokeColor="#E91E8C"
              strokeWidth={3}
            />
            <Circle
              center={{ latitude: STORE_LOCATION.latitude, longitude: STORE_LOCATION.longitude }}
              radius={5000}
              fillColor="rgba(16, 185, 129, 0.15)"
              strokeColor="#10B981"
              strokeWidth={2}
            />
          </MapView>
          <View style={styles.deliveryLegend}>
            <Text style={styles.legendTitle}>🚚 Delivery Zones</Text>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: "#10B981" }]} />
              <Text style={styles.legendText}>0-5km — Same Day Delivery</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: "#E91E8C" }]} />
              <Text style={styles.legendText}>5-15km — Next Day Delivery</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: "#9CA3AF" }]} />
              <Text style={styles.legendText}>15km+ — 3-5 Days Delivery</Text>
            </View>
          </View>
        </View>
      )}

      {/* MY ORDERS ADDRESSES TAB */}
      {activeTab === "orders" && (
        <ScrollView style={styles.addressList}>
          <Text style={styles.addressListTitle}>📍 Order Delivery Addresses</Text>
          {orders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>📦</Text>
              <Text style={styles.emptyText}>Koi order nahi!</Text>
            </View>
          ) : (
            orders.map((order) => (
              <View key={order.id} style={styles.addressCard}>
                <View style={styles.addressCardHeader}>
                  <Text style={styles.addressCardId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                  <View style={[styles.orderStatusBadge, { backgroundColor: getStatusColor(order.status) + "20" }]}>
                    <Text style={[styles.orderStatusText, { color: getStatusColor(order.status) }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>
                <View style={styles.addressCardRow}>
                  <Text style={styles.addressCardIcon}>📍</Text>
                  <Text style={styles.addressCardText}>{order.address || "Address nahi diya"}</Text>
                </View>
                <View style={styles.addressCardRow}>
                  <Text style={styles.addressCardIcon}>📞</Text>
                  <Text style={styles.addressCardText}>{order.phone || "Phone nahi diya"}</Text>
                </View>
                <View style={styles.addressCardRow}>
                  <Text style={styles.addressCardIcon}>💳</Text>
                  <Text style={styles.addressCardText}>{order.payment_method}</Text>
                </View>
                {order.address && (
                  <TouchableOpacity
                    style={styles.mapBtn}
                    onPress={() => openDeliveryAddress(order.address)}
                  >
                    <Text style={styles.mapBtnText}>🗺️ Maps Mein Dekho</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
          <View style={{ height: 40 }} />
        </ScrollView>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  flex: { flex: 1 },
  header: {
    backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 16,
  },
  backText: { color: "#fff", fontSize: 16 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  tabs: {
    flexDirection: "row", backgroundColor: "#fff",
    borderBottomWidth: 1, borderBottomColor: "#F3F4F6",
  },
  tab: { flex: 1, alignItems: "center", paddingVertical: 10, gap: 2 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: "#E91E8C" },
  tabIcon: { fontSize: 18 },
  tabText: { fontSize: 10, color: "#9CA3AF", fontWeight: "600" },
  tabTextActive: { color: "#E91E8C" },
  map: { flex: 1 },
  mapSmall: { height: 220 },
  infoCard: {
    backgroundColor: "#fff", padding: 20, elevation: 8,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 14, gap: 12 },
  infoIcon: { fontSize: 24 },
  infoText: { flex: 1 },
  infoTitle: { fontSize: 14, fontWeight: "bold", color: "#1F2937" },
  infoAddress: { fontSize: 12, color: "#6B7280", marginTop: 2 },
  directionsBtn: {
    backgroundColor: "#E91E8C", paddingVertical: 14,
    borderRadius: 12, alignItems: "center", marginTop: 4,
  },
  directionsBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  deliveryLegend: {
    backgroundColor: "#fff", padding: 20, elevation: 8,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  legendTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  legendRow: { flexDirection: "row", alignItems: "center", marginBottom: 10, gap: 10 },
  legendDot: { width: 16, height: 16, borderRadius: 8 },
  legendText: { fontSize: 13, color: "#4B5563" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: "#9CA3AF", marginBottom: 16 },
  shopBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  shopBtnText: { color: "#fff", fontWeight: "bold" },
  ordersList: { flex: 1, padding: 12 },
  ordersListTitle: { fontSize: 14, fontWeight: "bold", color: "#1F2937", marginBottom: 8 },
  orderSelectCard: {
    backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 8,
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    borderWidth: 1, borderColor: "#E5E7EB", elevation: 1,
  },
  orderSelectCardActive: { borderColor: "#E91E8C", backgroundColor: "#FDF2F8" },
  orderSelectLeft: {},
  orderSelectId: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  orderSelectDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  orderStatusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  orderStatusText: { fontSize: 11, fontWeight: "bold" },
  addressList: { flex: 1, padding: 16 },
  addressListTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12 },
  addressCard: {
    backgroundColor: "#fff", borderRadius: 14, padding: 14,
    marginBottom: 12, elevation: 2,
  },
  addressCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  addressCardId: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  addressCardRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  addressCardIcon: { fontSize: 14 },
  addressCardText: { fontSize: 13, color: "#4B5563", flex: 1 },
  mapBtn: {
    backgroundColor: "#EEF0FF", paddingVertical: 10, borderRadius: 10,
    alignItems: "center", marginTop: 8,
  },
  mapBtnText: { color: "#6B21A8", fontWeight: "bold", fontSize: 13 },
});
