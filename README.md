<div align="center">
  <img src="public/pwa-icon.svg" alt="Hypatia Logo" width="110" height="110">
  <h1>Hypatia</h1>
  <p><strong>An offline-first study app: flashcards, an AI tutor with three interchangeable engines, a focus timer and Kanban projects. It ships as a PWA and as an Android app with a native home-screen widget.</strong></p>

  <p>
    <a href="https://github.com/salah-abdullah/hypatia/actions/workflows/ci.yml"><img src="https://github.com/salah-abdullah/hypatia/actions/workflows/ci.yml/badge.svg" alt="CI Status"></a>
    <img src="https://img.shields.io/badge/Vue.js-3-4FC08D?style=flat-square&logo=vuedotjs&logoColor=white" alt="Vue 3">
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/Ionic-8-3880FF?style=flat-square&logo=ionic&logoColor=white" alt="Ionic">
    <img src="https://img.shields.io/badge/Capacitor-8-119EFF?style=flat-square&logo=capacitor&logoColor=white" alt="Capacitor">
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square" alt="License">
  </p>
</div>

---

## Overview

Hypatia started as a vocabulary flashcard app and grew into a small study suite. Everything runs on the device, with no backend and no account. The app works offline, and your data stays in your browser or phone unless you choose a cloud AI provider.

| | |
| :--- | :--- |
| **Flashcards** | Topic decks with per-card progress, a daily streak, and JSON backup/restore. |
| **AI tutor** | Streaming chat and AI-assisted card generation. You pick the engine: an in-browser LLM, Chrome's built-in model, or Google Gemini. |
| **Focus timer** | Pomodoro timer with task list, notes, daily goal and session history. |
| **Projects** | Drag-and-drop Kanban boards. |
| **Android widget** | A home-screen widget that shows a flashcard. Cards viewed while the app is closed still count toward progress. |
| **i18n** | English and German UI (vue-i18n). |

## Engineering highlights

These are the parts of the project I'd most like to talk through.

### 1. One AI interface over three very different engines
`src/services/ai.ts` exposes `askAI` (one-shot) and `chatAIStream` (an async generator the chat page consumes) and dispatches on the user's selected mode:

- **Local:** WebGPU inference through `@mlc-ai/web-llm`. A single shared `MLCEngine` is created lazily and reused (reloading it is expensive), and download progress is pushed to a store that drives a global progress dialog. Downloaded models can be deleted from the cache in Settings.
- **Chrome built-in AI:** `window.ai`, supporting both the `languageModel.create` API and the older `createTextSession` one.
- **Cloud:** Google Gemini (`gemini-1.5-flash`) with a user-supplied API key.

The mode is chosen by the user, not an automatic fallback chain. Privacy and cost are the user's call, so a failing cloud request never silently turns into a download of a multi-GB model.

### 2. Treating LLM output as untrusted input
Small quantized models often return JSON wrapped in markdown fences, with comments, trailing commas, or chatty prose around it. `cleanAndParseTopicJSON` strips those artifacts before `JSON.parse`, and the result is shape-checked before it reaches any store. It is covered by unit tests in `tests/unit/ai.spec.ts`.

### 3. Three storage layers, each chosen for a reason
- **IndexedDB (localForage):** topics and cards. Each topic is stored under its own key, so one edit writes one record instead of the whole library. All access goes through `src/store/database.ts`.
- **localStorage:** small, synchronous state such as settings, projects, focus-timer state and UI language.
- **Capacitor Preferences:** the Android `SharedPreferences` file, which the native widget reads directly.

### 4. Seeding that never overwrites user edits
Bundled decks in `src/data/topics/` are loaded with `import.meta.glob`. On each launch the app compares a version string (`<topicCount>-<totalCardCount>`) with the stored one. If they differ, it inserts new topics and appends cards whose `id` is missing from existing topics. App updates can therefore ship new content without touching a user's edits or progress.

### 5. A web app that drives a native widget
A PWA can't update an Android widget, so the project has a small native layer:

