# Studio Smart Features & Edge-AI Implementation Plan (v2)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prioritize real user bottlenecks for Iranian Instagram shops, doctors, clinics, and admins — reusing PerPix Studio's existing UI (`ready-panel.tsx`, `use-video-words.ts`, `recorder/`, `SafeZoneOverlay`) and fixing every technical gap identified in the v1 review.

**Architecture:** Use a small backend LLM strictly where language understanding wins (extracting product/price/old-price/CTA + hooks/caption/hashtags from an already-created server transcript, plus passing brand glossary hints to ASR). Keep audio/image work (cover scoring, loudness + mandatory limiter, teleprompter sentence retake, optional silence compaction) local in browser Workers and pure TypeScript modules.

**Tech Stack:** TypeScript, React, `vp test` (Vitest via Vite+), `@mediapipe/tasks-vision` `1.3.0` (deferred), `@shiguredo/rnnoise-wasm` (already installed), `mediabunny` + WebCodecs, `@perpix/ui`, existing `/api/v1/studio/*` backend contracts.

**Spec:** Strategy PDF (*استراتژی بقا، درآمدزایی و توسعه منطقه‌ای در ۲۰۲۷*), PerPix Studio codebase at commit `f5dce31`, and v1 plan review (2026-12-28).

## Key Changes From v1

