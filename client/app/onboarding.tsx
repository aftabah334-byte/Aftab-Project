import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    id: "1",
    icon: "🛍️",
    title: "Aftab Store mein\nKhush Aamdeed!",
    subtitle: "Pakistan ka best online store\nGhar baithe shopping karein!",
    bg: "#E91E8C",
    btnText: "Aage Chalo →",
  },
  {
    id: "2",
    icon: "💳",
    title: "Asaan Payment\nHar Tarike Se!",
    subtitle: "JazzCash, Easypaisa, Bank Transfer\nya Cash on Delivery — aap chunein!",
    bg: "#6B21A8",
    btnText: "Aage Chalo →",
  },
  {
    id: "3",
    icon: "🚚",
    title: "Fast Delivery\nAapke Darwaze Tak!",
    subtitle: "Order track karein real-time mein\n3-5 working days mein delivery!",
    bg: "#0369A1",
    btnText: "Aage Chalo →",
  },
  {
    id: "4",
    icon: "⭐",
    title: "Shuru Karein\nAbhi!",
    subtitle: "Hazaron products, best prices\naur zabardast deals sirf aapke liye!",
    bg: "#059669",
    btnText: "🛍️ Shopping Shuru Karo!",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const [current, setCurrent] = useState(0);

  const handleNext = async () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      await AsyncStorage.setItem("onboarding_done", "true");
      router.replace("/");
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem("onboarding_done", "true");
    router.replace("/");
  };

  const slide = slides[current];

  return (
    <View style={[styles.container, { backgroundColor: slide.bg }]}>

      {/* Skip Button */}
      {current < slides.length - 1 && (
        <TouchableOpacity style={styles.skipBtn} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip ✕</Text>
        </TouchableOpacity>
      )}

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.icon}>{slide.icon}</Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
      </View>

      {/* Dots */}
      <View style={styles.dots}>
        {slides.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => setCurrent(i)}>
            <View style={[styles.dot, i === current && styles.dotActive]} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Next Button */}
      <TouchableOpacity style={styles.nextBtn} onPress={handleNext}>
        <Text style={styles.nextBtnText}>{slide.btnText}</Text>
      </TouchableOpacity>

      {/* Login Link */}
      {current === slides.length - 1 && (
        <TouchableOpacity onPress={() => router.replace("/login")}>
          <Text style={styles.loginLink}>Pehle se account hai? Login Karo</Text>
        </TouchableOpacity>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  skipBtn: {
    position: "absolute", top: 56, right: 24,
    backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 999,
  },
  skipText: { color: "#fff", fontSize: 13, fontWeight: "600" },
  content: { flex: 1, justifyContent: "center", alignItems: "center" },
  icon: { fontSize: 100, marginBottom: 32 },
  title: {
    fontSize: 32, fontWeight: "bold", color: "#fff",
    textAlign: "center", marginBottom: 16, lineHeight: 42,
  },
  subtitle: {
    fontSize: 16, color: "rgba(255,255,255,0.85)",
    textAlign: "center", lineHeight: 26,
  },
  dots: { flexDirection: "row", gap: 8, marginBottom: 32 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.4)" },
  dotActive: { width: 24, backgroundColor: "#fff" },
  nextBtn: {
    backgroundColor: "#fff", paddingVertical: 16, paddingHorizontal: 48,
    borderRadius: 16, marginBottom: 16, width: "100%", alignItems: "center", elevation: 4,
  },
  nextBtnText: { fontSize: 16, fontWeight: "bold", color: "#1F2937" },
  loginLink: { color: "rgba(255,255,255,0.8)", fontSize: 14, marginBottom: 32 },
});