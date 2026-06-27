import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Modal } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

const statusSteps = ["Pending", "Shipped", "Delivered"];

const statusColor: any = {
  Delivered: { bg: "#D1FAE5", text: "#065F46" },
  Shipped: { bg: "#DBEAFE", text: "#1E40AF" },
  Pending: { bg: "#FEF3C7", text: "#92400E" },
  Cancelled: { bg: "#FEE2E2", text: "#991B1B" },
};

const statusIcon: any = {
  Delivered: "✅",
  Shipped: "🚚",
  Pending: "⏳",
  Cancelled: "❌",
};

export default function MyOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [trackingModal, setTrackingModal] = useState(false);

  useEffect(() => { loadOrders(); }, []);

  const loadOrders = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setLoading(false); router.replace("/login"); return; }
      const { data, error } = await supabase
        .from("orders").select("*").eq("user_id", session.user.id)
        .order("created_at", { ascending: false });
      if (!error) setOrders(data || []);
    } catch (e) { console.log("Error:", e); }
    setLoading(false);
  };

  const openTracking = (order: any) => {
    setSelectedOrder(order);
    setTrackingModal(true);
  };

  const getStepStatus = (step: string, currentStatus: string) => {
    if (currentStatus === "Cancelled") return "cancelled";
    const currentIndex = statusSteps.indexOf(currentStatus);
    const stepIndex = statusSteps.indexOf(step);
    if (stepIndex < currentIndex) return "done";
    if (stepIndex === currentIndex) return "active";
    return "pending";
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Orders load ho rahi hain...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📦 My Orders</Text>
        <Text style={styles.headerCount}>{orders.length} orders</Text>
      </View>

      <ScrollView style={styles.list}>
        {orders.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>Koi Order Nahi!</Text>
            <Text style={styles.emptySubtitle}>Abhi koi order nahi kiya</Text>
            <TouchableOpacity style={styles.shopBtn} onPress={() => router.push("/")}>
              <Text style={styles.shopBtnText}>Shopping Karo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          orders.map((order) => (
            <View key={order.id} style={styles.orderCard}>

              {/* Order Header */}
              <View style={styles.orderHeader}>
                <Text style={styles.orderId}>#{order.id.slice(0, 8).toUpperCase()}</Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor[order.status]?.bg || "#F3F4F6" }]}>
                  <Text style={[styles.statusText, { color: statusColor[order.status]?.text || "#6B7280" }]}>
                    {statusIcon[order.status] || "📦"} {order.status}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Mini Tracker */}
              {order.status !== "Cancelled" && (
                <View style={styles.miniTracker}>
                  {statusSteps.map((step, index) => {
                    const stepStatus = getStepStatus(step, order.status);
                    return (
                      <View key={step} style={styles.miniStepRow}>
                        <View style={styles.miniStepLeft}>
                          <View style={[
                            styles.miniDot,
                            stepStatus === "done" && styles.miniDotDone,
                            stepStatus === "active" && styles.miniDotActive,
                          ]}>
                            <Text style={styles.miniDotText}>
                              {stepStatus === "done" ? "✓" : index + 1}
                            </Text>
                          </View>
                          {index < statusSteps.length - 1 && (
                            <View style={[styles.miniLine, stepStatus === "done" && styles.miniLineDone]} />
                          )}
                        </View>
                        <Text style={[
                          styles.miniStepText,
                          stepStatus === "active" && styles.miniStepTextActive,
                          stepStatus === "done" && styles.miniStepTextDone,
                        ]}>
                          {step === "Pending" ? "⏳ Order Pending" :
                           step === "Shipped" ? "🚚 Order Shipped" :
                           "✅ Order Delivered"}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Items */}
              <Text style={styles.itemsLabel}>Products:</Text>
              {order.items?.map((item: any, i: number) => (
                <View key={i} style={styles.itemRow}>
                  <Text style={styles.itemText}>• {item.name}</Text>
                  <Text style={styles.itemQty}>x{item.quantity}</Text>
                </View>
              ))}

              {order.address ? (
                <View style={styles.addressRow}>
                  <Text style={styles.addressLabel}>📍</Text>
                  <Text style={styles.addressText}>{order.address}</Text>
                </View>
              ) : null}

              <View style={styles.paymentRow}>
                <Text style={styles.paymentLabel}>💳</Text>
                <Text style={styles.paymentText}>{order.payment_method}</Text>
              </View>

              {/* Footer */}
              <View style={styles.orderFooter}>
                <Text style={styles.orderDate}>
                  📅 {new Date(order.created_at).toLocaleDateString("en-PK", {
                    day: "numeric", month: "long", year: "numeric"
                  })}
                </Text>
                <View style={styles.footerRight}>
                  <Text style={styles.orderTotal}>Rs. {order.total}</Text>
                  <TouchableOpacity style={styles.trackBtn} onPress={() => openTracking(order)}>
                    <Text style={styles.trackBtnText}>🔍 Track</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.invoiceBtn}
                    onPress={() => router.push(`/invoice?orderId=${order.id}` as any)}
                  >
                    <Text style={styles.invoiceBtnText}>🧾 Invoice</Text>
                  </TouchableOpacity>
                </View>
              </View>

            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Tracking Modal */}
      <Modal visible={trackingModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>🔍 Order Tracking</Text>
              <TouchableOpacity onPress={() => setTrackingModal(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedOrder && (
              <>
                <Text style={styles.trackingOrderId}>
                  Order #{selectedOrder.id.slice(0, 8).toUpperCase()}
                </Text>
                <Text style={styles.trackingDate}>
                  {new Date(selectedOrder.created_at).toLocaleDateString("en-PK", {
                    day: "numeric", month: "long", year: "numeric"
                  })}
                </Text>

                {selectedOrder.status === "Cancelled" ? (
                  <View style={styles.cancelledBox}>
                    <Text style={styles.cancelledIcon}>❌</Text>
                    <Text style={styles.cancelledText}>Order Cancel Ho Gaya!</Text>
                  </View>
                ) : (
                  <View style={styles.trackerContainer}>
                    {statusSteps.map((step, index) => {
                      const stepStatus = getStepStatus(step, selectedOrder.status);
                      const isLast = index === statusSteps.length - 1;
                      return (
                        <View key={step} style={styles.trackerStep}>
                          <View style={styles.trackerLeft}>
                            <View style={[
                              styles.trackerDot,
                              stepStatus === "done" && styles.trackerDotDone,
                              stepStatus === "active" && styles.trackerDotActive,
                            ]}>
                              <Text style={styles.trackerDotText}>
                                {stepStatus === "done" ? "✓" : stepStatus === "active" ? "●" : "○"}
                              </Text>
                            </View>
                            {!isLast && (
                              <View style={[styles.trackerLine, stepStatus === "done" && styles.trackerLineDone]} />
                            )}
                          </View>
                          <View style={styles.trackerRight}>
                            <Text style={[
                              styles.trackerStepTitle,
                              stepStatus === "active" && { color: "#E91E8C" },
                              stepStatus === "done" && { color: "#059669" },
                            ]}>
                              {step === "Pending" ? "⏳ Order Received" :
                               step === "Shipped" ? "🚚 Order Shipped" :
                               "✅ Order Delivered"}
                            </Text>
                            <Text style={styles.trackerStepDesc}>
                              {step === "Pending" ? "Aapka order receive ho gaya!" :
                               step === "Shipped" ? "Aapka order raste mein hai!" :
                               "Aapka order deliver ho gaya!"}
                            </Text>
                            {stepStatus === "active" && (
                              <View style={styles.activeBadge}>
                                <Text style={styles.activeBadgeText}>● Current Status</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}

                <Text style={styles.trackingItemsTitle}>📦 Order Items:</Text>
                {selectedOrder.items?.map((item: any, i: number) => (
                  <View key={i} style={styles.trackingItem}>
                    <Text style={styles.trackingItemName}>{item.name}</Text>
                    <Text style={styles.trackingItemQty}>x{item.quantity} — Rs.{item.price * item.quantity}</Text>
                  </View>
                ))}

                <View style={styles.trackingTotal}>
                  <Text style={styles.trackingTotalLabel}>Total:</Text>
                  <Text style={styles.trackingTotalValue}>Rs.{selectedOrder.total}</Text>
                </View>

                {/* Invoice Button in Modal */}
                <TouchableOpacity
                  style={styles.invoiceModalBtn}
                  onPress={() => {
                    setTrackingModal(false);
                    router.push(`/invoice?orderId=${selectedOrder.id}` as any);
                  }}
                >
                  <Text style={styles.invoiceModalBtnText}>🧾 Invoice Dekhein</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, color: "#6B7280", fontSize: 14 },
  header: {
    backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 16,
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
  orderCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, elevation: 2 },
  orderHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  orderId: { fontSize: 15, fontWeight: "bold", color: "#1F2937" },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  statusText: { fontSize: 12, fontWeight: "bold" },
  divider: { height: 1, backgroundColor: "#F3F4F6", marginBottom: 12 },
  miniTracker: { marginBottom: 12 },
  miniStepRow: { flexDirection: "row", alignItems: "flex-start" },
  miniStepLeft: { alignItems: "center", marginRight: 10 },
  miniDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: "#E5E7EB", justifyContent: "center", alignItems: "center" },
  miniDotDone: { backgroundColor: "#059669" },
  miniDotActive: { backgroundColor: "#E91E8C" },
  miniDotText: { fontSize: 10, color: "#fff", fontWeight: "bold" },
  miniLine: { width: 2, height: 16, backgroundColor: "#E5E7EB" },
  miniLineDone: { backgroundColor: "#059669" },
  miniStepText: { fontSize: 12, color: "#9CA3AF", paddingTop: 4, marginBottom: 12 },
  miniStepTextActive: { color: "#E91E8C", fontWeight: "bold" },
  miniStepTextDone: { color: "#059669" },
  itemsLabel: { fontSize: 12, color: "#6B7280", marginBottom: 4 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 2 },
  itemText: { fontSize: 14, color: "#1F2937" },
  itemQty: { fontSize: 14, color: "#6B7280" },
  addressRow: { flexDirection: "row", marginTop: 8, gap: 4 },
  addressLabel: { fontSize: 12, color: "#6B7280" },
  addressText: { fontSize: 12, color: "#1F2937", flex: 1 },
  paymentRow: { flexDirection: "row", marginTop: 4, gap: 4 },
  paymentLabel: { fontSize: 12, color: "#6B7280" },
  paymentText: { fontSize: 12, color: "#1F2937" },
  orderFooter: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#F3F4F6",
  },
  orderDate: { fontSize: 11, color: "#9CA3AF", flex: 1 },
  footerRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  orderTotal: { fontSize: 15, fontWeight: "bold", color: "#E91E8C" },
  trackBtn: { backgroundColor: "#FDF2F8", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: "#E91E8C" },
  trackBtnText: { fontSize: 11, color: "#E91E8C", fontWeight: "bold" },
  invoiceBtn: { backgroundColor: "#1F2937", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  invoiceBtnText: { fontSize: 11, color: "#fff", fontWeight: "bold" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContainer: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  modalClose: { fontSize: 22, color: "#9CA3AF" },
  trackingOrderId: { fontSize: 15, fontWeight: "bold", color: "#E91E8C", marginBottom: 4 },
  trackingDate: { fontSize: 12, color: "#9CA3AF", marginBottom: 20 },
  cancelledBox: { alignItems: "center", paddingVertical: 24 },
  cancelledIcon: { fontSize: 48, marginBottom: 8 },
  cancelledText: { fontSize: 16, fontWeight: "bold", color: "#EF4444" },
  trackerContainer: { marginBottom: 20 },
  trackerStep: { flexDirection: "row", marginBottom: 0 },
  trackerLeft: { alignItems: "center", marginRight: 16 },
  trackerDot: { width: 32, height: 32, borderRadius: 16, backgroundColor: "#E5E7EB", justifyContent: "center", alignItems: "center" },
  trackerDotDone: { backgroundColor: "#059669" },
  trackerDotActive: { backgroundColor: "#E91E8C" },
  trackerDotText: { fontSize: 14, color: "#fff", fontWeight: "bold" },
  trackerLine: { width: 2, height: 50, backgroundColor: "#E5E7EB" },
  trackerLineDone: { backgroundColor: "#059669" },
  trackerRight: { flex: 1, paddingTop: 4, paddingBottom: 30 },
  trackerStepTitle: { fontSize: 15, fontWeight: "bold", color: "#9CA3AF" },
  trackerStepDesc: { fontSize: 12, color: "#9CA3AF", marginTop: 4 },
  activeBadge: { backgroundColor: "#FDF2F8", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginTop: 6, alignSelf: "flex-start" },
  activeBadgeText: { fontSize: 11, color: "#E91E8C", fontWeight: "bold" },
  trackingItemsTitle: { fontSize: 14, fontWeight: "bold", color: "#1F2937", marginBottom: 8 },
  trackingItem: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  trackingItemName: { fontSize: 13, color: "#1F2937" },
  trackingItemQty: { fontSize: 13, color: "#6B7280" },
  trackingTotal: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 12, marginTop: 8, marginBottom: 16 },
  trackingTotalLabel: { fontSize: 15, fontWeight: "bold", color: "#1F2937" },
  trackingTotalValue: { fontSize: 15, fontWeight: "bold", color: "#E91E8C" },
  invoiceModalBtn: { backgroundColor: "#1F2937", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  invoiceModalBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