1. **Re-ordered by user pain, not tech novelty:** Shop sales extraction + ASR accuracy first, Cover with Persian headline second, Teleprompter Sentence Retake third, Loudness + mandatory limiter fourth, ASR Silence Compaction fifth (cost-only), Face Tracking deferred until validated with 5–10 shops.
2. **No duplicate price card:** Reuse `components/brand/ready-panel.tsx` and `ProductFields` (`title`, `price`, `oldPrice`).
3. **Backend extraction over regex:** Handles spoken Persian word-numbers («دویست و نود هزار تومن»), returns **word indices** (client computes timestamps), bundles hooks/caption/hashtags (max 5), caches per `transcript.uuid`, requires user confirmation before inserting.
4. **ASR accuracy gap closed:** Pass brand name, product names, and custom dictionary words as glossary hints when creating a transcript.
5. **Loudness fixed:** Soft/true-peak **limiter is mandatory** (not optional), `duckEnvelope` removed (no separate music/audio object exists in `objects/registry.ts`), and `-14 LUFS` noted as a common third-party/broadcast target rather than an official Instagram spec.
6. **Cover spec updated:** Output `1080×1920` with title/subject inside the **3:4 profile grid safe area** (`1080×1440` centered, `y: 240..1680`). Sharpness + exposure alone for v1 (no face-detector dependency).
7. **Silence compaction honesty & cache bug fixed:** Measure real video silence % first (expected savings ~$0.10–$0.15/active user/month from the PDF's $0.33/mo baseline — not exaggerated), and store `asrMap` inside `sentSound` (`use-video-words.ts`) so retries never desync timestamps.

## Global Constraints

- Follow `AGENTS.md`: no new npm dependencies unless explicitly approved.
- No TypeScript `any`, no nested ternaries; keep new modules focused and concise.
- Preserve RTL, Persian informal copy (`wording.test.ts` rules: no formal «است», Persian digits via `formatCount`), and the mobile Liquid Glass budget (`glass-flat` inside panels).
- **Never charge credits** on cached hits, AI-error retries, user edits, or previews without export.
- Anti-roadmap: NO T2V/I2V generation, NO heavy avatars, NO 500 MB in-browser Whisper, NO unauthorized Instagram automation.
- Every task runs its targeted `vp test`, `typecheck`, and `vp lint` checks before committing.

## Review Focus

1. **Wrong price extracted from speech:** AI extraction must NEVER auto-apply to the video — it only prefills `ready-panel.tsx` and shows the matched phrase so the user confirms before calling `applyReady`. → Pinned in Task 1.
2. **Spoken Persian word-numbers & ambiguous amounts:** `"دویست و نود هزار تومن"` vs `"دو تا نکته مهم"` — backend must normalize word-numbers to integer `toman`, leave unrelated numbers out, and return `null` when uncertain. → Pinned in Task 1 contract.
3. **Cover text cut off in Instagram 3:4 profile grid:** Exporting a `1080×1920` cover with text near top/bottom edges gets cropped on the profile grid; layout must clamp headline and focal crop inside `y: 240..1680` (with visual guide). → Pinned in Task 2.
4. **Loudness boost crushed by one transient peak:** A `-24 LUFS` phone recording with a single `0.85` peak gets only `+0.4 dB` under gain-only clamping; the mandatory soft limiter must let integrated speech loudness reach target while keeping true peaks `<= 0.891` (`-1 dBTP`). → Pinned in Task 4.
5. **Cached `sentSound` desyncing timestamps on retry:** Re-running captioning after closing/reopening the sheet hits `sentSound` in `use-video-words.ts`; if `asrMap` is not stored beside `{ uuid, shiftMs, sentAt }`, word timestamps shift wrongly. → Pinned in Task 5.

---

## Backend API Contract (Ready to Hand Off)

### A. Transcript Insights (Product, Price, CTA, Hooks, Caption, Hashtags)

`POST /api/v1/studio/transcripts/{transcript_uuid}/insights`

- **Auth / Scope:** Same owner check as `GET /api/v1/studio/transcripts/{uuid}`.
- **Caching:** Keyed by `(transcript_uuid, prompt_version)`. Repeated calls return the cached result immediately with `cached: true` and **zero extra credit charge**. Re-generate only when `{ "force": true }` is explicitly requested (still free if previous run failed).
- **Goal:** Single cheap text-only LLM call over the existing server transcript (`words` indexed `0..N-1`).
- **Request body:**
  ```json
  {
    "content_goal": "shop",
    "brand_name": "گالری رز",
    "force": false
  }
  ```
  - `content_goal`: `"shop" | "creator"` (defaults from user settings).
  - `brand_name`: optional string (max 80 chars).
- **Response `200 OK`:**
  ```json
  {
    "transcript_uuid": "tr_123",
    "cached": false,
    "product": {
      "title": "شال نخی پاییزه",
      "price_toman": 290000,
      "old_price_toman": 380000,
      "cta_channel": "dm",
      "cta_hint": "دایرکت بدید",
      "confidence": "high",
      "evidence": {
        "title_words": [4, 6],
        "price_words": [9, 12],
        "old_price_words": [15, 18],
        "cta_words": [22, 23]
      }
    },
    "post": {
      "hooks": [
        "شالی که با همه استایلت ست میشه!",
        "قبل از اینکه تموم شه قیمت جدیدشو ببین",
        "اگه دنبال شال پاییزه سبک می‌گردی، اینو ببین"
      ],
      "caption": "شال نخی پاییزه موجود شد. برای ثبت سفارش دایرکت پیام بدید.",
      "hashtags": ["#شال_پاییزه", "#استایل_روزانه", "#فروشگاه_آنلاین"]
    }
  }
  ```
- **Strict Rules:**
  - `product` is `null` if no product/price/CTA is clearly present (do NOT invent values).
  - `price_toman` and `old_price_toman`: integer Toman (`null` if missing or uncertain); `old_price_toman` returned only when `> price_toman`. Normalize spoken Persian word-numbers («دویست و نود هزار تومن» → `290000`). Note: verify client `unit` / `parsePrice` convention so Toman vs thousand-Toman never differs by `1000×`!
  - `title`: max 80 chars (matches `ProductFields` `maxLength={80}`).
  - `cta_channel`: `"dm" | "whatsapp" | "telegram" | "phone" | "site" | null` (align with `OrderChannel` in `storage/brand-kit.ts`).
  - `evidence.*_words`: inclusive `[start_index, end_index]` into `transcript.words` (or `null`). **Client computes timestamps** from these indices — backend never returns timestamps.
  - `post.hooks`: up to 3 short opening lines (<= 80 chars each).
  - `post.hashtags`: **max 5** hashtags (2026 Instagram Reels limit).
- **Error Responses:** `404` unknown transcript; `409` transcript not yet `COMPLETED`; `422` validation; `503` LLM temporarily unavailable (client keeps manual `ready-panel.tsx` fully usable).

### B. ASR Glossary Hints (Accuracy Improvement)

Extend existing `POST /api/v1/studio/transcripts` (optional, backward-compatible):

```json
{
  "file_uuid": "...",
  "language": "fa",
  "latin_words": false,
  "smart_terms": false,
  "glossary_terms": ["گالری رز", "شال پلیسه", "پک آبرسان"]
}
```

- `glossary_terms`: optional `string[]`, max 40 terms, max 40 chars each, deduplicated server-side.
- Backend forwards terms as ASR prompt/vocabulary hints **if** the active ASR provider supports it (otherwise safely ignores without failing the request).
- Zero credit increase.

---

### Task 1 (Priority 1): Backend Transcript Extraction → Prefill `ready-panel.tsx` + ASR Glossary Hints

**Files:**
- Modify: `apps/app/src/features/studio/objects/caption/transcribe.ts` (pass optional `glossary_terms`)
- Create: `apps/app/src/features/studio/services/transcript-insights.ts` (typed fetch + Zod schema matching contract A above)
- Create: `apps/app/src/features/studio/model/insights-prefill.ts` (maps `evidence.*_words` → word timestamps + safe prefill object for `useReadyForm` without overwriting touched fields)
- Test: `apps/app/src/features/studio/model/insights-prefill.test.ts`
- Modify: `apps/app/src/features/studio/components/brand/ready-panel.tsx` & `use-ready-form.ts` (show subtle "پیشنهاد از متن ویدیو" button/banner when a transcript exists; user reviews and confirms before clicking Apply)

**Interfaces:**
- Consumes: `Transcript` (`words`), `BrandKit`, `useReadyForm`, `ProductFields` (`title`, `price`, `oldPrice`)
- Produces:
  - `export interface ReadyPrefill { title?: string; price?: string; oldPrice?: string; cardStartMs?: number; confidence: "high" | "medium" | "low" }`
  - `export function prefillFromInsights(insights: TranscriptInsights, words: readonly CaptionWord[]): ReadyPrefill | null`
  - `export function buildGlossaryTerms(kit: BrandKit | null, dictionaryWords: readonly string[], limit?: number): string[]`

- [ ] **Step 1: Write failing tests in `insights-prefill.test.ts`**
  - Maps `price_toman: 290000` and `old_price_toman: 380000` into formatted `ProductFields` strings matching `parsePrice`.
  - Rejects `old_price_toman <= price_toman`.
  - Truncates `title` to 80 chars.
  - Resolves `evidence.price_words: [9, 12]` into exact `words[9].startMs` (clamped safely if out of bounds).
  - Never overwrites fields the user already typed (`touched === true`).
  - `buildGlossaryTerms` deduplicates, trims, drops empty strings, and caps at 40 terms / 40 chars.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/insights-prefill.test.ts`

- [ ] **Step 3: Implement `insights-prefill.ts`, `transcript-insights.ts`, and wire into `ready-panel.tsx` + `transcribe.ts`**
  - Confirm `price_toman` formatting matches `model/price.ts` (`formatPrice` / `parsePrice`) before writing.
  - Keep `ready-panel.tsx` 100% functional manually if the insights request fails or returns `product: null`.
  - Expose extracted `post.hooks`, `post.caption`, and `post.hashtags` (max 5) in a copyable block inside the post/export result panel.

- [ ] **Step 4: Verify**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/insights-prefill.test.ts src/features/studio/model/wording.test.ts && pnpm --dir apps/app typecheck`

- [ ] **Step 5: Commit**
  - `feat(studio): prefill ready-to-sell panel and send ASR glossary hints`

---

### Task 2 (Priority 2): Reels Cover Maker (`1080×1920`, 3:4 Grid Safe Area + Persian Title)

**Why second:** Simple, high immediate value for shops/doctors, zero backend/ML dependency for v1 (sharpness + exposure + editable Persian title). Face detection is optional later.

**Files:**
- Create: `apps/app/src/features/studio/model/cover-score.ts`
- Test: `apps/app/src/features/studio/model/cover-score.test.ts`
- Create: `apps/app/src/features/studio/services/find-cover-frames.ts`
- Create: `apps/app/src/features/studio/components/cover-picker-panel.tsx` (`1080×1920` output, 3:4 grid safe box `y: 240..1680`, Persian title input using Brand Kit font/colors, one-tap download/save)

**Interfaces:**
- Produces:
  - `export const COVER_SIZE = { width: 1080, height: 1920 } as const`
  - `export const GRID_SAFE_BOX = { x: 0, y: 240, width: 1080, height: 1440 } as const` (3:4 centered Instagram profile grid)
  - `export interface CoverFrameMetrics { t: number; sharpness: number; brightness: number }`
  - `export function laplacianVariance(luma: Uint8ClampedArray, width: number, height: number): number`
  - `export function rankCoverFrames(candidates: readonly CoverFrameMetrics[], limit?: number, minGap?: number): CoverFrameMetrics[]`

- [ ] **Step 1: Write failing tests in `cover-score.test.ts`**
  - All-black / solid-color frame returns `sharpness: 0` (no `NaN`).
  - Sharp edge frame ranks strictly above blurred frame.
  - Underexposed (`< 0.2`) and overexposed (`> 0.9`) frames are penalized.
  - Enforces `minGap` (default `1.0s`) between the top 3 returned timestamps.
  - `GRID_SAFE_BOX` aspect ratio is exactly `3:4` (`1080 / 1440 === 0.75`) centered vertically inside `1080×1920`.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/cover-score.test.ts`

- [ ] **Step 3: Implement `cover-score.ts`, `find-cover-frames.ts`, and `cover-picker-panel.tsx`**
  - Sample up to 24 evenly spaced frames across the clip (downscaled to ~240px wide for fast scoring).
  - Render chosen frame + editable RTL Persian title centered inside `GRID_SAFE_BOX` with a toggleable 3:4 grid guide, then export `1080×1920` JPEG/PNG.

- [ ] **Step 4: Verify**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/cover-score.test.ts src/features/studio/model/wording.test.ts && pnpm --dir apps/app typecheck`

- [ ] **Step 5: Commit**
  - `feat(studio): add 1080x1920 Reels cover maker with 3:4 safe grid and sharpness ranking`

---

### Task 3 (Priority 3): Teleprompter Sentence Retake (`recorder/`)

**Why third:** Huge time-saver for doctors, clinics, and teachers recording scripted videos — re-record one botched sentence without redoing the whole clip (note: teleprompter itself is not unique since Instagram Edits also has one; **per-sentence retake + seamless splice** is the real differentiator).

**Files:**
- Modify: `apps/app/src/features/studio/recorder/take-model.ts` (support replacing an indexed line/part cleanly)
- Modify: `apps/app/src/features/studio/recorder/script-step.tsx` & `review-step.tsx` (split script into lines/sentences; tap "دوباره بگیر" on one line to re-record only that segment)
- Modify: `apps/app/src/features/studio/recorder/join-parts.ts` (trim leading/trailing silence on retake parts using existing speech energy/gate before joining)
- Test: `apps/app/src/features/studio/recorder/take-model.test.ts` (extend with single-line replace & undo/cancel leaving previous take intact)

- [ ] **Step 1: Write failing tests in `take-model.test.ts`**
  - Replacing segment `i` keeps segments `0..i-1` and `i+1..N-1` intact in order.
  - Canceling a retake restores the previous segment unchanged.
  - Joining preserves total duration accuracy.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/recorder/take-model.test.ts`

- [ ] **Step 3: Implement segment retake in `recorder/`**
  - Reuse existing `join-parts.ts` and `reencode-parts.ts` pipeline.

- [ ] **Step 4: Verify**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/recorder/take-model.test.ts src/features/studio/recorder/join-parts.test.ts && pnpm --dir apps/app typecheck`

- [ ] **Step 5: Commit**
  - `feat(studio): support single-sentence retake in teleprompter recorder`

---

### Task 4 (Priority 4): Loudness Normalization with Mandatory Limiter (No Ducking)

**Why fourth:** Pure TypeScript DSP (0 KB model, 0 API cost). Fixes the v1 bug where gain-only clamping left `-24 LUFS` tracks with a `0.85` transient at only `+0.4 dB` boost instead of reaching target loudness. Auto-ducking is **removed** because `objects/registry.ts` has no separate music/audio object type.

**Files:**
- Create: `apps/app/src/features/studio/model/loudness.ts`
- Test: `apps/app/src/features/studio/model/loudness.test.ts`
- Modify: `apps/app/src/features/studio/workers/export-audio.ts` (apply gain + mandatory soft limiter)
- Modify: `apps/app/src/features/studio/workers/audio.worker.ts` (match export in preview)

**Interfaces:**
- Produces:
  - `export const TARGET_LUFS = -14` *(common broadcast / third-party Reels recommendation, not an official Instagram spec)*
  - `export const PEAK_CEILING = 0.89125` (`-1 dBTP`)
  - `export function measureLoudness(left: Float32Array, right: Float32Array): { lufs: number; peak: number }`
  - `export function normalizationGain(lufs: number, targetLufs?: number, maxBoostDb?: number): number`
  - `export function applyGainWithLimiter(left: Float32Array, right: Float32Array, gain: number, ceiling?: number): void`

- [ ] **Step 1: Write failing tests in `loudness.test.ts`**
  - Digital silence returns `gain: 1` (never `Infinity` or `NaN`).
  - Quiet speech (`-24 LUFS`) with a single `0.85` transient peak receives meaningful boost (capped by `maxBoostDb`, default `+12 dB`) **and** `applyGainWithLimiter` guarantees every output sample satisfies `Math.abs(s) <= PEAK_CEILING`.
  - Soft-knee limiter smoothly shapes samples above `0.7 * ceiling` without hard-clipping flat tops or inverting sign.

- [ ] **Step 2: Run test to verify it fails**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/loudness.test.ts`

- [ ] **Step 3: Implement `model/loudness.ts` and wire into `export-audio.ts` + `audio.worker.ts`**
  - Limiter is **mandatory** whenever normalization gain `> 1`.
  - Keep toggle opt-in or clearly labeled («تنظیم بلندی صدا») in `EditToolsPanel` next to Volume/Speed.

- [ ] **Step 4: Verify**
  - Run: `pnpm --dir apps/app exec vp test run src/features/studio/model/loudness.test.ts && pnpm --dir apps/app typecheck`

- [ ] **Step 5: Commit**
  - `feat(studio): add loudness normalization with mandatory soft true-peak limiter`

---

### Task 5 (Priority 5): Silence-Compacted ASR Upload (Measure First, Cache `asrMap`)

**Why fifth:** Pure API cost optimization (~$0.10–$0.15/active user/month from the PDF's $0.33/mo estimate — not a user-facing quality win). **Gate before shipping:** measure silence ratio on 5–10 real Iranian shop/talking-head videos first; skip implementing if average silence saved is `< 15%`.

**Files:**
- Create: `apps/app/src/features/studio/model/asr-compact.ts`
- Test: `apps/app/src/features/studio/model/asr-compact.test.ts`
- Modify: `apps/app/src/features/studio/services/local-audio.ts`
- Modify: `apps/app/src/features/studio/objects/caption/use-video-words.ts` (CRITICAL FIX: store `asrMap` inside `sentSound` entry `{ uuid, shiftMs, sentAt, asrMap }`)

**Interfaces:**
- Consumes: `Span` from `model/skips.ts`
- Produces:
  - `export interface AsrMap { kept: Span[]; compactedDuration: number; savedRatio: number }`
  - `export function buildAsrMap(speech: readonly Span[], totalDuration: number, options?: { minGap?: number; pad?: number }): AsrMap`
  - `export function remapAsrMs(map: AsrMap, compactedMs: number): number`
  - `export function remapCaptionWords<T extends { startMs: number; endMs: number }>(map: AsrMap, words: readonly T[]): T[]`

- [ ] **Step 1: Benchmark 5–10 real user/fixture videos** to record actual silence percentage before building.
- [ ] **Step 2: Write failing tests in `asr-compact.test.ts`**
  - Empty `speech` returns single full span `[0, totalDuration]`, `savedRatio: 0`.
  - Leading/middle/trailing silences `> minGap` (`0.7s`) cut while keeping `pad` (`0.15s`).
  - `remapAsrMs` maps compacted timestamps back to original media seconds accurately across 3+ gaps (including leading silence).
  - Re-running `useVideoWords` with a cached `sentSound` entry reuses its stored `asrMap` (preventing timestamp drift on retry!).
- [ ] **Step 3: Implement `asr-compact.ts` and update `local-audio.ts` + `use-video-words.ts`.**
- [ ] **Step 4: Verify** with `vp test`, `typecheck`, and `vp lint`.
- [ ] **Step 5: Commit**
  - `feat(studio): compact long silences before ASR with cached timestamp remap`

---

## Deferred (Validate With Real Users First)

- **On-device Face Tracking / Auto-Reframe (`@mediapipe/tasks-vision` BlazeFace ~230 KB):** Interview 5–10 Iranian Instagram shops first to verify how often they shoot horizontal talking-head vs vertical or hands-only/product-only reels.
- **`Silero VAD v6` ONNX (~2 MB):** Drop-in upgrade behind the existing speech-meter interface only if RNNoise's speech probability proves inaccurate in noisy shops/cafes.
- **`Auto-Relight`:** Histogram/gamma adjustment building on `recorder/use-low-light.ts`.