- The web side writes the widget's word, definition and card pool to Capacitor Preferences.
- Java classes (`VocabularyWidgetProvider`, `VocabularyWidgetFactory`, `VocabularyWidgetService`) render the widget from that data.
- While the app is closed, the widget records viewed cards in a queue. On the next launch, `processWidgetViews()` drains it and updates learned counts and the streak.
- A custom Capacitor plugin (`TranslateIntentPlugin`) hands text to the system translate intent.

### 6. Validation at the boundaries
JSON backups are validated before the database is cleared, the Gemini key lives only in user settings (never in source or env files), and the one place LLM output is rendered with `v-html` (chat) HTML-escapes the text before applying markdown.

## Tech stack

| Area | Technologies |
| :--- | :--- |
| **UI** | Vue 3 (Composition API, `<script setup>`), Ionic Vue 8, Tailwind CSS 4 |
| **State & i18n** | Pinia, vue-i18n, VueUse |
| **Language & build** | TypeScript, Vite, vue-tsc |
| **Native** | Capacitor 8 (Android, Preferences, Haptics, Status Bar, App, Keyboard), custom Java widget and plugin |
| **AI** | `@mlc-ai/web-llm` (WebGPU), Chrome `window.ai`, `@google/generative-ai` |
| **Offline** | localForage (IndexedDB), `vite-plugin-pwa` service worker |
| **Drag & drop** | vuedraggable / SortableJS |
| **Quality** | Vitest + Vue Test Utils, Cypress, ESLint, GitHub Actions |

## Project structure

```
hypatia/
├── .github/workflows/       # CI: lint, type-check + build, unit tests
├── android/                 # Capacitor Android project
│   └── app/src/main/java/io/ionic/starter/
│                            # Widget provider/factory/service, TranslateIntentPlugin
├── src/
│   ├── components/          # Flashcard, Kanban and progress widgets, shared UI
│   ├── data/topics/         # Seed decks (JSON)
│   ├── locales/             # en.json, de.json
│   ├── router/              # Tabs (dashboard, library, chat, focus, projects, settings) + full-screen editors
│   ├── services/            # AI service, project editor
│   ├── store/               # Pinia stores: database, settings, projects, focus, stats, ui, modal
│   ├── theme/               # Tailwind 4 theme tokens, dark mode
│   ├── types/               # Domain models and global typings
│   └── views/               # Screens
├── tests/
│   ├── unit/                # Vitest: AI output parser, settings
│   └── e2e/                 # Cypress
├── capacitor.config.ts
└── vite.config.ts
```

## Getting started

**Prerequisites:** Node.js 20+ (what CI uses) and npm. Android Studio is only needed for native builds.

```bash
git clone https://github.com/salah-abdullah/hypatia.git
cd hypatia
npm install
npm run dev            # http://localhost:5173
```

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Dev server with the PWA service worker enabled |
| `npm run lint` | ESLint |
| `npm run build` | Type-check with vue-tsc, then production build to `dist/` |
| `npm run test:unit -- --run` | Vitest, single run |
| `npm run test:e2e` | Cypress |

CI runs lint, build and unit tests on every push and pull request to `master`.

### Using the AI features
- **Local:** choose a model in Settings. It downloads once and is cached. This needs a WebGPU-capable browser.
- **Chrome built-in:** needs a Chrome version with the Prompt API enabled.
- **Cloud:** paste your own Gemini API key in Settings. It is stored only on your device.

### Android build
```bash
npm run build
npx cap sync android
npx cap open android
```

## Known limitations and next steps
- Unit tests currently cover the AI output parser and settings; the stores and the backup import/export path are the next candidates.
- The Android application id is still the Ionic default (`io.ionic.starter`).
- The Gemini model name is hard-coded in `ai.ts`. Moving it into settings would make it easier to follow model updates.
- Large card lists are rendered without virtualization.

## License
MIT. See [LICENSE](LICENSE).
