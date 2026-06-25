# Swasthya Mitra (स्वास्थ्य मित्र)

**Swasthya Mitra** (Health Companion) is a premium, type-safe React Native & Expo mobile application tailored for the Indian healthcare ecosystem. It provides last-mile clinical utility, multi-agent AI consultations, chest scan checks, skin diagnostic assistance, and offline medical vault storage.

The application utilizes a glassmorphic design system to deliver a visually rich, context-aware experience for both online and offline patient care.

---

## 📱 Core Features

### 1. Unified Bento Dashboard
* **Scrollable Navigation Bar**: Custom premium top-level navigation panel containing high-quality vector icons and styling for fast lateral switching between all 11 main features in one tap.
* **Quick Access Widgets**: At-a-glance summaries of daily vitals logs, upcoming medications, local healthcare schemes, and active clinics.
* **Pulsing Emergency SOS Button**: Direct floating trigger to immediately dial the Indian medical response dispatch (`112`).

### 2. Multi-Agent AI Consultations
* **AI Symptom Checker**: A conversational consultation assistant allowing selection of specific specialties (e.g. Pediatrics, Cardiology, General Medicine) for tailored clinical analysis.
* **Offline Diagnostic Mode**: Fallback local diagnostic engine checking symptoms against a localized knowledge base (`knowledge_base.json`) if network access or API keys are unavailable.

### 3. Smart Screen Analyzers (AI Diagnostics)
* **AI Chest X-Ray Analyzer**: Scans chest radiographs to estimate opacity levels, flags signs of opacity, and highlights affected lung fields using interactive overlays.
* **AI Dermatologist Scan**: Allows patients to capture or upload skin photos, displaying dermatological condition matches with confidence levels and care advice.

### 4. Longitudinal EHR Health Passport & Vault
* **Health Passport**: Persistent record tracking demographic details, chronic conditions, and drug/food allergies.
* **Medical Vault (OCR Scanner)**: Stashes medical reports. Triggers a clinical OCR engine simulation to extract blood markers and glucose scores directly into patient EHR metrics.
* **Interactive Health Timeline**: Chronologically maps consultations, logged medications, and uploaded reports.
* **Risk Analytics**: Displays risk level visualizers for cardiovascular health, obesity, and diabetes.

### 5. Last-Mile Accessibility & Utilities
* **Government Scheme Finder**: Interactive checklist tracking eligibility for Indian schemes (*Ayushman Bharat (PM-JAY)*, *West Bengal Health Scheme*, *Nirmal Bangla*) with an integrated AI schemes recommender.
* **Clinic Map Locator**: Interactive map indicating empaneled local clinics, medical centers, and pharmacies with live distance calculations.
* **First Aid Handbook**: Quick-reference guides detailing emergency steps (Choking, Snake Bites, Burns, Heat Strokes, Drowning) alongside critical "what NOT to do" safety warnings.
* **Medication Manager**: Tracks daily schedules, pill quantities, and checks for critical drug-drug interaction warnings (e.g., Lisinopril + Potassium).

---

## 🛠️ Technology Stack & Dependencies

* **Core**: React Native, TypeScript, Expo SDK 51 (for compatibility with client devices running Expo Go v2.31.2).
* **Navigation**: React Navigation v6 (Bottom Tabs + Native Stack navigators).
* **Aesthetics**: Glassmorphic layout using `expo-blur` and translucent cards, complemented by dynamic gradients from `expo-linear-gradient`.
* **Services**:
  * **Gemini AI**: Uses `gemini-2.5-flash` model for diagnostics.
  * **Database & Auth**: persistent local sessions via `@react-native-async-storage/async-storage` and `@supabase/supabase-js`.
  * **Maps**: `react-native-maps` and `expo-location`.

---

## 📂 Project Directory Structure

```text
Swasthya-Mitra-app/
├── assets/             # Application branding assets, icons, and splash screens
├── Components/         # Reusable UI components (GlassCard, ScrollableNavBar, SOSButton, etc.)
├── Data/               # Localized medical diagnostic databases & offline assets
├── Hooks/              # Context providers and state hooks (useAuth.tsx)
├── Navigation/         # Native navigation configuration stack
├── Screens/            # Main screen components (Dashboard, AI Tools, Schemes, FirstAid, etc.)
├── Services/           # API integration clients, local search engine, database configurations
├── Theme/              # Color palette, font weights, and spacing design tokens
├── App.tsx             # Main entry point linking application providers
├── app.json            # Expo framework and SDK configurations
└── tsconfig.json       # TypeScript compiler parameters
```

---

## 🚀 Running the App Locally

### Prerequisites
1. Install **Node.js** (v18 or v20 recommended).
2. Install **Expo Go** client version `2.31.2` (SDK 51 compatible) on your physical Android or iOS device.

### Setup Steps
1. **Clone the Repository**:
   ```bash
   git clone https://github.com/sohamroyc/Swasthya-Mitra-app.git
   cd Swasthya-Mitra-app
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Set Up Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_key_here
   ```
4. **Start the Metro Bundler**:
   ```bash
   npx expo start --clear
   ```
5. **Scan & Load**:
   Ensure your mobile device is connected to the same local network as your development server. Scan the generated Metro QR code using the Expo Go app.
