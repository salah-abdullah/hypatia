<div align="center">
  <img src="public/pwa-icon.svg" alt="Hypatia Logo" width="110" height="110">
  <h1>Hypatia</h1>
  <p><strong>Offline-First Cross-Platform Study Toolkit with AI Tutor, Spaced Repetition (SM-2), Kanban Projects, Focus Timer, and Native Android Widgets.</strong></p>

  <p>
    <a href="https://github.com/salah-abdullah/hypatia/actions"><img src="https://img.shields.io/badge/CI-passing-brightgreen?style=flat-square&logo=githubactions" alt="CI Status"></a>
    <img src="https://img.shields.io/badge/Vue.js-3.3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3">
    <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/Ionic_Framework-8.0-3880FF?style=flat-square&logo=ionic&logoColor=white" alt="Ionic">
    <img src="https://img.shields.io/badge/Capacitor-8.4-119EFF?style=flat-square&logo=capacitor&logoColor=white" alt="Capacitor">
    <img src="https://img.shields.io/badge/Vite-5.0-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite">
    <img src="https://img.shields.io/badge/Vitest-Unit_Tests-729B1B?style=flat-square&logo=vitest&logoColor=white" alt="Vitest">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License">
  </p>
</div>

<hr>

## 📖 Overview

**Hypatia** is an engineering-driven, offline-first comprehensive learning and productivity toolkit. Built with **Vue 3 (Composition API)**, **TypeScript**, **Ionic 8**, and **Capacitor**, it bridges the gap between high-performance web applications and native mobile capabilities.

The project goes beyond simple vocabulary flashcards by integrating a full suite of study tools:
- **Spaced Repetition (SM-2)** for active recall retention.
- **AI Chat Tutor** for conversational language practice.
- **Focus Timer (Pomodoro)** for deep work sessions.
- **Kanban Board** for tracking project and study goals.

It leverages a **multi-provider AI engine** (In-Browser WebGPU Local LLM via MLC-LLM, Chrome Prompt API, and Google Gemini Cloud), offline data persistence via **IndexedDB (LocalForage)**, and a **custom Android Native Widget** (`AppWidgetProvider`) with background preference synchronization.

---

## 🏗️ Architecture & System Design

```mermaid
graph TD
    classDef ui fill:#eef2ff,stroke:#6366f1,stroke-width:2px,color:#1e1e1e;
    classDef core fill:#f0fdf4,stroke:#22c55e,stroke-width:2px,color:#1e1e1e;
    classDef storage fill:#fffbeb,stroke:#f59e0b,stroke-width:2px,color:#1e1e1e;
    classDef ai fill:#f5f3ff,stroke:#8b5cf6,stroke-width:2px,color:#1e1e1e;
    classDef native fill:#eff6ff,stroke:#3b82f6,stroke-width:2px,color:#1e1e1e;

    subgraph UI ["🎨 Presentation Layer (Vue 3 + Ionic + Tailwind)"]
        direction TB
        A[Flashcard Engine]
        B[AI Chat Tutor]
        C[Focus Timer]
        D[Kanban Projects]
        E[Dashboard & Library]
    end

    subgraph Core ["⚙️ State & Logic Layer"]
        direction TB
        F[Reactive Stores]
        G[SM-2 SRS Engine]
        H[Regex Sanitizer]
    end

    subgraph AI ["🧠 Hybrid AI Adapter"]
        direction TB
        I{Multi-Engine API}
        J[WebGPU Local LLM]
        K[Chrome window.ai]
        L[Gemini Cloud API]
    end

    subgraph Storage ["💾 Offline Persistence"]
        direction TB
        M[(IndexedDB / localForage)]
        N[(Capacitor Preferences)]
    end

    subgraph Native ["📱 Native Android OS"]
        direction TB
        O[Capacitor Bridge]
        P[Java AppWidgetProvider]
        Q[Home Screen Widget]
    end

    %% Data Flow
    UI --> Core
    B --> I
    I --> J & K & L
    I --> H
    H --> Core
    Core --> Storage
    F & G --> M
    F --> N
    N <--> O
    O <--> P
    P --> Q

    %% Styles
    class A,B,C,D,E ui;
    class F,G,H core;
    class I,J,K,L ai;
    class M,N storage;
    class O,P,Q native;
```

