# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hypatia is an offline-first study app (flashcards, AI tutor chat, focus timer, Kanban projects) built with Vue 3 (Composition API, `<script setup>`), TypeScript, Ionic 8, Tailwind CSS 4, Pinia and Capacitor 8 (Android). It ships both as a PWA and as an Android app with a native home-screen widget.

## Commands

```bash
npm run dev                      # Vite dev server (http://localhost:5173), PWA service worker enabled in dev
npm run build                    # vue-tsc type check + vite build -> dist/
npm run lint                     # ESLint
npm run test:unit -- --run       # Vitest once (without --run it starts in watch mode)
npx vitest run tests/unit/ai.spec.ts            # single test file
npx vitest run -t "strips inline JavaScript"    # single test by name
npm run test:e2e                 # Cypress (tests/e2e/specs)

# Android
npm run build && npx cap sync android && npx cap open android
```

CI (`.github/workflows/ci.yml`, Node 22) runs `lint`, `build`, then `test:unit -- --run`; all three must pass.

Path alias: `@/` → `src/`. Vitest uses `globals: true` with a jsdom environment (configured in `vite.config.ts`).

## Architecture

### Routing / screens
`src/router/index.ts`: everything under `/tabs/*` is rendered inside `TabsPage.vue` (dashboard, library, chat, focus, projects, settings). Topic/card editing pages (`/topic/:id`, `/add-card`, `/edit-topic`, `/edit-card`) are full-screen routes outside the tabs. `AppButton` is registered globally in `main.ts`.

### Persistence: three different storage mechanisms
- **Topics & cards** — IndexedDB via `localforage` (db `FlashcardApp`, store `topics`), managed exclusively by `src/store/database.ts`. Each topic is stored under its own key (`String(topic.id)`); the special key `DB_KEYS.SYNC_VERSION` is not a topic and must be skipped when iterating. The in-memory `topics` ref mirrors the DB; mutations go through the store's actions (`updateCard`, `addCardToTopic`, `updateTopic`, ...), which write back to localforage.
- **Settings, projects, focus state, UI language** — `localStorage` (settings via `@vueuse/core` `useLocalStorage`; `projects.ts`/`focus.ts` hand-roll JSON in `localStorage`; i18n reads `appLanguage`).
- **Android widget bridge** — `@capacitor/preferences`, which on Android is the `CapacitorStorage` SharedPreferences file read directly by the Java widget.

### Seed data
Every JSON file in `src/data/topics/` is loaded with `import.meta.glob` and seeded into IndexedDB on first run. On later runs, a version string `"<topicCount>-<totalCardCount>"` is compared with the stored sync version; on mismatch, new topics are inserted and missing cards (by card `id`) are appended to existing topics — existing user edits are never overwritten. Adding cards to a seed file therefore requires new unique card ids.

### Android native widget
Java sources in `android/app/src/main/java/io/ionic/starter/` (`VocabularyWidgetProvider`, `VocabularyWidgetFactory`, `VocabularyWidgetService`, and the custom `TranslateIntentPlugin` used from `Flashcard.vue` via `registerPlugin('TranslateIntent')`). The web side writes the widget's word/definition/pool via `updateNativeWidget()` in `database.ts`; the widget records cards viewed while the app is closed into `widget_view_queue`, which `processWidgetViews()` drains on load to bump `learnedCount` and the streak. The Preferences key names in `src/constants.ts` (`WIDGET_KEYS`) are hard-coded as string literals in the Java files — change both sides together. The app id is still `io.ionic.starter`.

### AI service (`src/services/ai.ts`)
`askAI` (one-shot) and `chatAIStream` (async generator for the chat page) dispatch on `settingsStore.aiMode`:
- `cloud` — Google Gemini (`gemini-1.5-flash`), requires `geminiApiKey` from settings.
- `chrome` — Chrome built-in AI via `window.ai` (handles both the `languageModel.create` and older `createTextSession` APIs; typed in `src/types/global.d.ts`).
- local — WebGPU via `@mlc-ai/web-llm`; a single shared `MLCEngine` is lazily created by `initLocalAiEngine()` for `settingsStore.localModelId`, with download progress pushed to `useUIStore()` (shown by `GlobalProgressAlert.vue`).

The mode is user-selected, not an automatic fallback chain. `cleanAndParseTopicJSON` sanitizes LLM output (markdown fences, comments, trailing commas, surrounding prose) before `JSON.parse`; it is the main unit-tested function (`tests/unit/ai.spec.ts`).

### Styling & i18n
Tailwind 4 is configured in CSS (`src/theme/variables.css`: `@theme` brand colors, `dark` custom variant keyed to the `.dark` class, matching Ionic's `dark.class.css` palette). Recent work migrates component styles to Tailwind utilities. UI strings live in `src/locales/{en,de}.json` (vue-i18n, Composition API mode, `globalInjection`) — add keys to both files.

### Shared types
Domain models (`Topic`, `Card`, etc.) are in `src/types/models.ts`.
