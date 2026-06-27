# 🛒 Aftab Store — E-commerce Mobile App

![React Native](https://img.shields.io/badge/React%20Native-Expo-61DAFB)
![Supabase](https://img.shields.io/badge/Backend-Supabase-3ECF8E)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6)
![NativeWind](https://img.shields.io/badge/Styling-NativeWind-06B6D4)

A full-featured e-commerce mobile app built for the Pakistani market —
shopping, loyalty rewards, multi-vendor support, and local payment methods,
all in one app.

🔗 **Web version (Next.js):** [aftab-store-web.vercel.app](https://aftab-store-web.vercel.app)

---

## ✨ Features

- 🛍️ **Full shopping flow** — browse by category, product details, cart, checkout
- 🏪 **Multi-vendor support** — individual shop pages (`shop/[id]`)
- 🎁 **Loyalty points & referral system** — reward repeat customers and referrals
- 💳 **Local payment methods** — JazzCash, Easypaisa, NayaPay, SadaPay, and major Pakistani banks
- 📍 **Store locator** — built with `react-native-maps`
- 🎙️ **Voice search** — powered by `expo-speech-recognition`
- 🧾 **Invoice generation & sharing** — PDF invoices via `expo-print` / `expo-sharing`
- 🔔 **Push notifications** — order updates via `expo-notifications`
- 👤 **Full account management** — profile, addresses, wishlist, order history
- 🛠️ **Admin panel** — manage products and orders from within the app
- 🌐 **Shared backend with web app** — same Supabase instance powers both mobile and the Next.js web version

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native (Expo, Expo Router — file-based routing) |
| Language | TypeScript |
| Styling | NativeWind (Tailwind CSS for React Native) |
| Backend & Auth | Supabase (PostgreSQL, Auth, Storage) |
| State | React Context (Cart) + AsyncStorage |
| Navigation | React Navigation (bottom tabs) |
| Native APIs | Maps, Notifications, Speech Recognition, Print/Sharing, Haptics |
| Build & Deploy | EAS Build |

## 📱 Screens

`Onboarding` · `Login / Reset Password` · `Home` · `Product Detail` · `Shop Detail` ·
`Cart` · `Checkout / Payment Methods` · `Invoice` · `My Orders` · `Wishlist` ·
`Loyalty` · `Referral` · `Profile / Edit Profile` · `Addresses` · `Store Location` ·
`Notifications` · `Settings` · `Help` · `Admin`

---

## 🚀 Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables
Create a `.env` file in the root with your own Supabase project credentials:
```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Run the app
```bash
npx expo start
```
Scan the QR code with **Expo Go**, or run on an Android/iOS emulator.

### 4. Build for production
```bash
eas build --platform android
```

---

## 📸 Screenshots

> _Add a few screenshots or a screen recording here — Home, Product Detail,
> Cart, and Admin panel are good ones to show. Save them in a `screenshots/`
> folder and reference like:_
>
> `![Home screen](screenshots/home.png)`

---

## 🧠 What This Project Demonstrates

- Building a **production-style mobile app** end-to-end with Expo Router's file-based navigation
- Integrating a **shared backend (Supabase)** across both a mobile app and a separate Next.js web app
- Implementing **business logic beyond CRUD** — loyalty points, referrals, multi-vendor relationships
- Working with **native device APIs** (maps, speech recognition, notifications, PDF generation)
- Designing for a **local market** — regional payment method integrations specific to Pakistan

## 📄 License

MIT
