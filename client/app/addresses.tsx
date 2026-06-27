import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert, ActivityIndicator, Modal } from "react-native";
import { useRouter } from "expo-router";
import { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function Addresses() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace("/login"); return; }

    const { data, error } = await supabase
      .from("addresses")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    if (!error) setAddresses(data || []);
    setLoading(false);
  };

  const openAddModal = () => {
    setEditId(null);
    setTitle("");
    setName("");
    setPhone("");
    setAddress("");
    setCity("");
    setModalVisible(true);
  };

  const openEditModal = (item: any) => {
    setEditId(item.id);
    setTitle(item.title);
    setName(item.name);
    setPhone(item.phone);
    setAddress(item.address);
    setCity(item.city);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!title || !name || !phone || !address || !city) {
      Alert.alert("Error", "Sab fields bharo!");
      return;
    }
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { router.replace("/login"); return; }

    if (editId) {
      await supabase.from("addresses").update({ title, name, phone, address, city }).eq("id", editId);
    } else {
      await supabase.from("addresses").insert({ user_id: session.user.id, title, name, phone, address, city });
    }

    setSaving(false);
    setModalVisible(false);
    loadAddresses();
  };

  const handleDelete = (id: string) => {
    Alert.alert("Delete Address", "Kya yeh address delete karna chahte hain?", [
      { text: "Nahi", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          await supabase.from("addresses").delete().eq("id", id);
          setAddresses(prev => prev.filter(a => a.id !== id));
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E8C" />
        <Text style={styles.loadingText}>Addresses load ho rahi hain...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/profile" as any)}>
          <Text style={styles.backText}>← Wapas</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📍 Addresses</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAddModal}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {addresses.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📍</Text>
            <Text style={styles.emptyTitle}>Koi Address Nahi!</Text>
            <Text style={styles.emptySubtitle}>Delivery address add karein</Text>
            <TouchableOpacity style={styles.emptyAddBtn} onPress={openAddModal}>
              <Text style={styles.emptyAddBtnText}>+ Address Add Karo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          addresses.map((item) => (
            <View key={item.id} style={styles.addressCard}>
              <View style={styles.cardHeader}>
                <View style={styles.titleRow}>
                  <Text style={styles.addressTitle}>{item.title}</Text>
                </View>
                <View style={styles.actionRow}>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
                    <Text style={styles.editBtnText}>✏️</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
                    <Text style={styles.deleteBtnText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.addressName}>👤 {item.name}</Text>
              <Text style={styles.addressPhone}>📞 {item.phone}</Text>
              <Text style={styles.addressText}>📍 {item.address}</Text>
              <Text style={styles.addressCity}>🏙️ {item.city}</Text>
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{editId ? "✏️ Address Edit Karo" : "📍 Naya Address"}</Text>

            <Text style={styles.label}>Title (Ghar / Office)</Text>
            <TextInput style={styles.input} placeholder="Jaise: Ghar, Office, Dukaan" placeholderTextColor="#9CA3AF" value={title} onChangeText={setTitle} />

            <Text style={styles.label}>Apna Naam</Text>
            <TextInput style={styles.input} placeholder="Full name" placeholderTextColor="#9CA3AF" value={name} onChangeText={setName} />

            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} placeholder="03XX-XXXXXXX" placeholderTextColor="#9CA3AF" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

            <Text style={styles.label}>Address</Text>
            <TextInput style={[styles.input, styles.textArea]} placeholder="Ghar/dukaan ka address" placeholderTextColor="#9CA3AF" value={address} onChangeText={setAddress} multiline numberOfLines={3} />

            <Text style={styles.label}>City</Text>
            <TextInput style={styles.input} placeholder="Sheher ka naam" placeholderTextColor="#9CA3AF" value={city} onChangeText={setCity} />

            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                {saving
                  ? <ActivityIndicator color="#fff" />
                  : <Text style={styles.saveBtnText}>✅ Save</Text>
                }
              </TouchableOpacity>
            </View>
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
  addBtn: { backgroundColor: "rgba(255,255,255,0.3)", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  addBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 },
  list: { padding: 16 },
  empty: { alignItems: "center", marginTop: 80 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", color: "#1F2937" },
  emptySubtitle: { fontSize: 14, color: "#9CA3AF", marginTop: 4, marginBottom: 24 },
  emptyAddBtn: { backgroundColor: "#E91E8C", paddingHorizontal: 32, paddingVertical: 14, borderRadius: 14 },
  emptyAddBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  addressCard: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16, marginBottom: 12,
    elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08, shadowRadius: 3,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  titleRow: { flex: 1 },
  addressTitle: { fontSize: 16, fontWeight: "bold", color: "#E91E8C" },
  actionRow: { flexDirection: "row", gap: 8 },
  editBtn: { backgroundColor: "#EEF0FF", padding: 8, borderRadius: 8 },
  editBtnText: { fontSize: 16 },
  deleteBtn: { backgroundColor: "#FEE2E2", padding: 8, borderRadius: 8 },
  deleteBtnText: { fontSize: 16 },
  addressName: { fontSize: 14, color: "#1F2937", marginBottom: 4 },
  addressPhone: { fontSize: 14, color: "#1F2937", marginBottom: 4 },
  addressText: { fontSize: 14, color: "#6B7280", marginBottom: 4 },
  addressCity: { fontSize: 14, color: "#6B7280" },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContainer: {
    backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: "90%",
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", color: "#1F2937", marginBottom: 16, textAlign: "center" },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: "#F9FAFB", borderRadius: 10, padding: 12,
    fontSize: 14, color: "#1F2937", borderWidth: 1, borderColor: "#E5E7EB",
  },
  textArea: { height: 80, textAlignVertical: "top" },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 20 },
  cancelBtn: { flex: 1, backgroundColor: "#F3F4F6", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  cancelBtnText: { color: "#6B7280", fontWeight: "bold", fontSize: 15 },
  saveBtn: { flex: 1, backgroundColor: "#E91E8C", paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});