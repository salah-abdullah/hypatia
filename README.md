<div align="center">
  <img src="public/pwa-icon.svg" alt="Hypatia Logo" width="120" height="120">
  <h1>Hypatia Vocabulary</h1>
  <p><strong>A sleek, modern, offline-first vocabulary flashcard application built with Vue, Ionic, and Capacitor.</strong></p>
</div>

<hr>

## 📖 Overview

Hypatia is a premium vocabulary learning application designed to help users master new words using advanced **Spaced Repetition System (SRS)** algorithms. Whether you are using it seamlessly in your desktop browser, installing it as a true offline Progressive Web App (PWA), or deploying it to your Android device to utilize native Home Screen Widgets, Hypatia provides a fluid and visually stunning learning experience.

## ✨ Features

- **Spaced Repetition (SRS):** An intelligent, Anki-inspired grading system (`Fail`, `Hard`, `Good`, `Easy`) that calculates optimal review intervals to guarantee long-term retention.
- **Tinder-Style Swiping:** A smooth, gesture-based flashcard interface with beautiful physics and micro-animations.
- **Progressive Web App (PWA):** Fully installable from Chrome/Safari with comprehensive offline support via Service Workers.
- **Native Android Widget:** A custom-built Android Home Screen Widget (`AppWidgetProvider`) that automatically pulls your "Word of the Day" directly from your app's native storage.
- **Offline-First Data Storage:** All vocabulary decks, progress, and mastery statistics are stored securely on your device using `IndexedDB` (`localforage`).
- **Premium Aesthetics:** A carefully crafted UI featuring glassmorphism, responsive typography, and a curated dark mode aesthetic.

## 🛠 Tech Stack

- **Framework:** Vue 3 (Composition API) + Ionic Framework
- **Build Tool:** Vite + `vite-plugin-pwa`
- **Native Bridge:** Capacitor (Core, Android, Preferences)
- **Language:** TypeScript
- **Storage:** LocalForage (IndexedDB)
- **Styling:** Vanilla CSS (CSS Variables, Flexbox, CSS Grid)

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) installed.

### 1. Installation
Clone the repository and install the dependencies:
```bash
git clone https://github.com/your-username/hypatia.git
cd hypatia
npm install
```

### 2. Web / PWA Development
To run the local development server (with the PWA plugin enabled):
```bash
npm run dev
```
To test PWA installation on a mobile device, expose your local network IP:
```bash
npm run dev -- --host
```
*(Note: To install the PWA on an Android device via Chrome, ensure you access the app over a secure context like `localhost` via USB Port Forwarding or deploy it to a live HTTPS server).*

### 3. Native Android Build
To compile the application into a native Android APK (requires Android Studio):

1. Build the web assets:
   ```bash
   npm run build
   ```
2. Sync the assets to the Capacitor Android project:
   ```bash
   npx cap sync android
   ```
3. Open Android Studio to run the app on an emulator or physical device:
   ```bash
   npx cap open android
   ```

## 📱 Native Android Widget
Hypatia comes bundled with a native Android Home Screen widget written in Java/XML. 
1. Build and install the app via Android Studio.
2. Open the app once to initialize the vocabulary database.
3. Long-press your Android home screen, navigate to Widgets, and drag the **Hypatia Vocabulary** widget onto your screen to get quick daily words! The widget updates automatically on unlock.

## 📝 License
This project is licensed under the MIT License.
