# Studio Video Captioning UX & Native-App Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor `apps/app/src/features/studio` into a native-app-feeling, caption-first video workspace where ordinary users can add a video, auto-caption, pick a live-previewed style, edit words, append more clips, and download/share within 4–5 thumb-zone actions while preserving all advanced tools inside "بیشتر ⋯".

**Architecture:** Keep the unified Konva canvas, storage, worker export, and `@perpix/caption-renderer` intact. Refactor the entry flow (`StudioHome`, `CreateDesignPanel`), shell (`StudioScreen`, `DesignPage`, `EditorActions`), scrubber/timeline (`CollapsedTransport`, `DesignEditor`), smart dock + overflow sheet (`DesignDock`, `MoreToolsPanel`, `TextAppearancePanel`), guided captioning (`AutoCaptionPanel` → `CaptionStylePanel` half-sheet with live canvas refit → `CaptionEditPanel`), and simplified export (`ExportPanel`, `ExportResultPanel`).

**Tech Stack:** React 19, TypeScript, `@perpix/ui` (Base UI + Tailwind v4 Liquid Glass tokens), `@phosphor-icons/react`, `@perpix/i18n`, Vitest (`vp test`), Playwright.

**Spec:** [2026-12-08-studio-caption-ux-refactor-design.md](file:///home/attila/Projects/perpix/perpix-app/docs/superpowers/specs/2026-12-08-studio-caption-ux-refactor-design.md)

## Global Constraints

- Strictly use `@perpix/ui` components, `Typography` roles (`large-title`..`caption`), semantic tokens, `glass`/`glass-flat`, `data-canvas-busy`, and CSS-only motion (`pressable`, `focus-ring`).
- Never use `text-[..px]`, `rounded-[..]`, `#hex`, `rgb()` in UI components, `transition-all`, `!important`, or `any`.
- Use `@phosphor-icons/react` (`XIcon` naming, `regular` default, `fill` active, `bold` for dots/checks, `rtl:rotate-180` for directional icons).
- Design mobile-first at `390px` in `dir="rtl"` (`Sheet` on `< md`, `Dialog` on `>= md` via `ResponsivePanel`).
- Keep `DesignDocument` v1/v2 schema, workers, OPFS storage, and backend APIs untouched; keep all components focused (~100 logical lines max).
- Primary `DesignDock` holds at most 4–5 actions in every state.

## Review Focus

1. **Multi-video active context when nothing is selected:** Scrubbing from Video 1 (captioned) to Video 2 (uncaptioned) with `selectedId === null` must switch the dock from `استایل / کلمه‌ها` to `زیرنویس خودکار`, and never apply Video 1's captions to Video 2.
2. **Half-sheet canvas refit on mobile vs desktop:** Opening `CaptionStylePanel` (`detent="half"`) on `< md` (`390×844`) must reserve `60dvh` bottom padding in `<main>` so bottom-anchored captions fit in the top ~40% viewport; on `>= md` dialogs it must NOT shrink `<main>`.
3. **Word seek time mapping on trimmed/split captions:** Tapping a word in `CaptionEditPanel` for a split/trimmed clip (`offset > 0` or `start > 0`) must map `word.startMs` accurately into `[caption.start, caption.start + caption.duration]` and pause/unmount cleanup must stop playback cleanly.
4. **Text/Icon selection target in `MoreToolsPanel`:** When a `Text` or `Icon` is selected, split/duplicate/timing/layer/animation/delete must act on the selected object and hide video-only items (`صدا`, `طول کامل`, `جابه‌جایی`), instead of accidentally mutating or deleting the underlying video.
5. **Auto-handoff after transcription when user cancels or speech is empty:** `AutoCaptionPanel` must open `CaptionStylePanel` only when words were actually found and added, never on `noSpeech`, abort, or error.

---

### Task 1: Pure Context & Word-Seek Timing Helpers (TDD)

**Files:**
- Create: `apps/app/src/features/studio/model/dock-context.ts`
- Create: `apps/app/src/features/studio/model/dock-context.test.ts`
- Modify: `apps/app/src/features/studio/objects/caption/caption-words.ts`
- Modify: `apps/app/src/features/studio/objects/caption/caption-words.test.ts`

**Interfaces:**
- Produces in `dock-context.ts`:
  - `export type DockMode = "empty" | "video-uncaptioned" | "captioned" | "object";`
  - `export interface DockContext { mode: DockMode; activeVideo: VideoObject | null; activeCaption: CaptionObject | null; selected: DesignObject | undefined; targetObject: DesignObject | null; }`
  - `export function resolveDockContext(objects: readonly DesignObject[], selectedId: string | null, playheadTime: number): DockContext`
- Produces in `caption-words.ts`:
  - `export function wordDesignTime(word: Pick<CaptionWord, "startMs">, caption: Pick<CaptionObject, "start" | "duration" | "offset">): number`

- [ ] **Step 1: Write failing tests in `dock-context.test.ts` and `caption-words.test.ts`**
  - Test `resolveDockContext`: empty objects -> `"empty"`; uncaptioned video at playhead (even with `selectedId: null`) -> `"video-uncaptioned"`; scrubbing from captioned video 1 to uncaptioned video 2 with `selectedId: null` -> switches `activeVideo` and `"video-uncaptioned"`; captioned video or linked caption selected -> `"captioned"` with `activeVideo` & `activeCaption`; text/icon selected -> `"object"` with `targetObject === selected`.
  - Test `wordDesignTime`: untrimmed caption at `start: 0, offset: 0` -> `word.startMs / 1000`; trimmed/split clip at `start: 5, offset: 3, duration: 4` with `startMs: 4500` -> `6.5`; clamps before `start` and past `start + duration`.
- [ ] **Step 2: Run unit tests to verify they fail**
  - Run: `pnpm --filter perpix-app exec vp test --run src/features/studio/model/dock-context.test.ts src/features/studio/objects/caption/caption-words.test.ts`
  - Expected: FAIL (`resolveDockContext` / `wordDesignTime` not found).
- [ ] **Step 3: Implement `resolveDockContext` and `wordDesignTime`**
  - Write focused pure functions using `captionsOfVideo`, `isLinked`, `isVisibleAt`.
- [ ] **Step 4: Run unit tests to verify they pass**
  - Run: `pnpm --filter perpix-app exec vp test --run src/features/studio/model/dock-context.test.ts src/features/studio/objects/caption/caption-words.test.ts`
  - Expected: PASS (all cases green).

---

### Task 2: Friendly Persian Video-Captioning Copy & New i18n Keys

**Files:**
- Modify: `apps/app/src/shared/i18n/locales/fa.json` (`features.studio` section only)

**Interfaces:**
- Produces typed Paraglide keys compiled via `pnpm --filter perpix-app exec perpix-i18n compile`:
  - Updated video-first copy: `list.title`, `list.empty`, `list.create`, `create.heading`, `create.submit`, `create.emptyStartAction`, `export.short`, `export.begin`, etc.
  - New keys: `create.renameToggle`, `create.startEmptyCanvas`, `dock.more`, `dock.appearance`, `more.title`, `more.clipSection`, `more.canvasSection`, `more.timing`, `more.layer`, `caption.styleAfterCreated`, `caption.editWordsAction`, `caption.playFromWord`, `caption.pauseWord`, `caption.exactTiming`, `export.advancedSettings`.

- [ ] **Step 1: Inspect exact existing usages of modified `features.studio.*` keys across `apps/app/src/features/studio/`**
  - Keep every existing key referenced elsewhere valid; add new keys cleanly under `features.studio`.
- [ ] **Step 2: Update `apps/app/src/shared/i18n/locales/fa.json` and run `perpix-i18n compile`**
  - Run: `pnpm --filter perpix-app exec perpix-i18n compile`
  - Expected: Exit 0 with updated Paraglide message functions.

---

### Task 3: Frictionless Home & Video-First Creation (`StudioHome`, `CreateDesignPanel`)

**Files:**
- Modify: `apps/app/src/features/studio/components/studio-home.tsx`
- Modify: `apps/app/src/features/studio/components/create-design-panel.tsx`

**Interfaces:**
- Consumes `CreateDesignPanelProps` (`open`, `onOpenChange`, `pending`, `onSubmitEmpty`, `onSubmitVideo`).
- Behavior:
  - `StudioHome`: empty state renders a primary CTA button (`شروع با اولین ویدیو`) directly below the empty description; header/footer CTA uses video-first label.
  - `CreateDesignPanel`: defaults directly to `VideoStartPicker` without showing `Input` title or `Tabs` upfront; sets title automatically via `videoTitleFromName`; reveals optional rename `Input` behind a small toggle button (`تغییر نام`) and switches to `SizePicker` + title via a subtle secondary link (`ساخت بوم خالی (بدون ویدیو)`).

- [ ] **Step 1: Update `studio-home.tsx` empty state with direct CTA button**
- [ ] **Step 2: Refactor `create-design-panel.tsx` into video-first picker + secondary empty-canvas toggle**
- [ ] **Step 3: Run typecheck**
  - Run: `pnpm --filter perpix-app typecheck`
  - Expected: PASS with 0 errors.

---

### Task 4: Native App Shell, Touch Scrubber, Collapsed-by-Default Timeline & Mobile Half-Sheet Canvas Refit

**Files:**
- Modify: `apps/app/src/features/studio/components/studio-screen.tsx`
- Modify: `apps/app/src/features/studio/components/design-page.tsx`
- Modify: `apps/app/src/features/studio/components/editor-actions.tsx`
- Modify: `apps/app/src/features/studio/components/collapsed-transport.tsx`
- Modify: `apps/app/src/features/studio/components/save-status.tsx`
- Modify: `apps/app/src/features/studio/components/design-editor.tsx`

**Interfaces:**
- `StudioScreenProps`: add `canvasBusy?: boolean` (sets `data-canvas-busy=""` when true) and `panelOffset?: string` (or numeric/CSS bottom reserve used when `timelineOpen`, `CollapsedTransport`, or a mobile `detent="half"` sheet is open).
- `CollapsedTransportProps`: `{ playhead: Playhead; duration: number; onOpenTimeline: () => void }`.

- [ ] **Step 1: Update `studio-screen.tsx` to support `canvasBusy` and dynamic `<main>` bottom reserve (including mobile `max-md:` half-sheet refit)**
- [ ] **Step 2: Move `back` (`ArrowRightIcon className="ltr:rotate-180"`) to `leading` in `design-page.tsx` and remove `FilmStripIcon` toggle from `editor-actions.tsx`**
- [ ] **Step 3: Upgrade `collapsed-transport.tsx` with `@perpix/ui` `Slider` scrubber + Play/Pause + `TimeReadout` + `"تایم‌لاین"` toggle**
- [ ] **Step 4: Update `design-editor.tsx`: default `timelineWanted()` to `false` (`studio-v3:timeline`), hide `CollapsedTransport` when `document.objects.length === 0`, pass `playhead={hasVideo || timelineOpen || playing ? playhead : null}` to `DesignCanvas`, and wire `canvasBusy`**
- [ ] **Step 5: Run typecheck & unit tests**
  - Run: `pnpm --filter perpix-app typecheck && pnpm --filter perpix-app exec vp test --run src/features/studio/`
  - Expected: PASS.

---

### Task 5: Smart 4–5 Button Bottom Dock, Consolidated Text Appearance & `MoreToolsPanel`

**Files:**
- Create: `apps/app/src/features/studio/components/more-tools-panel.tsx`
- Create: `apps/app/src/features/studio/objects/text/text-appearance-panel.tsx`
- Modify: `apps/app/src/features/studio/objects/text/text-properties.tsx`
- Modify: `apps/app/src/features/studio/objects/icon/icon-properties.tsx`
- Modify: `apps/app/src/features/studio/components/design-dock.tsx`
- Modify: `apps/app/src/features/studio/components/design-editor.tsx`

**Interfaces:**
- `DesignDock`: renders concise 4–5 button bar based on `DockContext` (`empty`, `video-uncaptioned`, `captioned`, `object`) with optional `moreButton` (`DotsThreeIcon weight="bold"`) and recovery controls when active video is `missing`/`unsupported`.
- `TextAppearancePanel`: consolidates `TextStylePanel` (weight, align, highlight) + font size `-`/`+` + palette/custom color into one `ResponsivePanel`. `TextProperties` exposes `ویرایش`, `ظاهر`, `حذف` (≤ 5 buttons total with `بازگشت` & `بیشتر ⋯`).
- `MoreToolsPanel`: `ResponsivePanel` containing:
  - Target-aware clip/object section (`برش در لحظه پخش`, `کپی`, video-only `طول کامل` / `جابه‌جایی` / `صدا`, `TimingPanel` start/duration nudges, `لایه بالاتر/پایین‌تر`, `باز کردن تایم‌لاین کامل`, `حذف`).
  - Canvas & additions section (`افزودن متن`, `افزودن آیکون`, `پس‌زمینه`, `انیمیشن` triggering `AnimationPanel` sheet).

- [ ] **Step 1: Create `text-appearance-panel.tsx` and simplify `text-properties.tsx` & `icon-properties.tsx`**
- [ ] **Step 2: Create `more-tools-panel.tsx` with clean target resolution (`selected` vs `activeVideo`) and `@perpix/ui` rows**
- [ ] **Step 3: Refactor `design-dock.tsx` & wire `resolveDockContext` + `MoreToolsPanel` in `design-editor.tsx`**
- [ ] **Step 4: Verify `AnimationPanel` can be opened cleanly from `MoreToolsPanel` (`open` controlled or triggerable) and stays < 100 logical lines per file**
- [ ] **Step 5: Run typecheck & unit tests**
  - Run: `pnpm --filter perpix-app typecheck && pnpm --filter perpix-app exec vp test --run src/features/studio/`
  - Expected: PASS.

---

### Task 6: Guided Auto-Caption → Half-Sheet Style Picker & Word Editor Playback

**Files:**
- Modify: `apps/app/src/features/studio/objects/caption/auto-caption-button.tsx`
- Modify: `apps/app/src/features/studio/objects/caption/caption-style-panel.tsx`
- Modify: `apps/app/src/features/studio/objects/caption/caption-properties.tsx`
- Modify: `apps/app/src/features/studio/objects/caption/caption-edit-panel.tsx`
- Modify: `apps/app/src/features/studio/objects/caption/word-editor.tsx`
- Modify: `apps/app/src/features/studio/components/design-editor.tsx`

**Interfaces:**
- `AutoCaptionPanelProps`: add `onCreated?: (captionId: string) => void`. Call `onCreated(caption.id)` right after `onAdd(caption)` (only when `words.length > 0`).
- `CaptionStylePanelProps`: add optional `subtitle?: string` and `onEditWords?: () => void`; uses `ResponsivePanel` `detent="half"`.
- `CaptionEditPanelProps`: add `caption?: Pick<CaptionObject, "start" | "duration" | "offset">` and `playhead?: Playhead`.

- [ ] **Step 1: Wire `onCreated` handoff in `auto-caption-button.tsx` and `design-editor.tsx` so completing auto-caption automatically opens `CaptionStylePanel` with `subtitle`**
- [ ] **Step 2: Refactor `caption-style-panel.tsx` with `detent="half"`, `@perpix/ui` `Card` + horizontal `scroll-snap` carousel on mobile (`sm:grid sm:grid-cols-3`), live canvas preview, and footer `"ویرایش کلمه‌ها"` + `"تأیید"`**
- [ ] **Step 3: Wire mobile `detent="half"` open state into `StudioScreen` `panelOffset` in `design-editor.tsx` so bottom captions resize cleanly above the sheet**
- [ ] **Step 4: Update `caption-edit-panel.tsx` & `word-editor.tsx`: silent `playhead.seek(wordDesignTime(word, caption))` + `playhead.pause()` on word tap/prev/next, explicit Play/Pause toggle in `WordEditor`, and collapsed `@perpix/ui` `Accordion` for `تنظیم دقیق زمان` (`TimeStepper`s)**
- [ ] **Step 5: Run typecheck & unit tests**
  - Run: `pnpm --filter perpix-app typecheck && pnpm --filter perpix-app exec vp test --run src/features/studio/`
  - Expected: PASS.

---

### Task 7: Simplified Export & Share (`ExportPanel`, `ExportResultPanel`)

**Files:**
- Modify: `apps/app/src/features/studio/components/export-panel.tsx`
- Modify: `apps/app/src/features/studio/components/export-result-panel.tsx`

**Interfaces:**
- Preserve `ExportPanelProps` and `ExportResultPanelProps` signatures so `DesignEditor` wiring stays intact.
- `ExportPanel`: shows clear default summary (`qualities[quality] · حدود X مگابایت`), visible slow/issue warning when triggered, and tucks `RadioGroup` (quality) + `ButtonGroup` (FPS) inside a collapsed `@perpix/ui` `Accordion`.
- `ExportResultPanel`: promotes `اشتراک‌گذاری` (`variant="tinted"`) when `file !== null`, or `ذخیره در دستگاه` (`variant="tinted"`) when Web Share is unavailable.

- [ ] **Step 1: Refactor `export-panel.tsx` using `@perpix/ui` `Accordion` for quality & FPS**
- [ ] **Step 2: Polish `export-result-panel.tsx` button hierarchy and video preview sizing**
- [ ] **Step 3: Run typecheck & lint**
  - Run: `pnpm --filter perpix-app typecheck && pnpm --filter perpix-app lint`
  - Expected: PASS.

---

### Task 8: Update E2E Tests, Run Full Studio Test Suite & Responsive QA

**Files:**
- Modify: `apps/app/src/features/studio/_tests/support/editor.ts` (if helpers reference moved dock tools)
- Modify: `apps/app/src/features/studio/_tests/studio-designs.spec.ts`
- Modify: `apps/app/src/features/studio/_tests/studio-captions.spec.ts`
- Modify: `apps/app/src/features/studio/_tests/studio-video.spec.ts`
- Modify: `apps/app/src/features/studio/_tests/studio-clip-edits.spec.ts`

- [ ] **Step 1: Update existing E2E specs for the new UX flows and add E2E coverage for:**
  - Empty Studio 1-tap start & video-first `CreateDesignPanel` (plus secondary empty canvas path)
  - Guided `AutoCaptionPanel` → automatic `CaptionStylePanel` handoff → `CaptionEditPanel` word seek
  - Dock ≤ 5 actions on 390px + `MoreToolsPanel` access to clip tools, text/icon/background/timeline
  - Collapsed `ExportPanel` accordion & export trigger
- [ ] **Step 2: Run all Studio unit tests, typecheck, and lint**
  - Run: `pnpm --filter perpix-app typecheck && pnpm --filter perpix-app lint && pnpm --filter perpix-app exec vp test --run src/features/studio/`
  - Expected: 0 errors, all unit tests pass.
- [ ] **Step 3: Run Studio Playwright E2E specs (Chromium) and verify visually on 390px mobile + desktop**
  - Run: `pnpm --filter perpix-app exec playwright test src/features/studio/_tests/ --project=chromium`
  - Expected: All specs pass.
