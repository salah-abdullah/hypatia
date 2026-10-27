# Hypatia

An offline-first study app built with Vue 3, Ionic 8, and on-device AI.

## Features

- **Flashcards** — spaced-repetition card practice with language and Q&A deck types
- **AI Tutor Chat** — conversational AI running entirely on-device via WebGPU (no API key, no cloud)
- **Focus Timer** — Pomodoro-style sessions with tasks, streak tracking, and daily goals
- **Kanban Projects** — lightweight project boards for organizing study goals
- **Android widget** — home-screen vocabulary widget synced via Capacitor

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Vue 3 (Composition API, `<script setup>`) + TypeScript |
| UI | Ionic 8 + Tailwind CSS 4 |
| State | Pinia |
| Storage | IndexedDB (localforage) · localStorage · Capacitor Preferences |
| AI | WebLLM (`@mlc-ai/web-llm`) — runs Llama, Qwen, Gemma, Phi-3 on-device via WebGPU |
| Native | Capacitor 8 (Android) |
| PWA | Vite PWA plugin (service worker, offline support) |
| Tests | Vitest (unit) · Cypress (e2e) |

## Getting Started

```bash
npm install
npm run dev          # http://localhost:5173
```

### Build & Deploy

```bash
npm run build        # dist/
npm run lint
npm run test:unit -- --run
```

### Android

```bash
npm run build && npx cap sync android && npx cap open android
```

## Architecture Notes

- **Offline-first**: all data lives in IndexedDB; seed topics load on first run with version-based diffing so user edits are never overwritten
- **On-device AI**: `src/services/ai.ts` lazily initializes a shared `MLCEngine`; the entire model runs on the GPU — no network call required
- **Android widget**: Java sources in `android/app/src/main/java/io/ionic/starter/` read from `CapacitorStorage` SharedPreferences written by the web layer
