import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, TextInput, Image, Modal } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function AdminPanel() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ orders: 0, products: 0, revenue: 0 });
  const [products, setProducts] = useState<any[]>([]);
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productForm, setProductForm] = useState({ name: "", price: "", oldPrice: "", category: "", image: "", description: "", inStock: true, variants: [] as any[] });
  const [variantInput, setVariantInput] = useState({ type: "size", value: "", price: "" });
  const [orders, setOrders] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [couponModal, setCouponModal] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: "", discount_type: "percentage", discount_value: "", min_order: "", max_uses: "100" });
  const [dailyStats, setDailyStats] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [bannerModal, setBannerModal] = useState(false);
  const [bannerForm, setBannerForm] = useState({ title: "", subtitle: "", discount_code: "", bg_color: "#E91E8C" });
  const [shop, setShop] = useState<any>(null);
  const [shopForm, setShopForm] = useState({ name: "", description: "", phone: "", whatsapp: "", address: "", bg_color: "#E91E8C" });

  useEffect(() => { checkAdmin(); }, []);

  const checkAdmin = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setLoading(false); router.replace("/login"); return; }
      const { data } = await supabase.from("admins").select("*").eq("user_id", session.user.id);
      if (!data || data.length === 0) { setLoading(false); Alert.alert("❌ Access Denied", "Aap admin nahi hain!"); router.back(); return; }
      await fetchAll();
    } catch (e) { console.log("Admin error:", e); setLoading(false); Alert.alert("Error", "Internet check karein!"); }
  };

  const fetchAll = async () => {
    try {
      await Promise.all([fetchProducts(), fetchOrders(), fetchStats(), fetchCoupons(), fetchAnalytics(), fetchBanners(), fetchShop()]);
    } catch (e) { console.log("fetchAll error:", e); }
    setLoading(false);
  };

  const fetchStats = async () => {
    const { count: orderCount } = await supabase.from("orders").select("*", { count: "exact", head: true });
    const { count: productCount } = await supabase.from("Products").select("*", { count: "exact", head: true });
    const { data: orderData } = await supabase.from("orders").select("total");
    const revenue = orderData?.reduce((sum, o) => sum + (o.total || 0), 0) || 0;
    setStats({ orders: orderCount || 0, products: productCount || 0, revenue });
  };

  const fetchProducts = async () => {
    const { data } = await supabase.from("Products").select("*").order("created_at", { ascending: false });
    setProducts(data || []);
  };

  const fetchOrders = async () => {
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders(data || []);
  };

  const fetchCoupons = async () => {
    const { data } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
    setCoupons(data || []);
  };

  const fetchAnalytics = async () => {
    const { data } = await supabase.from("daily_stats").select("*").limit(7);
    setDailyStats(data || []);
  };

  const fetchBanners = async () => {
    const { data } = await supabase.from("banners").select("*").order("created_at", { ascending: false });
    setBanners(data || []);
  };

  const fetchShop = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data } = await supabase.from("shops").select("*").eq("owner_id", session.user.id).single();
    if (data) {
      setShop(data);
      setShopForm({ name: data.name, description: data.description || "", phone: data.phone || "", whatsapp: data.whatsapp || "", address: data.address || "", bg_color: data.bg_color || "#E91E8C" });
    }
  };

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ name: "", price: "", oldPrice: "", category: "", image: "", description: "", inStock: true, variants: [] });
    setVariantInput({ type: "size", value: "", price: "" });
    setProductModal(true);
  };

  const openEditProduct = (product: any) => {
    setEditingProduct(product);
    setProductForm({ name: product.name, price: String(product.price), oldPrice: String(product.oldPrice), category: product.category, image: product.image, description: product.description, inStock: product.inStock, variants: product.variants || [] });
    setVariantInput({ type: "size", value: "", price: "" });
    setProductModal(true);
  };

  const saveProduct = async () => {
    if (!productForm.name || !productForm.price) { Alert.alert("Error", "Name aur price zaroor bharo!"); return; }
    const payload = { name: productForm.name, price: parseFloat(productForm.price), oldPrice: parseFloat(productForm.oldPrice) || parseFloat(productForm.price), category: productForm.category, image: productForm.image, description: productForm.description, inStock: productForm.inStock, variants: productForm.variants, shop_id: shop?.id };
    if (editingProduct) { await supabase.from("Products").update(payload).eq("id", editingProduct.id); Alert.alert("✅ Updated!"); }
    else { await supabase.from("Products").insert(payload); Alert.alert("✅ Added!"); }
    setProductModal(false); fetchProducts(); fetchStats();
  };

  const deleteProduct = (product: any) => {
    Alert.alert("🗑️ Delete?", `"${product.name}" delete karna chahte hain?`, [
      { text: "Haan", style: "destructive", onPress: async () => { await supabase.from("Products").delete().eq("id", product.id); fetchProducts(); fetchStats(); } },
      { text: "Nahi", style: "cancel" },
    ]);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    await supabase.from("orders").update({ status }).eq("id", orderId);
    fetchOrders();
  };

  const saveCoupon = async () => {
    if (!couponForm.code || !couponForm.discount_value) { Alert.alert("Error", "Code aur discount value zaroor bharo!"); return; }
    await supabase.from("coupons").insert({ code: couponForm.code.toUpperCase(), discount_type: couponForm.discount_type, discount_value: parseFloat(couponForm.discount_value), min_order: parseFloat(couponForm.min_order) || 0, max_uses: parseInt(couponForm.max_uses) || 100, is_active: true });
    Alert.alert("✅ Done!", "Coupon add ho gaya!");
    setCouponModal(false);
    setCouponForm({ code: "", discount_type: "percentage", discount_value: "", min_order: "", max_uses: "100" });
    fetchCoupons();
  };

  const toggleCoupon = async (coupon: any) => {
    await supabase.from("coupons").update({ is_active: !coupon.is_active }).eq("id", coupon.id);
    fetchCoupons();
  };

  const deleteCoupon = (coupon: any) => {
    Alert.alert("🗑️ Delete?", `"${coupon.code}" delete karna chahte hain?`, [
      { text: "Haan", style: "destructive", onPress: async () => { await supabase.from("coupons").delete().eq("id", coupon.id); fetchCoupons(); } },
      { text: "Nahi", style: "cancel" },
    ]);
  };

  const saveBanner = async () => {
    if (!bannerForm.title) { Alert.alert("Error", "Title zaroor bharo!"); return; }
    await supabase.from("banners").insert({ title: bannerForm.title, subtitle: bannerForm.subtitle, discount_code: bannerForm.discount_code, bg_color: bannerForm.bg_color || "#E91E8C", is_active: true });
    Alert.alert("✅ Done!", "Banner add ho gaya!");
    setBannerModal(false);
    setBannerForm({ title: "", subtitle: "", discount_code: "", bg_color: "#E91E8C" });
    fetchBanners();
  };

  const toggleBanner = async (banner: any) => {
    await supabase.from("banners").update({ is_active: !banner.is_active }).eq("id", banner.id);
    fetchBanners();
  };

  const deleteBanner = (banner: any) => {
    Alert.alert("🗑️ Delete?", `"${banner.title}" delete karna chahte hain?`, [
      { text: "Haan", style: "destructive", onPress: async () => { await supabase.from("banners").delete().eq("id", banner.id); fetchBanners(); } },
      { text: "Nahi", style: "cancel" },
    ]);
  };

  const saveShop = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    if (shop) {
      await supabase.from("shops").update(shopForm).eq("id", shop.id);
    } else {
      await supabase.from("shops").insert({ ...shopForm, owner_id: session.user.id });
    }
    Alert.alert("✅ Saved!", "Shop update ho gaya!");
    fetchShop();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Admin Panel Load Ho Raha Hai...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}><Text style={styles.backText}>← Wapas</Text></TouchableOpacity>
        <Text style={styles.headerTitle}>👨‍💼 Admin Panel</Text>
        <Text style={styles.headerSub}>Aftab Store</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
        <View style={styles.tabs}>
          {[
            { id: "dashboard", icon: "📊", label: "Dashboard" },
            { id: "analytics", icon: "📈", label: "Analytics" },
            { id: "products", icon: "📦", label: "Products" },
            { id: "orders", icon: "🛒", label: "Orders" },
            { id: "coupons", icon: "🎟️", label: "Coupons" },
            { id: "banners", icon: "🔥", label: "Banners" },
            { id: "shop", icon: "🏪", label: "Shop" },
            { id: "users", icon: "👥", label: "Users" },
          ].map(tab => (
            <TouchableOpacity key={tab.id} style={[styles.tab, activeTab === tab.id && styles.tabActive]} onPress={() => setActiveTab(tab.id)}>
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <ScrollView style={styles.content}>

        {/* DASHBOARD */}
        {activeTab === "dashboard" && (
          <View>
            <Text style={styles.sectionTitle}>📊 Overview</Text>
            <View style={styles.statsGrid}>
              {[
                { label: "Total Orders", value: stats.orders, icon: "🛒", color: "#E91E8C", bg: "#FDF2F8" },
                { label: "Products", value: stats.products, icon: "📦", color: "#6B21A8", bg: "#F3EEFF" },
                { label: "Revenue", value: `Rs.${stats.revenue.toFixed(0)}`, icon: "💰", color: "#059669", bg: "#ECFDF5" },
                { label: "Active Coupons", value: coupons.filter(c => c.is_active).length, icon: "🎟️", color: "#D97706", bg: "#FFFBEB" },
              ].map((stat, i) => (
                <View key={i} style={[styles.statCard, { backgroundColor: stat.bg, borderColor: stat.color }]}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.sectionTitle}>🕐 Recent Orders</Text>
            {orders.length === 0 && <Text style={styles.emptyText}>Koi order nahi abhi!</Text>}
            {orders.slice(0, 5).map((order, i) => (
              <View key={i} style={styles.recentOrder}>
                <View>
                  <Text style={styles.recentOrderId}>#{order.id.slice(0, 8)}</Text>
                  <Text style={styles.recentOrderDate}>{new Date(order.created_at).toLocaleDateString("en-PK")}</Text>
                </View>
                <View>
                  <Text style={styles.recentOrderTotal}>Rs.{order.total?.toFixed(0)}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: order.status === "Delivered" ? "#D1FAE5" : order.status === "Shipped" ? "#DBEAFE" : "#FEF3C7" }]}>
                    <Text style={[styles.statusText, { color: order.status === "Delivered" ? "#065F46" : order.status === "Shipped" ? "#1E40AF" : "#92400E" }]}>{order.status}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ANALYTICS */}
        {activeTab === "analytics" && (
          <View>
            <Text style={styles.sectionTitle}>📈 Analytics</Text>
            <View style={styles.statsGrid}>
              {[
                { label: "Today Revenue", value: `Rs.${dailyStats[0]?.revenue?.toFixed(0) || 0}`, icon: "💰", color: "#059669", bg: "#ECFDF5" },
                { label: "Today Orders", value: dailyStats[0]?.order_count || 0, icon: "🛒", color: "#E91E8C", bg: "#FDF2F8" },
                { label: "Week Revenue", value: `Rs.${dailyStats.reduce((s, d) => s + (d.revenue || 0), 0).toFixed(0)}`, icon: "📅", color: "#6B21A8", bg: "#F3EEFF" },
                { label: "Avg Order", value: `Rs.${stats.orders > 0 ? (stats.revenue / stats.orders).toFixed(0) : 0}`, icon: "📊", color: "#D97706", bg: "#FFFBEB" },
              ].map((stat, i) => (
                <View key={i} style={[styles.statCard, { backgroundColor: stat.bg, borderColor: stat.color }]}>
                  <Text style={styles.statIcon}>{stat.icon}</Text>
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.sectionTitle}>📅 Last 7 Days</Text>
            {dailyStats.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyIcon}>📊</Text>
                <Text style={styles.emptyText}>Orders aane pe yahan dikhega!</Text>
              </View>
            ) : (
              dailyStats.map((day, i) => {
                const maxRevenue = Math.max(...dailyStats.map(d => d.revenue || 0));
                const barWidth = maxRevenue > 0 ? ((day.revenue || 0) / maxRevenue) * 100 : 0;
                return (
                  <View key={i} style={styles.chartRow}>
                    <Text style={styles.chartDate}>{new Date(day.date).toLocaleDateString("en-PK", { day: "numeric", month: "short" })}</Text>
                    <View style={styles.chartBarContainer}>
                      <View style={[styles.chartBar, { width: `${barWidth}%` }]} />
                    </View>
                    <View style={styles.chartValues}>
                      <Text style={styles.chartRevenue}>Rs.{day.revenue?.toFixed(0)}</Text>
                      <Text style={styles.chartOrders}>{day.order_count} orders</Text>
                    </View>
                  </View>
                );
              })
            )}
            <Text style={styles.sectionTitle}>💳 Payment Breakdown</Text>
            {(() => {
              const paymentCounts: any = {};
              orders.forEach(o => { paymentCounts[o.payment_method] = (paymentCounts[o.payment_method] || 0) + 1; });
              return Object.entries(paymentCounts).map(([method, count]: any, i) => (
                <View key={i} style={styles.chartRow}>
                  <Text style={styles.chartDate}>{method}</Text>
                  <View style={styles.chartBarContainer}>
                    <View style={[styles.chartBar, { width: `${(count / orders.length) * 100}%`, backgroundColor: "#6B21A8" }]} />
                  </View>
                  <Text style={styles.chartOrders}>{count} orders</Text>
                </View>
              ));
            })()}
          </View>
        )}

        {/* PRODUCTS */}
        {activeTab === "products" && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>📦 Products ({products.length})</Text>
              <TouchableOpacity style={styles.addBtn} onPress={openAddProduct}><Text style={styles.addBtnText}>+ Add</Text></TouchableOpacity>
            </View>
            {products.map((product, i) => (
              <View key={i} style={styles.productRow}>
                <Image source={{ uri: product.image }} style={styles.productThumb} />
                <View style={styles.productRowInfo}>
                  <Text style={styles.productRowName} numberOfLines={1}>{product.name}</Text>
                  <Text style={styles.productRowPrice}>Rs.{product.price}</Text>
                  <View style={[styles.stockBadge, { backgroundColor: product.inStock ? "#D1FAE5" : "#FEE2E2" }]}>
                    <Text style={[styles.stockText, { color: product.inStock ? "#065F46" : "#991B1B" }]}>{product.inStock ? "In Stock" : "Out of Stock"}</Text>
                  </View>
                  {product.variants?.length > 0 && <Text style={styles.variantCount}>🎨 {product.variants.length} variants</Text>}
                </View>
                <View style={styles.productRowActions}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openEditProduct(product)}><Text style={styles.editBtnText}>✏️</Text></TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteProduct(product)}><Text style={styles.deleteBtnText}>🗑️</Text></TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ORDERS */}
        {activeTab === "orders" && (
          <View>
            <Text style={styles.sectionTitle}>🛒 Orders ({orders.length})</Text>
            {orders.length === 0 && <Text style={styles.emptyText}>Koi order nahi abhi!</Text>}
            {orders.map((order, i) => (
              <View key={i} style={styles.orderCard}>
                <View style={styles.orderCardHeader}>
                  <Text style={styles.orderId}>#{order.id.slice(0, 8)}</Text>
                  <Text style={styles.orderDate}>{new Date(order.created_at).toLocaleDateString("en-PK")}</Text>
                  <Text style={styles.orderTotal}>Rs.{order.total?.toFixed(0)}</Text>
                </View>
                <Text style={styles.orderPayment}>💳 {order.payment_method}</Text>
                {order.address && <Text style={styles.orderAddress}>📍 {order.address}</Text>}
                {order.phone && <Text style={styles.orderPhone}>📞 {order.phone}</Text>}
                {Array.isArray(order.items) && order.items.slice(0, 2).map((item: any, j: number) => (
                  <Text key={j} style={styles.orderItem}>• {item.name} x{item.quantity}</Text>
                ))}
                <View style={styles.statusBtns}>
                  {["Pending", "Shipped", "Delivered", "Cancelled"].map(status => (
                    <TouchableOpacity key={status} style={[styles.statusBtn, order.status === status && styles.statusBtnActive]} onPress={() => updateOrderStatus(order.id, status)}>
                      <Text style={[styles.statusBtnText, order.status === status && styles.statusBtnTextActive]}>{status}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* COUPONS */}
        {activeTab === "coupons" && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🎟️ Coupons ({coupons.length})</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => setCouponModal(true)}><Text style={styles.addBtnText}>+ Add</Text></TouchableOpacity>
            </View>
            {coupons.length === 0 && <Text style={styles.emptyText}>Koi coupon nahi!</Text>}
            {coupons.map((coupon, i) => (
              <View key={i} style={styles.orderCard}>
                <View style={styles.orderCardHeader}>
                  <Text style={styles.orderId}>{coupon.code}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: coupon.is_active ? "#D1FAE5" : "#FEE2E2" }]}>
                    <Text style={[styles.statusText, { color: coupon.is_active ? "#065F46" : "#991B1B" }]}>{coupon.is_active ? "✅ Active" : "❌ Inactive"}</Text>
                  </View>
                </View>
                <Text style={styles.orderPayment}>💰 {coupon.discount_type === "percentage" ? `${coupon.discount_value}% off` : `Rs.${coupon.discount_value} off`}</Text>
                <Text style={styles.orderPayment}>📦 Min: Rs.{coupon.min_order} | 👥 Used: {coupon.used_count}/{coupon.max_uses}</Text>
                <View style={styles.statusBtns}>
                  <TouchableOpacity style={[styles.statusBtn, coupon.is_active && styles.statusBtnActive]} onPress={() => toggleCoupon(coupon)}>
                    <Text style={[styles.statusBtnText, coupon.is_active && styles.statusBtnTextActive]}>{coupon.is_active ? "✅ Active" : "Activate"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.statusBtn, { borderColor: "#EF4444" }]} onPress={() => deleteCoupon(coupon)}>
                    <Text style={[styles.statusBtnText, { color: "#EF4444" }]}>🗑️ Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* BANNERS */}
        {activeTab === "banners" && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🔥 Banners ({banners.length})</Text>
              <TouchableOpacity style={styles.addBtn} onPress={() => setBannerModal(true)}><Text style={styles.addBtnText}>+ Add</Text></TouchableOpacity>
            </View>
            {banners.length === 0 && <Text style={styles.emptyText}>Koi banner nahi!</Text>}
            {banners.map((banner, i) => (
              <View key={i} style={[styles.orderCard, { borderLeftWidth: 4, borderLeftColor: banner.bg_color }]}>
                <View style={styles.orderCardHeader}>
                  <Text style={styles.orderId}>{banner.title}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: banner.is_active ? "#D1FAE5" : "#FEE2E2" }]}>
                    <Text style={[styles.statusText, { color: banner.is_active ? "#065F46" : "#991B1B" }]}>{banner.is_active ? "✅ Active" : "❌ Inactive"}</Text>
                  </View>
                </View>
                {banner.subtitle && <Text style={styles.orderPayment}>📝 {banner.subtitle}</Text>}
                {banner.discount_code && <Text style={styles.orderPayment}>🎟️ Code: {banner.discount_code}</Text>}
                <View style={styles.statusBtns}>
                  <TouchableOpacity style={[styles.statusBtn, banner.is_active && styles.statusBtnActive]} onPress={() => toggleBanner(banner)}>
                    <Text style={[styles.statusBtnText, banner.is_active && styles.statusBtnTextActive]}>{banner.is_active ? "✅ Active" : "Activate"}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.statusBtn, { borderColor: "#EF4444" }]} onPress={() => deleteBanner(banner)}>
                    <Text style={[styles.statusBtnText, { color: "#EF4444" }]}>🗑️ Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* SHOP */}
        {activeTab === "shop" && (
          <View>
            <Text style={styles.sectionTitle}>🏪 Meri Shop</Text>
            {[
              { key: "name", label: "Shop Name *", placeholder: "Aftab Store" },
              { key: "description", label: "Description", placeholder: "Best store in Pakistan!" },
              { key: "phone", label: "Phone", placeholder: "03163560662" },
              { key: "whatsapp", label: "WhatsApp", placeholder: "923163560662" },
              { key: "address", label: "Address", placeholder: "Karachi, Pakistan" },
              { key: "bg_color", label: "Theme Color (Hex)", placeholder: "#E91E8C" },
            ].map(field => (
              <View key={field.key} style={styles.formGroup}>
                <Text style={styles.formLabel}>{field.label}</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder={field.placeholder}
                  placeholderTextColor="#9CA3AF"
                  value={shopForm[field.key as keyof typeof shopForm]}
                  onChangeText={val => setShopForm(prev => ({ ...prev, [field.key]: val }))}
                />
              </View>
            ))}
            <View style={[styles.shopPreview, { backgroundColor: shopForm.bg_color || "#E91E8C" }]}>
              <Text style={styles.shopPreviewName}>{shopForm.name || "Shop Name"}</Text>
              <Text style={styles.shopPreviewDesc}>{shopForm.description || "Description"}</Text>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={saveShop}>
              <Text style={styles.saveBtnText}>💾 Shop Save Karein</Text>
            </TouchableOpacity>
            {shop && (
              <TouchableOpacity style={[styles.cancelBtn, { marginTop: 10 }]} onPress={() => router.push(`/shop/${shop.id}` as any)}>
                <Text style={[styles.cancelBtnText, { color: "#E91E8C" }]}>👁️ Shop Preview Dekho</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* USERS */}
        {activeTab === "users" && (
          <View>
            <Text style={styles.sectionTitle}>👥 App Users</Text>
            <View style={styles.userStatsRow}>
              <View style={styles.userStatCard}>
                <Text style={styles.userStatIcon}>🛒</Text>
                <Text style={styles.userStatValue}>{orders.length}</Text>
                <Text style={styles.userStatLabel}>Orders</Text>
              </View>
              <View style={styles.userStatCard}>
                <Text style={styles.userStatIcon}>💰</Text>
                <Text style={styles.userStatValue}>Rs.{stats.revenue.toFixed(0)}</Text>
                <Text style={styles.userStatLabel}>Revenue</Text>
              </View>
              <View style={styles.userStatCard}>
                <Text style={styles.userStatIcon}>📦</Text>
                <Text style={styles.userStatValue}>{products.length}</Text>
                <Text style={styles.userStatLabel}>Products</Text>
              </View>
            </View>
            <Text style={styles.sectionTitle}>📋 Order Details</Text>
            {orders.map((order, i) => (
              <View key={i} style={styles.userOrderRow}>
                <Text style={styles.userOrderIcon}>👤</Text>
                <View style={styles.userOrderInfo}>
                  <Text style={styles.userOrderPhone}>{order.phone || "Phone nahi"}</Text>
                  <Text style={styles.userOrderAddress} numberOfLines={1}>{order.address || "Address nahi"}</Text>
                  <Text style={styles.userOrderMeta}>Rs.{order.total?.toFixed(0)} • {order.payment_method}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: order.status === "Delivered" ? "#D1FAE5" : "#FEF3C7" }]}>
                  <Text style={[styles.statusText, { color: order.status === "Delivered" ? "#065F46" : "#92400E" }]}>{order.status}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Product Modal */}
      <Modal visible={productModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingProduct ? "✏️ Product Edit" : "➕ Naya Product"}</Text>
                <TouchableOpacity onPress={() => setProductModal(false)}><Text style={styles.modalClose}>✕</Text></TouchableOpacity>
              </View>
              {[
                { key: "name", label: "Product Name *", placeholder: "Wireless Headphones" },
                { key: "price", label: "Price (Rs.) *", placeholder: "1500", keyboard: "numeric" },
                { key: "oldPrice", label: "Old Price (Rs.)", placeholder: "2000", keyboard: "numeric" },
                { key: "category", label: "Category", placeholder: "Electronics / Clothing / Shoes / Beauty" },
                { key: "image", label: "Image URL", placeholder: "https://images.unsplash.com/..." },
                { key: "description", label: "Description", placeholder: "Product ki details...", multi: true },
              ].map(field => (
                <View key={field.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field.label}</Text>
                  <TextInput style={[styles.formInput, field.multi && styles.formTextarea]} placeholder={field.placeholder} placeholderTextColor="#9CA3AF" value={productForm[field.key as keyof typeof productForm] as string} onChangeText={val => setProductForm(prev => ({ ...prev, [field.key]: val }))} keyboardType={field.keyboard as any || "default"} multiline={field.multi} numberOfLines={field.multi ? 3 : 1} />
                </View>
              ))}
              <Text style={styles.formLabel}>🎨 Variants</Text>
              <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
                {["size", "color"].map(type => (
                  <TouchableOpacity key={type} style={[styles.stockToggle, variantInput.type === type && styles.stockToggleActive, { flex: 1, marginBottom: 0, padding: 10 }]} onPress={() => setVariantInput(prev => ({ ...prev, type }))}>
                    <Text style={[styles.stockToggleText, variantInput.type === type && styles.stockToggleTextActive]}>{type === "size" ? "📏 Size" : "🎨 Color"}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={{ flexDirection: "row", gap: 6, marginBottom: 8 }}>
                <TextInput style={[styles.formInput, { flex: 1 }]} placeholder={variantInput.type === "size" ? "S, M, L" : "Red, Blue"} placeholderTextColor="#9CA3AF" value={variantInput.value} onChangeText={val => setVariantInput(prev => ({ ...prev, value: val }))} />
                <TextInput style={[styles.formInput, { width: 80 }]} placeholder="Price" placeholderTextColor="#9CA3AF" value={variantInput.price} onChangeText={val => setVariantInput(prev => ({ ...prev, price: val }))} keyboardType="numeric" />
                <TouchableOpacity style={[styles.addBtn, { margin: 0, paddingVertical: 12 }]} onPress={() => { if (!variantInput.value) return; setProductForm(prev => ({ ...prev, variants: [...prev.variants, { type: variantInput.type, value: variantInput.value, price: parseFloat(variantInput.price) || parseFloat(productForm.price) || 0 }] })); setVariantInput(prev => ({ ...prev, value: "", price: "" })); }}>
                  <Text style={styles.addBtnText}>+ Add</Text>
                </TouchableOpacity>
              </View>
              {productForm.variants.length > 0 && (
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                  {productForm.variants.map((v, i) => (
                    <TouchableOpacity key={i} style={{ backgroundColor: "#FDF2F8", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: "#E91E8C" }} onPress={() => setProductForm(prev => ({ ...prev, variants: prev.variants.filter((_, idx) => idx !== i) }))}>
                      <Text style={{ fontSize: 12, color: "#E91E8C", fontWeight: "bold" }}>{v.type === "size" ? "📏" : "🎨"} {v.value} Rs.{v.price} ✕</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              <TouchableOpacity style={[styles.stockToggle, productForm.inStock && styles.stockToggleActive]} onPress={() => setProductForm(prev => ({ ...prev, inStock: !prev.inStock }))}>
                <Text style={[styles.stockToggleText, productForm.inStock && styles.stockToggleTextActive]}>{productForm.inStock ? "✅ In Stock" : "❌ Out of Stock"}</Text>
              </TouchableOpacity>
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setProductModal(false)}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={saveProduct}><Text style={styles.saveBtnText}>💾 Save</Text></TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Coupon Modal */}
      <Modal visible={couponModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>🎟️ Naya Coupon</Text>
                <TouchableOpacity onPress={() => setCouponModal(false)}><Text style={styles.modalClose}>✕</Text></TouchableOpacity>
              </View>
              {[
                { key: "code", label: "Coupon Code *", placeholder: "WELCOME10" },
                { key: "discount_value", label: "Discount Value *", placeholder: "10", keyboard: "numeric" },
                { key: "min_order", label: "Min Order (Rs.)", placeholder: "500", keyboard: "numeric" },
                { key: "max_uses", label: "Max Uses", placeholder: "100", keyboard: "numeric" },
              ].map(field => (
                <View key={field.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field.label}</Text>
                  <TextInput style={styles.formInput} placeholder={field.placeholder} placeholderTextColor="#9CA3AF" value={couponForm[field.key as keyof typeof couponForm]} onChangeText={val => setCouponForm(prev => ({ ...prev, [field.key]: val }))} keyboardType={field.keyboard as any || "default"} autoCapitalize="characters" />
                </View>
              ))}
              <Text style={styles.formLabel}>Discount Type</Text>
              <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
                {["percentage", "fixed"].map(type => (
                  <TouchableOpacity key={type} style={[styles.stockToggle, couponForm.discount_type === type && styles.stockToggleActive, { flex: 1 }]} onPress={() => setCouponForm(prev => ({ ...prev, discount_type: type }))}>
                    <Text style={[styles.stockToggleText, couponForm.discount_type === type && styles.stockToggleTextActive]}>{type === "percentage" ? "% Percentage" : "Rs. Fixed"}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setCouponModal(false)}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={saveCoupon}><Text style={styles.saveBtnText}>💾 Save</Text></TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Banner Modal */}
      <Modal visible={bannerModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>🔥 Naya Banner</Text>
                <TouchableOpacity onPress={() => setBannerModal(false)}><Text style={styles.modalClose}>✕</Text></TouchableOpacity>
              </View>
              {[
                { key: "title", label: "Title *", placeholder: "🔥 Flash Sale!" },
                { key: "subtitle", label: "Subtitle", placeholder: "20% off on all products!" },
                { key: "discount_code", label: "Coupon Code", placeholder: "AFTAB20" },
                { key: "bg_color", label: "Background Color", placeholder: "#E91E8C" },
              ].map(field => (
                <View key={field.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field.label}</Text>
                  <TextInput style={styles.formInput} placeholder={field.placeholder} placeholderTextColor="#9CA3AF" value={bannerForm[field.key as keyof typeof bannerForm]} onChangeText={val => setBannerForm(prev => ({ ...prev, [field.key]: val }))} />
                </View>
              ))}
              <View style={[styles.bannerPreview, { backgroundColor: bannerForm.bg_color || "#E91E8C" }]}>
                <Text style={styles.bannerPreviewTitle}>{bannerForm.title || "Banner Preview"}</Text>
                <Text style={styles.bannerPreviewSubtitle}>{bannerForm.subtitle || "Subtitle yahan dikhega"}</Text>
              </View>
              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setBannerModal(false)}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={saveBanner}><Text style={styles.saveBtnText}>💾 Save</Text></TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8F8F8" },
  loadingText: { marginTop: 12, color: "#9CA3AF", fontSize: 14 },
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: { backgroundColor: "#1F2937", paddingTop: 56, paddingBottom: 16, paddingHorizontal: 20 },
  backText: { color: "#9CA3AF", fontSize: 14, marginBottom: 8 },
  headerTitle: { color: "#fff", fontSize: 24, fontWeight: "bold" },
  headerSub: { color: "#E91E8C", fontSize: 13, marginTop: 2 },
  tabsScroll: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  tabs: { flexDirection: "row" },
  tab: { alignItems: "center", paddingVertical: 10, paddingHorizontal: 16, gap: 2 },
  tabActive: { borderBottomWidth: 2, borderBottomColor: "#E91E8C" },
  tabIcon: { fontSize: 16 },
  tabText: { fontSize: 10, color: "#9CA3AF", fontWeight: "600" },
  tabTextActive: { color: "#E91E8C" },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937", marginBottom: 12, marginTop: 8 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  statCard: { width: "47%", borderRadius: 14, padding: 16, alignItems: "center", borderWidth: 1, elevation: 2 },
  statIcon: { fontSize: 28, marginBottom: 6 },
  statValue: { fontSize: 20, fontWeight: "bold" },
  statLabel: { fontSize: 11, color: "#6B7280", marginTop: 2, textAlign: "center" },
  recentOrder: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 8, flexDirection: "row", justifyContent: "space-between", alignItems: "center", elevation: 1 },
  recentOrderId: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  recentOrderDate: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  recentOrderTotal: { fontSize: 14, fontWeight: "bold", color: "#E91E8C", textAlign: "right" },
  statusBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4 },
  statusText: { fontSize: 11, fontWeight: "bold" },
  addBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 13 },
  chartRow: { backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 8, elevation: 1 },
  chartDate: { fontSize: 12, color: "#6B7280", marginBottom: 6, fontWeight: "600" },
  chartBarContainer: { height: 10, backgroundColor: "#F3F4F6", borderRadius: 999, marginBottom: 6 },
  chartBar: { height: 10, backgroundColor: "#E91E8C", borderRadius: 999 },
  chartValues: { flexDirection: "row", justifyContent: "space-between" },
  chartRevenue: { fontSize: 13, fontWeight: "bold", color: "#E91E8C" },
  chartOrders: { fontSize: 11, color: "#9CA3AF" },
  emptyBox: { alignItems: "center", paddingVertical: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 8 },
  emptyText: { textAlign: "center", color: "#9CA3AF", fontSize: 14 },
  productRow: { backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 8, flexDirection: "row", alignItems: "center", elevation: 1 },
  productThumb: { width: 56, height: 56, borderRadius: 10, marginRight: 12 },
  productRowInfo: { flex: 1 },
  productRowName: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  productRowPrice: { fontSize: 13, color: "#E91E8C", fontWeight: "bold", marginTop: 2 },
  stockBadge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginTop: 4, alignSelf: "flex-start" },
  stockText: { fontSize: 10, fontWeight: "bold" },
  variantCount: { fontSize: 10, color: "#6B21A8", marginTop: 2 },
  productRowActions: { flexDirection: "row", gap: 8 },
  editBtn: { backgroundColor: "#EEF0FF", padding: 8, borderRadius: 8 },
  editBtnText: { fontSize: 16 },
  deleteBtn: { backgroundColor: "#FEE2E2", padding: 8, borderRadius: 8 },
  deleteBtnText: { fontSize: 16 },
  orderCard: { backgroundColor: "#fff", borderRadius: 14, padding: 14, marginBottom: 12, elevation: 2 },
  orderCardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  orderId: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  orderDate: { fontSize: 11, color: "#9CA3AF" },
  orderTotal: { fontSize: 14, fontWeight: "bold", color: "#E91E8C" },
  orderPayment: { fontSize: 12, color: "#6B7280", marginBottom: 2 },
  orderAddress: { fontSize: 12, color: "#6B7280", marginBottom: 2 },
  orderPhone: { fontSize: 12, color: "#6B7280", marginBottom: 6 },
  orderItem: { fontSize: 12, color: "#4B5563", marginBottom: 2 },
  statusBtns: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  statusBtn: { borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusBtnActive: { backgroundColor: "#E91E8C", borderColor: "#E91E8C" },
  statusBtnText: { fontSize: 11, color: "#6B7280" },
  statusBtnTextActive: { color: "#fff", fontWeight: "bold" },
  userStatsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  userStatCard: { flex: 1, backgroundColor: "#fff", borderRadius: 12, padding: 12, alignItems: "center", elevation: 1 },
  userStatIcon: { fontSize: 24, marginBottom: 4 },
  userStatValue: { fontSize: 16, fontWeight: "bold", color: "#E91E8C" },
  userStatLabel: { fontSize: 10, color: "#9CA3AF", textAlign: "center", marginTop: 2 },
  userOrderRow: { backgroundColor: "#fff", borderRadius: 12, padding: 12, marginBottom: 8, flexDirection: "row", alignItems: "center", elevation: 1 },
  userOrderIcon: { fontSize: 28, marginRight: 12 },
  userOrderInfo: { flex: 1 },
  userOrderPhone: { fontSize: 13, fontWeight: "600", color: "#1F2937" },
  userOrderAddress: { fontSize: 11, color: "#6B7280", marginTop: 2 },
  userOrderMeta: { fontSize: 11, color: "#9CA3AF", marginTop: 2 },
  shopPreview: { borderRadius: 12, padding: 16, marginBottom: 16 },
  shopPreviewName: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  shopPreviewDesc: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContainer: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  modalClose: { fontSize: 22, color: "#9CA3AF" },
  formGroup: { marginBottom: 14 },
  formLabel: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  formInput: { backgroundColor: "#F9FAFB", borderRadius: 10, padding: 12, fontSize: 14, color: "#1F2937", borderWidth: 1, borderColor: "#E5E7EB" },
  formTextarea: { height: 80, textAlignVertical: "top" },
  stockToggle: { backgroundColor: "#FEE2E2", borderRadius: 12, padding: 14, alignItems: "center", marginBottom: 16 },
  stockToggleActive: { backgroundColor: "#D1FAE5" },
  stockToggleText: { fontSize: 14, fontWeight: "bold", color: "#991B1B" },
  stockToggleTextActive: { color: "#065F46" },
  modalBtns: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, backgroundColor: "#F3F4F6", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  cancelBtnText: { color: "#6B7280", fontWeight: "bold", fontSize: 15 },
  saveBtn: { flex: 1, backgroundColor: "#E91E8C", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
  bannerPreview: { borderRadius: 12, padding: 16, marginBottom: 16 },
  bannerPreviewTitle: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  bannerPreviewSubtitle: { color: "rgba(255,255,255,0.8)", fontSize: 13, marginTop: 4 },
});