---

## ✨ Key Features & Technical Highlights

### 🧠 1. Spaced Repetition System (SuperMemo-2)
- Implements the mathematical SM-2 interval scheduling algorithm (`interval = interval * easeFactor`).
- Dynamic ease-factor adjustments with minimum boundary protection ($EF \ge 1.3$) to prevent ease hell.
- Lapse tracking resetting review intervals to day 1 upon failed retrieval.

### 🤖 2. Hybrid Multi-Engine AI Architecture
- **Local In-Browser LLM (WebGPU):** Uses `@mlc-ai/web-llm` to execute quantized open-weights models (such as Llama 3, Phi-3, Gemma) entirely inside the user's browser GPU via WebGPU without sending user data over the network.
- **Chrome Prompt API:** Native on-device Gemini Nano integration via `window.ai`.
- **Cloud Fallback:** High-speed streaming synthesis via Google Gemini 1.5 Flash (`@google/generative-ai`).
- **Resilient Output Sanitization:** Custom parsing engine that strips markdown code fences, inline comments, and syntax quirks to reliably extract JSON payloads from LLM generations.

### 📱 3. Native Android Widget & Bridge
- Two-way background data exchange between web storage and native Android `SharedPreferences`.
- Custom Java `AppWidgetProvider` rendering a "Word of the Day" flashcard on the Android home screen that increments progress even when the main app is closed.

### 📦 4. Offline-First PWA Architecture
- Fully functional offline via Service Worker caching (`vite-plugin-pwa` and Workbox).
- All vocabulary decks, custom definitions, and mastery progress reside on-device in `IndexedDB`.
- Full JSON backup export and import for user data sovereignty.

### 🎯 5. Comprehensive Productivity Suite
- **Interactive AI Tutor:** A dedicated chat interface to practice languages, ask for grammar rules, or get study tips directly from the LLM.
- **Focus Timer:** Built-in Pomodoro timer with animated ambient backgrounds to keep users engaged during deep work sessions.
- **Kanban Board:** A fully functional drag-and-drop Kanban board (via `vuedraggable` / `sortablejs`) to manage study tasks and projects alongside learning materials.

---

## 🎯 Technical Deep Dives & Challenges Solved

This section highlights the core engineering problems solved in this project, which are excellent talking points for technical interviews.

