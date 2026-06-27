import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useCart } from "../context/CartContext";

export default function Header() {
  const { totalItems } = useCart();

  return (
    <View style={styles.header}>
      <Text style={styles.logo}>🛍️ Aftab Store</Text>
      <TouchableOpacity style={styles.cartBtn}>
        <Text style={styles.cartText}>🛒 {totalItems}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#6C63FF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingTop: 48,
  },
  logo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  cartBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  cartText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#6C63FF",
  },
});