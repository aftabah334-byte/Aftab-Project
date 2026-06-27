import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { useCart } from "../context/CartContext";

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

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
    });
  };

  return (
    <View style={styles.card}>
      <Image source={{ uri: product.image }} style={styles.image} />

      {!product.inStock && (
        <View style={styles.outOfStockBadge}>
          <Text style={styles.outOfStockText}>Out of Stock</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>

        <View style={styles.ratingRow}>
          <Text style={styles.star}>⭐ {product.rating}</Text>
          <Text style={styles.reviews}>({product.reviews})</Text>
        </View>

        <View style={styles.priceRow}>
          <Text style={styles.price}>${product.price}</Text>
          <Text style={styles.oldPrice}>${product.oldPrice}</Text>
        </View>

        <TouchableOpacity
          style={[styles.btn, !product.inStock && styles.btnDisabled]}
          onPress={handleAddToCart}
          disabled={!product.inStock}
        >
          <Text style={styles.btnText}>
            {product.inStock ? "Add to Cart 🛒" : "Unavailable"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    margin: 8,
    flex: 1,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 160,
  },
  outOfStockBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#ff4444",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  outOfStockText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
  info: {
    padding: 10,
  },
  name: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
  },
  category: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  star: {
    fontSize: 13,
    color: "#f5a623",
  },
  reviews: {
    fontSize: 12,
    color: "#999",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#6C63FF",
  },
  oldPrice: {
    fontSize: 13,
    color: "#aaa",
    textDecorationLine: "line-through",
  },
  btn: {
    backgroundColor: "#6C63FF",
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  btnDisabled: {
    backgroundColor: "#ccc",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 13,
  },
});