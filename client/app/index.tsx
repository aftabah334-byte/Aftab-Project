import { View, Text, ScrollView, TouchableOpacity, Image, TextInput, StyleSheet, Modal, Alert } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useFocusEffect } from "expo-router";
import { supabase } from "../supabase";
import AsyncStorage from "@react-native-async-storage/async-storage";

const categories = [
  { id: "1", name: "All", icon: "🛍️" },
  { id: "2", name: "Electronics", icon: "📱" },
  { id: "3", name: "Clothing", icon: "👕" },
  { id: "4", name: "Shoes", icon: "👟" },
  { id: "5", name: "Beauty", icon: "💄" },
];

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
};

export default function Index() {
  const [selected, setSelected] = useState("All");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterVisible, setFilterVisible] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [showSearchHistory, setShowSearchHistory] = useState(false);
  
  const router = useRouter();

  useEffect(() => {
    checkOnboarding();
    fetchProducts();
    fetchBanners();
    loadSearchHistory();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRecentlyViewed();
    }, [])
  );

  const checkOnboarding = async () => {
    const done = await AsyncStorage.getItem("onboarding_done");
    if (!done) router.replace("/onboarding" as any);
  };

  const loadRecentlyViewed = async () => {
    try {
      const data = await AsyncStorage.getItem("recently_viewed");
      if (data) setRecentlyViewed(JSON.parse(data));
    } catch (e) { console.log("Recently viewed error:", e); }
  };

  const loadSearchHistory = async () => {
    try {
      const data = await AsyncStorage.getItem("search_history");
      if (data) setSearchHistory(JSON.parse(data));
    } catch (e) { console.log("Search history error:", e); }
  };

  const saveSearchHistory = async (query: string) => {
    if (!query.trim() || query.length < 2) return;
    try {
      let history = [...searchHistory];
      history = history.filter(h => h !== query);
      history.unshift(query);
      history = history.slice(0, 8);
      setSearchHistory(history);
      await AsyncStorage.setItem("search_history", JSON.stringify(history));
    } catch (e) { console.log("Save history error:", e); }
  };

  const clearSearchHistory = async () => {
    setSearchHistory([]);
    await AsyncStorage.removeItem("search_history");
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    if (text.length === 0) {
      setShowSearchHistory(true);
    } else {
      setShowSearchHistory(false);
    }
  };

  const handleSearchSubmit = () => {
    if (search.trim()) {
      saveSearchHistory(search.trim());
      setShowSearchHistory(false);
    }
  };

  const handleHistoryItem = (item: string) => {
    setSearch(item);
    setShowSearchHistory(false);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("Products").select("*");
      if (!error) setProducts(data as Product[]);
    } catch (e: any) { console.log("Exception:", e.message); }
    setLoading(false);
  };

  const fetchBanners = async () => {
    const { data } = await supabase.from("banners").select("*").eq("is_active", true);
    setBanners(data || []);
  };

  const resetFilters = () => {
    setSortBy("default"); setMinPrice(""); setMaxPrice("");
    setInStockOnly(false); setMinRating(0); setFilterVisible(false);
  };

  const filtered = products
    .filter(p => {
      if (!p || !p.name) return false;
      const matchCategory = selected === "All" || p.category === selected;
      const matchSearch = search === "" || p.name.toLowerCase().includes(search.toLowerCase());
      const matchStock = !inStockOnly || p.inStock;
      const matchMin = minPrice === "" || p.price >= parseFloat(minPrice);
      const matchMax = maxPrice === "" || p.price <= parseFloat(maxPrice);
      const matchRating = p.rating >= minRating;
      return matchCategory && matchSearch && matchStock && matchMin && matchMax && matchRating;
    })
    .sort((a, b) => {
      if (sortBy === "price_low") return a.price - b.price;
      if (sortBy === "price_high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "discount") return ((b.oldPrice - b.price) / b.oldPrice) - ((a.oldPrice - a.price) / a.oldPrice);
      return 0;
    });

  const activeFiltersCount = [sortBy !== "default", minPrice !== "", maxPrice !== "", inStockOnly, minRating > 0].filter(Boolean).length;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>🛍️ Aftab Store</Text>
              <Text style={styles.headerSubtitle}>Find your best deals today</Text>
            </View>
          </View>
          <View style={styles.searchRow}>
            <View style={[styles.searchContainer, { backgroundColor: "rgba(255,255,255,0.3)" }]} />
          </View>
        </View>
        <ScrollView style={{ padding: 16 }}>
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
            {[1,2,3,4].map(i => <View key={i} style={skeletonStyles.categoryPill} />)}
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            {[1,2,3,4,5,6].map(i => (
              <View key={i} style={skeletonStyles.card}>
                <View style={skeletonStyles.cardImage} />
                <View style={{ padding: 10 }}>
                  <View style={skeletonStyles.line} />
                  <View style={[skeletonStyles.line, { width: "60%", marginTop: 6 }]} />
                  <View style={[skeletonStyles.line, { width: "40%", marginTop: 6 }]} />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView keyboardShouldPersistTaps="handled">

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>🛍️ Aftab Store</Text>
              <Text style={styles.headerSubtitle}>Find your best deals today</Text>
            </View>
          </View>
          <View style={styles.searchRow}>
            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>🔍</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="Search products..."
                placeholderTextColor="#9CA3AF"
                value={search}
                onChangeText={handleSearch}
                onFocus={() => setShowSearchHistory(true)}
                onBlur={() => setTimeout(() => setShowSearchHistory(false), 500)}
                onSubmitEditing={handleSearchSubmit}
                returnKeyType="search"
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => { setSearch(""); setShowSearchHistory(false); }}>
                  <Text style={styles.clearBtn}>✕</Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              style={[styles.filterBtn, activeFiltersCount > 0 && styles.filterBtnActive]}
              onPress={() => setFilterVisible(true)}
            >
              <Text style={styles.filterBtnText}>☰</Text>
              {activeFiltersCount > 0 && (
                <View style={styles.filterBadge}>
                  <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Search History Dropdown */}
          {showSearchHistory && searchHistory.length > 0 && (
            <View style={styles.historyDropdown}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyTitle}>🕐 Search History</Text>
                <TouchableOpacity onPress={clearSearchHistory}>
                  <Text style={styles.historyClear}>Clear All</Text>
                </TouchableOpacity>
              </View>
              {searchHistory.map((item, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.historyItem}
                  onPress={() => handleHistoryItem(item)}
                >
                  <Text style={styles.historyIcon}>🔍</Text>
                  <Text style={styles.historyText}>{item}</Text>
                  <TouchableOpacity onPress={() => {
                    const newHistory = searchHistory.filter((_, idx) => idx !== i);
                    setSearchHistory(newHistory);
                    AsyncStorage.setItem("search_history", JSON.stringify(newHistory));
                  }}>
                    <Text style={styles.historyDelete}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Categories */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setSelected(cat.name)}
              style={[styles.categoryBtn, selected === cat.name && styles.categoryBtnActive]}
            >
              <Text style={styles.categoryIcon}>{cat.icon}</Text>
              <Text style={[styles.categoryText, selected === cat.name && styles.categoryTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Flash Sale Banners */}
        {banners.map(banner => (
          <TouchableOpacity
            key={banner.id}
            style={[styles.bannerCard, { backgroundColor: banner.bg_color }]}
            onPress={() => {
              if (banner.discount_code) {
                Alert.alert("🎟️ Coupon Code!", `Use karein: ${banner.discount_code}\n\nCart mein apply karein!`);
              }
            }}
          >
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>{banner.title}</Text>
              <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
              {banner.discount_code && (
                <View style={styles.bannerCode}>
                  <Text style={styles.bannerCodeText}>Code: {banner.discount_code}</Text>
                </View>
              )}
            </View>
            <Text style={styles.bannerEmoji}>🛍️</Text>
          </TouchableOpacity>
        ))}

        {/* Sort Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortContainer}>
          {[
            { id: "default", label: "Default" },
            { id: "price_low", label: "💰 Sasta Pehle" },
            { id: "price_high", label: "💎 Mehnga Pehle" },
            { id: "rating", label: "⭐ Best Rating" },
            { id: "discount", label: "🔥 Best Discount" },
          ].map(sort => (
            <TouchableOpacity
              key={sort.id}
              style={[styles.sortBtn, sortBy === sort.id && styles.sortBtnActive]}
              onPress={() => setSortBy(sort.id)}
            >
              <Text style={[styles.sortText, sortBy === sort.id && styles.sortTextActive]}>
                {sort.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <View style={styles.recentlySection}>
            <View style={styles.recentlyHeader}>
              <Text style={styles.recentlyTitle}>👁️ Recently Viewed</Text>
              <TouchableOpacity onPress={() => { AsyncStorage.removeItem("recently_viewed"); setRecentlyViewed([]); }}>
                <Text style={styles.recentlyClear}>Clear</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {recentlyViewed.map(product => (
                <TouchableOpacity
                  key={product.id}
                  style={styles.recentlyCard}
                  onPress={() => router.push(`/product/${product.id}` as any)}
                >
                  <Image source={{ uri: product.image }} style={styles.recentlyImage} resizeMode="cover" />
                  <Text style={styles.recentlyName} numberOfLines={2}>{product.name}</Text>
                  <Text style={styles.recentlyPrice}>Rs.{product.price}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Section Title */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitleText}>
            {search ? `"${search}" Results` : selected} ({filtered.length})
          </Text>
          {activeFiltersCount > 0 && (
            <TouchableOpacity onPress={resetFilters}>
              <Text style={styles.clearFilters}>Filters Clear Karo ✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* No Results */}
        {filtered.length === 0 && (
          <View style={styles.noResults}>
            <Text style={styles.noResultsIcon}>🔍</Text>
            <Text style={styles.noResultsText}>Koi product nahi mila!</Text>
            <TouchableOpacity onPress={() => { setSearch(""); setSelected("All"); resetFilters(); }}>
              <Text style={styles.resetText}>Reset karo</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Products Grid */}
        <View style={styles.productsGrid}>
          {filtered.map((product, index) => {
            const discount = product.oldPrice > product.price
              ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
            return (
              <TouchableOpacity
                key={index.toString()}
                style={styles.productCard}
                onPress={() => router.push(`/product/${product.id}` as any)}
              >
                <View style={styles.imageWrapper}>
                  <Image source={{ uri: product.image }} style={styles.productImage} resizeMode="cover" />
                  {!product.inStock && (
                    <View style={styles.outBadge}><Text style={styles.outBadgeText}>Out of Stock</Text></View>
                  )}
                  {discount > 0 && (
                    <View style={styles.discountBadge}><Text style={styles.discountBadgeText}>-{discount}%</Text></View>
                  )}
                </View>
                <View style={styles.productInfo}>
                  <Text style={styles.productCategory}>{product.category}</Text>
                  <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.productPrice}>Rs.{product.price}</Text>
                    {product.oldPrice > product.price && (
                      <Text style={styles.productOldPrice}>Rs.{product.oldPrice}</Text>
                    )}
                  </View>
                  <Text style={styles.productRating}>⭐ {product.rating} ({product.reviews})</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>

      {/* Filter Modal */}
      <Modal visible={filterVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>⚙️ Filter & Sort</Text>
              <TouchableOpacity onPress={() => setFilterVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.filterLabel}>📊 Sort By</Text>
            <View style={styles.filterOptions}>
              {[
                { id: "default", label: "Default" },
                { id: "price_low", label: "💰 Sasta Pehle" },
                { id: "price_high", label: "💎 Mehnga Pehle" },
                { id: "rating", label: "⭐ Best Rating" },
                { id: "discount", label: "🔥 Best Discount" },
              ].map(sort => (
                <TouchableOpacity
                  key={sort.id}
                  style={[styles.filterOption, sortBy === sort.id && styles.filterOptionActive]}
                  onPress={() => setSortBy(sort.id)}
                >
                  <Text style={[styles.filterOptionText, sortBy === sort.id && styles.filterOptionTextActive]}>
                    {sort.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.filterLabel}>💵 Price Range (Rs.)</Text>
            <View style={styles.priceInputRow}>
              <TextInput style={styles.priceInput} placeholder="Min" placeholderTextColor="#9CA3AF" value={minPrice} onChangeText={setMinPrice} keyboardType="numeric" />
              <Text style={styles.priceDash}>—</Text>
              <TextInput style={styles.priceInput} placeholder="Max" placeholderTextColor="#9CA3AF" value={maxPrice} onChangeText={setMaxPrice} keyboardType="numeric" />
            </View>
            <Text style={styles.filterLabel}>⭐ Min Rating</Text>
            <View style={styles.filterOptions}>
              {[0, 1, 2, 3, 4].map(r => (
                <TouchableOpacity key={r} style={[styles.filterOption, minRating === r && styles.filterOptionActive]} onPress={() => setMinRating(r)}>
                  <Text style={[styles.filterOptionText, minRating === r && styles.filterOptionTextActive]}>{r === 0 ? "All" : `${r}+ ⭐`}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={[styles.stockBtn, inStockOnly && styles.stockBtnActive]} onPress={() => setInStockOnly(!inStockOnly)}>
              <Text style={[styles.stockBtnText, inStockOnly && styles.stockBtnTextActive]}>{inStockOnly ? "✅ Sirf In Stock" : "📦 Sirf In Stock Dikhao"}</Text>
            </TouchableOpacity>
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}><Text style={styles.resetBtnText}>Reset</Text></TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={() => setFilterVisible(false)}><Text style={styles.applyBtnText}>✅ Apply Karo</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F8F8" },
  header: { backgroundColor: "#E91E8C", paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20 },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  headerTitle: { color: "#fff", fontSize: 28, fontWeight: "bold" },
  headerSubtitle: { color: "#f9a8d4", fontSize: 13, marginTop: 4 },
  searchRow: { flexDirection: "row", gap: 10 },
  searchContainer: { flex: 1, backgroundColor: "#fff", borderRadius: 12, flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, color: "#1F2937" },
  clearBtn: { fontSize: 16, color: "#9CA3AF", paddingHorizontal: 4 },
  filterBtn: { backgroundColor: "rgba(255,255,255,0.3)", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, justifyContent: "center", alignItems: "center" },
  filterBtnActive: { backgroundColor: "#fff" },
  filterBtnText: { fontSize: 18, color: "#fff" },
  filterBadge: { position: "absolute", top: -4, right: -4, backgroundColor: "#EF4444", borderRadius: 10, width: 18, height: 18, justifyContent: "center", alignItems: "center" },
  filterBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  historyDropdown: { backgroundColor: "#fff", borderRadius: 12, marginTop: 8, overflow: "hidden", elevation: 4 },
  historyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  historyTitle: { fontSize: 13, fontWeight: "bold", color: "#1F2937" },
  historyClear: { fontSize: 12, color: "#E91E8C", fontWeight: "600" },
  historyItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F9FAFB" },
  historyIcon: { fontSize: 14, marginRight: 10, color: "#9CA3AF" },
  historyText: { flex: 1, fontSize: 14, color: "#1F2937" },
  historyDelete: { fontSize: 14, color: "#D1D5DB", paddingHorizontal: 4 },
  categoryContainer: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#fff" },
  categoryBtn: { marginRight: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "#D1D5DB", backgroundColor: "#fff", flexDirection: "row", alignItems: "center", gap: 4 },
  categoryBtnActive: { backgroundColor: "#E91E8C", borderColor: "#E91E8C" },
  categoryIcon: { fontSize: 14 },
  categoryText: { color: "#4B5563", fontSize: 13 },
  categoryTextActive: { color: "#fff", fontWeight: "bold" },
  bannerCard: { marginHorizontal: 16, marginVertical: 8, borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", elevation: 4 },
  bannerContent: { flex: 1 },
  bannerTitle: { color: "#fff", fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  bannerSubtitle: { color: "rgba(255,255,255,0.9)", fontSize: 13 },
  bannerCode: { backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginTop: 8, alignSelf: "flex-start" },
  bannerCodeText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  bannerEmoji: { fontSize: 48, marginLeft: 12 },
  sortContainer: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#F3F4F6" },
  sortBtn: { marginRight: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#F9FAFB" },
  sortBtnActive: { backgroundColor: "#E91E8C", borderColor: "#E91E8C" },
  sortText: { color: "#6B7280", fontSize: 12 },
  sortTextActive: { color: "#fff", fontWeight: "bold" },
  recentlySection: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, backgroundColor: "#fff", marginBottom: 4 },
  recentlyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  recentlyTitle: { fontSize: 16, fontWeight: "bold", color: "#1F2937" },
  recentlyClear: { fontSize: 12, color: "#E91E8C", fontWeight: "600" },
  recentlyCard: { backgroundColor: "#F9FAFB", borderRadius: 12, marginRight: 10, width: 120, overflow: "hidden", elevation: 1 },
  recentlyImage: { width: 120, height: 90 },
  recentlyName: { fontSize: 11, fontWeight: "600", color: "#1F2937", padding: 6, paddingBottom: 2 },
  recentlyPrice: { fontSize: 12, fontWeight: "bold", color: "#E91E8C", paddingHorizontal: 6, paddingBottom: 6 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  sectionTitleText: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  clearFilters: { fontSize: 12, color: "#E91E8C", fontWeight: "600" },
  noResults: { alignItems: "center", paddingVertical: 40 },
  noResultsIcon: { fontSize: 48, marginBottom: 12 },
  noResultsText: { fontSize: 16, color: "#9CA3AF", marginBottom: 12 },
  resetText: { color: "#E91E8C", fontWeight: "bold", fontSize: 14 },
  productsGrid: { paddingHorizontal: 16, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingBottom: 20 },
  productCard: { backgroundColor: "#fff", width: "48%", marginBottom: 16, borderRadius: 16, overflow: "hidden", elevation: 3 },
  imageWrapper: { position: "relative" },
  productImage: { width: "100%", height: 160 },
  outBadge: { position: "absolute", top: 8, left: 8, backgroundColor: "#EF4444", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  outBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  discountBadge: { position: "absolute", top: 8, right: 8, backgroundColor: "#E91E8C", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999 },
  discountBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  productInfo: { padding: 12 },
  productCategory: { fontSize: 10, color: "#E91E8C", fontWeight: "600", textTransform: "uppercase", marginBottom: 2 },
  productName: { fontWeight: "600", color: "#1F2937", fontSize: 13, marginBottom: 4 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  productPrice: { color: "#E91E8C", fontWeight: "bold", fontSize: 15 },
  productOldPrice: { color: "#9CA3AF", fontSize: 11, textDecorationLine: "line-through" },
  productRating: { color: "#F59E0B", fontSize: 11 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContainer: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937" },
  modalClose: { fontSize: 20, color: "#9CA3AF" },
  filterLabel: { fontSize: 14, fontWeight: "700", color: "#374151", marginBottom: 10, marginTop: 8 },
  filterOptions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  filterOption: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: "#E5E7EB", backgroundColor: "#F9FAFB" },
  filterOptionActive: { backgroundColor: "#E91E8C", borderColor: "#E91E8C" },
  filterOptionText: { fontSize: 13, color: "#6B7280" },
  filterOptionTextActive: { color: "#fff", fontWeight: "bold" },
  priceInputRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  priceInput: { flex: 1, backgroundColor: "#F9FAFB", borderRadius: 10, padding: 10, fontSize: 14, color: "#1F2937", borderWidth: 1, borderColor: "#E5E7EB" },
  priceDash: { color: "#9CA3AF", fontSize: 16 },
  stockBtn: { backgroundColor: "#F9FAFB", borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1, borderColor: "#E5E7EB", marginBottom: 16 },
  stockBtnActive: { backgroundColor: "#D1FAE5", borderColor: "#10B981" },
  stockBtnText: { fontSize: 14, color: "#6B7280", fontWeight: "600" },
  stockBtnTextActive: { color: "#065F46" },
  modalBtns: { flexDirection: "row", gap: 10 },
  resetBtn: { flex: 1, backgroundColor: "#F3F4F6", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  resetBtnText: { color: "#6B7280", fontWeight: "bold", fontSize: 15 },
  applyBtn: { flex: 1, backgroundColor: "#E91E8C", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  applyBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});

const skeletonStyles = StyleSheet.create({
  categoryPill: { width: 80, height: 36, borderRadius: 999, backgroundColor: "#E5E7EB" },
  card: { width: "48%", marginBottom: 16, borderRadius: 16, backgroundColor: "#fff", overflow: "hidden", elevation: 2 },
  cardImage: { width: "100%", height: 160, backgroundColor: "#E5E7EB" },
  line: { height: 12, borderRadius: 6, backgroundColor: "#E5E7EB", width: "80%" },
});