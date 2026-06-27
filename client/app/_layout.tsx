import { Tabs } from "expo-router";
import { Text } from "react-native";
import { CartProvider } from "../context/CartContext";
import { useCart } from "../context/CartContext";

function TabLayout() {
  const { totalItems } = useCart();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#F3F4F6",
          height: 70,
          paddingBottom: 16,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#E91E8C",
        tabBarInactiveTintColor: "#9CA3AF",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text> }} />
      <Tabs.Screen name="cart" options={{ title: "Cart", tabBarIcon: () => <Text style={{ fontSize: 20 }}>🛒</Text>, tabBarBadge: totalItems > 0 ? totalItems : undefined }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text> }} />
      <Tabs.Screen name="product/[id]" options={{ href: null }} />
      <Tabs.Screen name="shop/[id]" options={{ href: null }} />
      <Tabs.Screen name="login" options={{ href: null }} />
      <Tabs.Screen name="edit-profile" options={{ href: null }} />
      <Tabs.Screen name="my-orders" options={{ href: null }} />
      <Tabs.Screen name="wishlist" options={{ href: null }} />
      <Tabs.Screen name="addresses" options={{ href: null }} />
      <Tabs.Screen name="payment-methods" options={{ href: null }} />
      <Tabs.Screen name="notifications" options={{ href: null }} />
      <Tabs.Screen name="settings" options={{ href: null }} />
      <Tabs.Screen name="help" options={{ href: null }} />
      <Tabs.Screen name="reset-password" options={{ href: null }} />
      <Tabs.Screen name="admin" options={{ href: null }} />
      <Tabs.Screen name="invoice" options={{ href: null }} />
      <Tabs.Screen name="loyalty" options={{ href: null }} />
      <Tabs.Screen name="referral" options={{ href: null }} />
      <Tabs.Screen name="store-location" options={{ href: null }} />
      <Tabs.Screen name="onboarding" options={{ href: null }} />
    </Tabs>
  );
}

export default function Layout() {
  return (
    <CartProvider>
      <TabLayout />
    </CartProvider>
  );
}