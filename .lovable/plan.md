
# LiveSync — React Native + Expo Build Handoff Package

Goal: produce a single downloadable ZIP containing a **senior-engineer-grade specification document** that another "AI app builder" (Cursor, Bolt, v0, Lovable-mobile, etc.) can consume to build the LiveSync mobile app end-to-end — UI, UX, architecture, audio pipeline, storage, screens, components, and acceptance criteria. No mobile code will be written in this project; this is a documentation/handoff deliverable only.

## Deliverable

A ZIP at `/mnt/documents/livesync-mobile-spec.zip` containing:

```
livesync-mobile-spec/
├── README.md                       # How to use this pack with an AI builder
├── 00-master-prompt.md             # Copy-paste prompt for the AI app builder
├── 01-product-overview.md          # Vision, users, core loop, MVP scope
├── 02-design-system.md             # Colors, typography, spacing, motion, dark/light
├── 03-information-architecture.md  # Navigation map, route table, deep links
├── 04-screens/
│   ├── 01-landing-onboarding.md
│   ├── 02-auth-guest.md
│   ├── 03-dashboard-library.md
│   ├── 04-create-project.md
│   ├── 05-lyrics-sync.md
│   ├── 06-sing-mode.md
│   └── 07-playback-mixer.md
├── 05-components.md                # Reusable RN components + props contracts
├── 06-audio-architecture.md        # expo-av / expo-audio, recording, mixing, sync
├── 07-storage-model.md             # expo-file-system + AsyncStorage schema
├── 08-state-management.md          # Zustand stores, query patterns
├── 09-permissions-and-platform.md  # Mic, storage, iOS/Android specifics
├── 10-tech-stack.md                # Expo SDK, libraries, versions, rationale
├── 11-folder-structure.md          # /app router layout, /components, /lib
├── 12-acceptance-criteria.md       # Testable checklist per screen
├── 13-future-roadmap.md            # AI vocal separation, cloud sync, social
└── assets/
    ├── color-tokens.json
    ├── typography-tokens.json
    └── screen-flow.txt             # ASCII flow diagram
```

## Key spec decisions (baked into the docs)

**Stack**
- Expo SDK 52+, Expo Router (file-based, mirrors current TanStack routes)
- TypeScript strict, React 19
- NativeWind v4 (Tailwind for RN) — keeps the current design tokens portable
- Zustand for app state, TanStack Query for async
- expo-av (or expo-audio on SDK 52+) for playback + recording
- expo-file-system for audio blob persistence, AsyncStorage for metadata
- react-native-reanimated 3 + Moti for lyric animations
- expo-haptics for tactile feedback on record/tap-sync

**Audio pipeline (parity with web MVP)**
- Instrumental: `Audio.Sound` with `playAsync` + `setPositionAsync(0)` sync
- Recording: `Audio.Recording` with iOS `.caf`/`.m4a`, Android `.m4a`; disable AGC/echo cancel where platform allows
- Mixing at playback: two concurrent `Audio.Sound` instances started via `Promise.all`, per-track volume via `setVolumeAsync` (vocals default 1.4, clamp 0–2 via gain-normalized track)
- Waveform: precompute peaks with `expo-av` PCM read fallback → static SVG via `react-native-svg`

**Screens (1:1 with current web app)**
Landing → Auth (guest-first) → Dashboard → Create → Sync Lyrics → Sing (3-2-1 countdown, live lyric highlight) → Playback (mixer, waveform, share/export).

**Design system**
- Dark default: base `#0B0B0F`, primary Spotify green `#1DB954`, violet accent, blue interactive
- Light: refined Apple-style neutral, minimal segmented theme toggle
- Type: SF Pro / Inter fallback, tight tracking on display
- Motion: 200–320ms ease-out, spring on lyric line transitions

**Storage schema (AsyncStorage `livesync:v1`)**
```
projects: [{ id, title, artist, createdAt, instrumentalUri, lyrics: [{t, text}], takes: [{id, uri, createdAt, durationMs}] }]
```
Audio files: `${FileSystem.documentDirectory}livesync/{projectId}/instrumental.{ext}` and `takes/{takeId}.m4a`.

**Acceptance criteria (sample)**
- Guest can create a project, sync lyrics, record a take, and replay with vocals audible over instrumental — offline, no login.
- Playback vocal channel is audible at default mixer settings on iOS + Android hardware.
- Killing and reopening the app preserves all projects and takes.

## Build steps (this project, once approved)

1. Scaffold `/mnt/documents/livesync-mobile-spec/` with all files listed above.
2. Write each markdown doc with production-grade detail (screen wireframe descriptions in ASCII, component prop tables, code snippets for audio + storage).
3. Export `color-tokens.json` and `typography-tokens.json` from the current web `src/styles.css` so the mobile build stays visually identical.
4. Zip the folder → `/mnt/documents/livesync-mobile-spec.zip`.
5. Return a `<presentation-artifact>` link so you can download and hand to your AI builder.

## Out of scope

- Writing actual Expo/RN source code in this project.
- Backend/cloud sync (documented in roadmap only).
- App Store / Play Store submission assets (can be added later on request).

Approve this and I'll generate the ZIP.