### 1. Resilient AI Output Sanitization
- **Challenge:** LLMs (especially highly quantized local models) frequently return malformed JSON, wrap responses in markdown (` ```json `), or inject conversational filler.
- **Solution:** Engineered a custom, regex-based sanitization pipeline that strips markdown artifacts and extracts raw JSON payloads reliably. This guarantees that the Vue reactive state never crashes due to LLM hallucinations.

### 2. Algorithm Safety: Preventing "Ease Hell"
- **Challenge:** Standard spaced repetition algorithms can trap users in an "ease hell", where struggling with a card forces it to appear too frequently, destroying motivation.
- **Solution:** Implemented a strictly typed version of the **SuperMemo-2 (SM-2)** algorithm featuring **Minimum Boundary Protection** ($EF \ge 1.3$). The logic is fully covered by Vitest unit tests to ensure interval mathematics remain stable over long-term usage.

### 3. Hybrid AI Orchestration (WebGPU)
- **Challenge:** Running AI costs money (Cloud APIs) and raises privacy concerns for user data.
- **Solution:** Implemented the **Adapter Pattern** to create a multi-engine AI service. The app attempts to run **Local In-Browser LLMs via WebGPU** (`@mlc-ai/web-llm`) first for zero-cost, private inference. If hardware is insufficient, it gracefully falls back to the Chrome `window.ai` API or Google Gemini Cloud.

### 4. Bridging Web context and Native Android OS
- **Challenge:** Standard PWAs cannot drive native Android Home Screen widgets while the app is completely closed.
- **Solution:** Bypassed the WebView limitations by using **Capacitor Preferences** as a shared memory bridge. Developed a custom **Java `AppWidgetProvider`** that independently reads these preferences to render a daily flashcard directly on the Android OS home screen.

---

## 🛠 Tech Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend Framework** | [Vue 3](https://vuejs.org/) (Composition API), [Ionic Vue 8](https://ionicframework.com/), **Tailwind CSS 4**, [Vue I18n](https://vue-i18n.intlify.dev/) |
| **Language & Tooling** | [TypeScript 5.3](https://www.typescriptlang.org/), [Vite 5.0](https://vitejs.dev/), [vue-tsc](https://github.com/vuejs/language-tools) |
| **Native Integration** | [Capacitor 8](https://capacitorjs.com/) (Core, Android, Preferences, Haptics, Status Bar) |
| **AI & LLM Inference** | [MLC Web-LLM](https://webllm.mlc.ai/) (WebGPU), [Google Generative AI SDK](https://ai.google.dev/), Chrome `window.ai` |
| **Storage & Offline** | [LocalForage](https://localforage.github.io/localForage/) (IndexedDB), [Capacitor Preferences](https://capacitorjs.com/docs/apis/preferences) |
| **Quality & Testing** | [Vitest](https://vitest.dev/), [Vue Test Utils](https://test-utils.vuejs.org/), [Cypress](https://www.cypress.io/), [ESLint](https://eslint.org/) |
| **CI / CD** | GitHub Actions Pipeline (Automated Linting, Typecheck, Unit Tests, Production Build) |

---

## 📂 Project Structure

```
hypatia/
├── .github/workflows/       # GitHub Actions CI/CD workflows
├── android/                 # Native Android Capacitor project (Java & XML)
│   └── app/src/main/java/   # Includes HypatiaWidgetProvider.java
├── public/                  # Static assets and PWA icons
├── src/
│   ├── components/          # Reusable Vue components (Flashcard, QuickPracticeWidget)
│   ├── data/topics/         # Pre-seeded topic decks (JSON)
│   ├── locales/             # i18n translation files
│   ├── router/              # Ionic Vue Router route definitions
│   ├── services/            # Business & external services (AI multi-engine adapter)
│   ├── store/               # Reactive stores (database, settings, stats, ui)
│   ├── theme/               # Global CSS tokens, dark mode variables (Tailwind)
│   ├── types/               # TypeScript interface definitions
│   ├── views/               # Screen views (Dashboard, Library, Chat, Settings)
│   ├── App.vue              # Root application component
│   ├── i18n.ts              # Vue i18n configuration
│   └── main.ts              # App bootstrapping and plugin registrations
├── tests/
│   ├── e2e/                 # Cypress end-to-end integration tests
│   └── unit/                # Vitest unit test suite (SM-2 algorithm, AI parser, Settings)
├── capacitor.config.ts      # Native runtime configuration
├── vite.config.ts           # Build pipeline and PWA service worker config
└── tsconfig.json            # Strict TypeScript configuration
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- `npm` (v9+)
- *(Optional for native Android builds)*: Android Studio & Android SDK

### 1. Installation
```bash
git clone https://github.com/salah-abdullah/hypatia.git
cd hypatia
npm install
```

### 2. Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Run Quality Checks & Tests
```bash
# Static analysis
npm run lint

# TypeScript verification & production bundle
npm run build

# Unit test suite (SM-2, AI, Settings)
npm run test:unit -- --run
```

### 4. Native Android Build
```bash
# 1. Compile web assets
npm run build

# 2. Sync to Capacitor Android project
npx cap sync android

# 3. Open in Android Studio
npx cap open android
```

---

## 📄 License
This project is licensed under the [MIT License](LICENSE).
