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
npm run build && npm run lighthouse   # Lighthouse CI against `vite preview` (config: lighthouserc.json)

# Android
npm run build && npx cap sync android && npx cap open android
```

CI (`.github/workflows/ci.yml`, Node 22) runs `lint`, `build`, then `test:unit -- --run`; all three must pass.

Path alias: `@/` → `src/`. Vitest uses `globals: true` with a jsdom environment (configured in `vite.config.ts`). On Windows, run vitest from PowerShell or cmd: under Git Bash every suite reports "No test suite found" and `vi.mock` is ignored (lint and build are fine in either shell).

## Architecture

### Routing / screens
`src/router/index.ts`: everything under `/tabs/*` is rendered inside `TabsPage.vue` (dashboard, library, chat, focus, projects, settings). Topic/card editing pages (`/topic/:id`, `/add-card`, `/edit-topic`, `/edit-card`) are full-screen routes outside the tabs. `AppButton` is registered globally in `main.ts`.

### Persistence: several storage mechanisms
- **Topics & cards** — IndexedDB via `localforage` (db `FlashcardApp`, store `topics`), managed exclusively by `src/store/database.ts`. Each topic is stored under its own key (`String(topic.id)`); the special key `DB_KEYS.SYNC_VERSION` is not a topic and must be skipped when iterating. The in-memory `topics` ref mirrors the DB; mutations go through the store's actions (`updateCard`, `addCardToTopic`, `updateTopic`, ...), which write back to localforage.
- **Chat history & RAG vector index** — separate `localforage` stores in the same `FlashcardApp` database (`chats` via `src/services/chatStorage.ts`, `embeddings` via `src/services/vectorIndex.ts`). They are deliberately not in the `topics` store, because backup import/export and reset clear and iterate that store.
- **Settings, projects, focus state, UI language** — `localStorage` (settings via `@vueuse/core` `useLocalStorage`; `projects.ts`/`focus.ts` hand-roll JSON in `localStorage`; i18n reads `appLanguage`).
- **Android widget bridge** — `@capacitor/preferences`, which on Android is the `CapacitorStorage` SharedPreferences file read directly by the Java widget.

### Seed data
Every JSON file in `src/data/topics/` is loaded with `import.meta.glob` and seeded into IndexedDB on first run. On later runs, a version string `"<topicCount>-<totalCardCount>"` is compared with the stored sync version; on mismatch, new topics are inserted and missing cards (by card `id`) are appended to existing topics — existing user edits are never overwritten. Adding cards to a seed file therefore requires new unique card ids.

### Android native widget
Java sources in `android/app/src/main/java/io/ionic/starter/` (`VocabularyWidgetProvider`, `VocabularyWidgetFactory`, `VocabularyWidgetService`; `MainActivity` registers no custom plugins). The web side writes the widget's word/definition/pool via `updateNativeWidget()` in `database.ts`; the widget records cards viewed while the app is closed into `widget_view_queue`, which `processWidgetViews()` drains on load to bump `learnedCount` and the streak. The Preferences key names in `src/constants.ts` (`WIDGET_KEYS`) are hard-coded as string literals in the Java files — change both sides together. The app id is still `io.ionic.starter`.

### AI service (`src/services/ai.ts`)
`askAI` (one-shot) and `chatAIStream` (async generator for the chat page) run only on-device: WebGPU via `@mlc-ai/web-llm` (dynamically imported on first use). A single shared engine is lazily created by `initLocalAiEngine()` for `settingsStore.localModelId`, with download progress pushed to `useUIStore()` (shown by `GlobalProgressAlert.vue`). There are no cloud or Chrome built-in AI modes (they were removed); the settings store deletes their old `aiMode` / `geminiApiKey` localStorage keys.

Engine details worth knowing before changing `ai.ts`:
- **Worker:** the engine runs in a Web Worker (`src/services/ai.worker.ts`, created with `CreateWebWorkerMLCEngine`) so loading and generating never block the UI. The worker is terminated with the engine. Cancelling a download (`cancelLocalAiDownload`) terminates the worker, because WebLLM has no abort API; the pending `initLocalAiEngine` then rejects with `DOWNLOAD_CANCELLED`.
- **WebGPU detection:** `src/services/webgpu.ts` (`getWebGpuCapabilities`, typed with `@webgpu/types`) reports support, `shader-f16` and buffer limits; `useWebGpuCapabilities()` exposes it to components. Without WebGPU, `initLocalAiEngine` throws `WEBGPU_UNSUPPORTED` and the settings screen disables downloads.
- **Device loss:** `retryOnDeviceLoss` (webgpu.ts) drops a dead engine and retries once, then throws `DEVICE_LOST_MESSAGE`. Both the chat engine and the embedding engine use it.
- **Memory:** on low-memory devices (`isLowMemoryDevice` in `modelInfo.ts`: largest GPU buffer under 2 GiB) the context window is capped at 2048 tokens (`pickContextWindowSize`). `useIdleModelUnload()` (called from `App.vue`) unloads the chat and embedding models after 5 minutes in the background, never while `getIsEngineBusy()` / `getIsEmbeddingBusy()` is true.
- **Model choice:** on `shader-f16` devices `pickRecommendedModel` suggests the q4f16 twin of a q4f32 model; `settings.isModelChosenByUser` stops it from overriding a model the user picked.
- Streamed chat replies are written to the UI at most once per animation frame (`src/utils/frameBatcher.ts`, used by `useChat.ts`).

`cleanAndParseTopicJSON` sanitizes LLM output (markdown fences, comments, trailing commas, surrounding prose) before `JSON.parse`; it is the main unit-tested function (`tests/unit/ai.spec.ts`).

### RAG: answering chat questions from the user's flashcards
Opt-in (`settings.ragEnabled`, off by default, toggled in `RagSettings.vue`). All on-device; one flashcard is one retrievable unit, so there is no text chunking.

```
card --cardToEmbeddingText--> text --embedTexts('passage')--> unit vector --> store "embeddings"
question --embedTexts('query')--> vector --topK--> cards --buildRagContext--> system message + sources
```

- **Pure helpers** (`src/services/ragText.ts`): card text, FNV-1a `hashText`, `normalize`/`dot`/`topK`, and the tunable constants (`RAG_TOP_K`, `RAG_MIN_SCORE`, `ARCTIC_QUERY_PREFIX`). Vectors are normalized once at store time, so search is a dot product.
- **Embedding engine** (`src/services/embeddings.ts`): WebLLM's `snowflake-arctic-embed-s-q0f32-MLC-b4` (384 dimensions) in its **own worker** (the same `ai.worker.ts`), separate from the chat engine. Queries get the arctic search prefix, passages do not. To swap the model, change `EMBEDDING_MODEL_ID` / `EMBEDDING_DIMENSIONS`; stored entries carry a `modelId`, so old vectors are discarded and rebuilt automatically.
- **Phone memory policy:** on low-memory devices the embedding model is unloaded after every `embedTexts` call so it never shares GPU memory with the chat model. `withEmbeddingSession(task)` keeps it loaded for a whole indexing run instead of reloading it per chunk; elsewhere it stays loaded until the idle unloader releases it.
- **Index** (`src/services/vectorIndex.ts`, `createVectorIndex` with an injected store and embed function so tests need no IndexedDB): `syncIndex(topics)` embeds only new or edited cards (hash comparison), removes entries of deleted cards, discards malformed or other-model records, and saves every 16 cards so an interrupted sync resumes. `countPending` lets callers skip loading the model when the index is current.
- **Sync triggers** (`useRagIndex` holds the shared status; `useRagAutoSync`, called from `App.vue`): enabling RAG, database load, and a changed topic/card count (debounced 5 s). Edits to the text of an existing card are only picked up at the next app start or via "Rebuild index" — watching every card's text would run on every study action.
- **Chat** (`src/services/rag.ts`, `src/composables/useChat.ts`): `getRagContext(question)` never throws (any failure means a normal chat without context). The context is a **system message prepended to the history copy sent to the model only** (`toModelHistory`); it is never added to `messages`, because system messages render as red error notices. UI error notices and `sources` are also stripped from the model's history, since WebLLM only accepts a system message first. The cards actually used are stored on the assistant reply as `sources` (persisted by `chatStorage`) and shown as chips in `ChatMessageList.vue`, rendered as plain text.
- Context size is capped (`RAG_CONTEXT_MAX_CHARS`, 1200) to fit the 2048-token window used on low-memory devices.

### Styling & i18n
Tailwind 4 is configured in CSS (`src/theme/variables.css`: `@theme` brand colors, `dark` custom variant keyed to the `.dark` class, matching Ionic's `dark.class.css` palette). Recent work migrates component styles to Tailwind utilities. UI strings live in `src/locales/{en,de}.json` (vue-i18n, Composition API mode, `globalInjection`) — add keys to both files.

### Shared types
Domain models (`Topic`, `Card`, etc.) are in `src/types/models.ts`. A `Card` is always a question (`front`) and an answer (`back`); the old multi-language "language card" (`words`/`examples`) was removed. `loadStoredTopics` (`topicStorage.ts`) drops any such leftover cards from storage on load (`dropLegacyLanguageCards`), and `normalizeCard` rejects them on import.
