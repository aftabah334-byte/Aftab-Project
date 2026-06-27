import { View, Text, TouchableOpacity, FlatList, StyleSheet } from "react-native";
import { categories } from "../constants/data";

type Props = {
  selectedCategory: string;
  onSelect: (id: string) => void;
};

export default function CategoryList({ selectedCategory, onSelect }: Props) {
  return (
    <View style={styles.container}>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.chip,
              selectedCategory === item.id && styles.chipActive,
            ]}
            onPress={() => onSelect(item.id)}
          >
            <Text
              style={[
                styles.chipText,
                selectedCategory === item.id && styles.chipTextActive,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: "#fff",
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    marginHorizontal: 4,
  },
  chipActive: {
    backgroundColor: "#6C63FF",
  },
  chipText: {
    fontSize: 14,
    color: "#555",
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#fff",
    fontWeight: "bold",
  },
});