import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export default function Invoice() {
  const { orderId } = useLocalSearchParams();
  const router = useRouter();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  const fetchOrder = async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .single();
    if (!error) setOrder(data);
    setLoading(false);
  };

  const generatePDF = async () => {
    if (!order) return;

    const itemsHTML = order.items?.map((item: any, i: number) => `
      <tr style="background: ${i % 2 === 0 ? '#f9f9f9' : '#fff'}">
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">Rs.${item.price}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">Rs.${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join("") || "";

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
          .header { background: #E91E8C; color: white; padding: 30px; border-radius: 12px; margin-bottom: 24px; text-align: center; }
          .header h1 { margin: 0; font-size: 32px; }
          .header p { margin: 5px 0 0; opacity: 0.9; font-size: 14px; }
          .invoice-info { display: flex; justify-content: space-between; margin-bottom: 24px; gap: 16px; }
          .info-box { background: #f8f8f8; border-radius: 10px; padding: 16px; flex: 1; }
          .info-box h3 { margin: 0 0 8px; color: #E91E8C; font-size: 14px; }
          .info-box p { margin: 4px 0; font-size: 13px; color: #555; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #E91E8C; color: white; padding: 12px; text-align: left; font-size: 13px; }
          th:last-child, th:nth-child(3), th:nth-child(2) { text-align: right; }
          th:nth-child(2) { text-align: center; }
          .total-section { background: #f8f8f8; border-radius: 10px; padding: 16px; }
          .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
          .total-row.final { font-size: 18px; font-weight: bold; color: #E91E8C; border-top: 2px solid #E91E8C; padding-top: 12px; margin-top: 8px; }
          .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; }
          .status-Delivered { background: #D1FAE5; color: #065F46; }
          .status-Shipped { background: #DBEAFE; color: #1E40AF; }
          .status-Pending { background: #FEF3C7; color: #92400E; }
          .footer { text-align: center; margin-top: 32px; color: #999; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🛍️ Aftab Store</h1>
          <p>Invoice / Receipt</p>
        </div>

        <div class="invoice-info">
          <div class="info-box">
            <h3>📋 Order Details</h3>
            <p><strong>Order ID:</strong> #${order.id.slice(0, 8).toUpperCase()}</p>
            <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "long", year: "numeric" })}</p>
            <p><strong>Status:</strong> <span class="status-badge status-${order.status}">${order.status}</span></p>
          </div>
          <div class="info-box">
            <h3>💳 Payment Info</h3>
            <p><strong>Method:</strong> ${order.payment_method}</p>
            <p><strong>Phone:</strong> ${order.phone || "N/A"}</p>
            <p><strong>Address:</strong> ${order.address || "N/A"}</p>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-row">
            <span>Subtotal:</span>
            <span>Rs.${order.total?.toFixed(2)}</span>
          </div>
          <div class="total-row">
            <span>Delivery:</span>
            <span style="color: #059669;">FREE</span>
          </div>
          <div class="total-row final">
            <span>Total:</span>
            <span>Rs.${order.total?.toFixed(2)}</span>
          </div>
        </div>

        <div class="footer">
          <p>Shukriya! Aftab Store pe shopping karne ka!🎉</p>
          <p>WhatsApp: +92 316 3560662</p>
        </div>
      </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Invoice Share Karein",
        UTI: "com.adobe.pdf",
      });
    } catch (e) {
      Alert.alert("Error", "PDF generate nahi ho saki!");
    }
  };

  const printInvoice = async () => {
    if (!order) return;
    const itemsHTML = order.items?.map((item: any) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">Rs.${(item.price * item.quantity).toFixed(2)}</td>
      </tr>
    `).join("") || "";

    const html = `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>body{font-family:Arial,sans-serif;padding:20px;}.header{background:#E91E8C;color:white;padding:20px;border-radius:8px;text-align:center;margin-bottom:20px;}table{width:100%;border-collapse:collapse;}th{background:#E91E8C;color:white;padding:10px;}td{padding:10px;}.total{font-size:18px;font-weight:bold;color:#E91E8C;text-align:right;margin-top:12px;}</style></head>
      <body>
        <div class="header"><h2>🛍️ Aftab Store</h2><p>Invoice #${order.id.slice(0, 8).toUpperCase()}</p></div>
        <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleDateString("en-PK")}</p>
        <p><strong>Payment:</strong> ${order.payment_method}</p>
        <p><strong>Status:</strong> ${order.status}</p>
        <table><thead><tr><th>Product</th><th>Qty</th><th>Total</th></tr></thead><tbody>${itemsHTML}</tbody></table>
        <p class="total">Total: Rs.${order.total?.toFixed(2)}</p>
        <p style="text-align:center;color:#999;margin-top:20px;">Shukriya! WhatsApp: +92 316 3560662</p>
      </body></html>
    `;
    await Print.printAsync({ html });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Invoice load ho rahi hai...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Order nahi mila!</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backLink}>Wapas jao</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>🧾 Invoice</Text>
      </View>

      <ScrollView style={styles.content}>

        {/* Store Info */}
        <View style={styles.storeCard}>
          <Text style={styles.storeName}>🛍️ Aftab Store</Text>
          <Text style={styles.storeDetail}>📞 +92 316 3560662</Text>
          <Text style={styles.storeDetail}>📍 Karachi, Pakistan</Text>
        </View>

        {/* Order Info */}
        <View style={styles.infoGrid}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>#{order.id.slice(0, 8).toUpperCase()}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Date</Text>
            <Text style={styles.infoValue}>
              {new Date(order.created_at).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}
            </Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Status</Text>
            <View style={[styles.statusBadge, {
              backgroundColor: order.status === "Delivered" ? "#D1FAE5" :
                order.status === "Shipped" ? "#DBEAFE" : "#FEF3C7"
            }]}>
              <Text style={[styles.statusText, {
                color: order.status === "Delivered" ? "#065F46" :
                  order.status === "Shipped" ? "#1E40AF" : "#92400E"
              }]}>{order.status}</Text>
            </View>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Payment</Text>
            <Text style={styles.infoValue}>{order.payment_method}</Text>
          </View>
        </View>

        {/* Delivery Info */}
        {(order.address || order.phone) && (
          <View style={styles.deliveryCard}>
            <Text style={styles.sectionTitle}>📍 Delivery Info</Text>
            {order.phone && <Text style={styles.deliveryText}>📞 {order.phone}</Text>}
            {order.address && <Text style={styles.deliveryText}>🏠 {order.address}</Text>}
          </View>
        )}

        {/* Items */}
        <View style={styles.itemsCard}>
          <Text style={styles.sectionTitle}>📦 Order Items</Text>
          {order.items?.map((item: any, i: number) => (
            <View key={i} style={[styles.itemRow, i === order.items.length - 1 && styles.itemRowLast]}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemQty}>x{item.quantity} × Rs.{item.price}</Text>
              </View>
              <Text style={styles.itemTotal}>Rs.{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>Rs.{order.total?.toFixed(2)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Delivery</Text>
            <Text style={[styles.totalValue, { color: "#059669" }]}>FREE 🎉</Text>
          </View>
          <View style={[styles.totalRow, styles.grandTotalRow]}>
            <Text style={styles.grandTotalLabel}>Total</Text>
            <Text style={styles.grandTotalValue}>Rs.{order.total?.toFixed(2)}</Text>
          </View>
        </View>

        {/* Thank You */}
        <View style={styles.thankYouCard}>
          <Text style={styles.thankYouIcon}>🎉</Text>
          <Text style={styles.thankYouText}>Shukriya! Dobara zaroor aayein!</Text>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity style={styles.pdfBtn} onPress={generatePDF}>
          <Text style={styles.pdfBtnText}>📤 PDF Share Karein</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.printBtn} onPress={printInvoice}>
          <Text style={styles.printBtnText}>🖨️ Print Karein</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  loadingText: { marginTop: 12, color: "#9CA3AF", fontSize: 14 },
  backLink: { color: "#E91E8C", fontSize: 14, marginTop: 12 },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: {
    backgroundColor: "#E91E8C", paddingTop: 56, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: "row", alignItems: "center", gap: 16,
  },
  backText: { color: "#fff", fontSize: 16 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },
  content: { padding: 16 },
  storeCard: {
    backgroundColor: "#1F2937", borderRadius: 16, padding: 20,
    alignItems: "center", marginBottom: 16,
  },
  storeName: { color: "#fff", fontSize: 22, fontWeight: "bold", marginBottom: 6 },
  storeDetail: { color: "#9CA3AF", fontSize: 13, marginTop: 2 },
  infoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 16 },
  infoCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, width: "47%", elevation: 1 },
  infoLabel: { fontSize: 11, color: "#9CA3AF", marginBottom: 4, fontWeight: "600" },
  infoValue: { fontSize: 14, fontWeight: "bold", color: "#1F2937" },
  statusBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: "flex-start" },
  statusText: { fontSize: 11, fontWeight: "bold" },
  deliveryCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 1 },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#1F2937", marginBottom: 10 },
  deliveryText: { fontSize: 13, color: "#4B5563", marginBottom: 4 },
  itemsCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 1 },
  itemRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  itemRowLast: { borderBottomWidth: 0 },
  itemLeft: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  itemQty: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: "bold", color: "#E91E8C" },
  totalCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 16, elevation: 1 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  totalLabel: { fontSize: 14, color: "#6B7280" },
  totalValue: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  grandTotalRow: { borderTopWidth: 1, borderTopColor: "#F3F4F6", paddingTop: 12, marginTop: 4 },
  grandTotalLabel: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  grandTotalValue: { fontSize: 18, fontWeight: "bold", color: "#E91E8C" },
  thankYouCard: { backgroundColor: "#FDF2F8", borderRadius: 16, padding: 20, alignItems: "center", marginBottom: 16 },
  thankYouIcon: { fontSize: 40, marginBottom: 8 },
  thankYouText: { fontSize: 15, fontWeight: "600", color: "#E91E8C" },
  pdfBtn: { backgroundColor: "#E91E8C", paddingVertical: 16, borderRadius: 14, alignItems: "center", marginBottom: 10 },
  pdfBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  printBtn: { backgroundColor: "#1F2937", paddingVertical: 16, borderRadius: 14, alignItems: "center" },
  printBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});