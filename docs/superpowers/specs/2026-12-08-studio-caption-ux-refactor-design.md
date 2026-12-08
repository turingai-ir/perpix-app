# Studio Video Captioning UX & Native-App Refactor Design

**Date:** 2026-12-08  
**Status:** Ready for Approval (builder check completed & decisions applied)  
**Scope:** `apps/app/src/features/studio` (UI/UX, flows, copy, and component organization; preserving workers, rendering engine, `@perpix/caption-renderer`, and backend API contracts)

---

## 1. Intent & Why

PerPix Studio is meant to be a **video captioning product** for ordinary users with minimal technical or video-editing knowledge. Today, Studio behaves like a general-purpose graphic design + multi-track timeline editor:

- Entry (`StudioHome`, `CreateDesignPanel`) asks for a "design title" and presents empty canvas aspect-ratio presets before the user has even picked a video.
- `DesignEditor` opens with the multi-track `TimelinePanel` expanded by default (taking up significant vertical space) and dumps 11+ technical actions (`انیمیشن`, `لایه`, `برش`, `کپی`, `طول کامل`, `جابه‌جایی`, `زمان‌بندی ±0.1s`) into a single horizontal scrolling `SelectionDock` on 390px screens.
- After `AutoCaptionPanel` finishes transcribing speech, it shows a toast and closes—never guiding the user to pick a caption style or review words.
- When nothing is selected on the canvas, caption actions (`استایل`, `کلمه‌ها`) and `ویدیو بعدی` disappear from the bottom dock.
- `ExportPanel` asks non-technical users to pick FPS (`24 / 30 / 60`) and quality tiers before exporting.

Meanwhile, `@perpix/ui` provides a Liquid Glass, mobile-first, native-app component system (`Sheet`, `Dialog`, `Card`, `Toolbar`, `Accordion`, `Slider`, `Typography`, `pressable`, `data-canvas-busy`). Studio should feel like a focused **native mobile/desktop app** (similar to Captions / CapCut's caption flow) where every core task—**upload video → auto-caption → pick style → edit words → add another video → download & share**—is immediately at hand.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Zero-friction start:** Go from Studio home to a video on the canvas in one action, without naming a "design" or choosing empty canvas dimensions upfront.
2. **Guided captioning flow:** Automatically hand off from speech transcription (`AutoCaptionPanel`) directly into live style selection (`CaptionStylePanel` in half-sheet mode over the visible canvas), with a seamless path to word editing.
3. **Thumb-first, native-app editor shell:** Replace the overloaded horizontal dock with a context-aware 4–5 action bottom dock that keeps core caption/video actions visible even when nothing is selected, while moving advanced tools into a clean **"بیشتر ⋯" (More)** sheet/menu.
4. **Collapsed-by-default timeline + touch scrubber:** Keep the complex multi-track timeline collapsed by default and upgrade `CollapsedTransport` with a direct touch scrubber (`Slider`) so ordinary users can seek effortlessly.
5. **Simple 1-tap export & share:** Default to smart quality/FPS settings inside a simplified `ExportPanel`, keeping advanced options tucked inside a collapsible `Accordion`.
6. **Preserve every existing capability:** Text, icons, backgrounds, animations, clip splitting/duplication/layering, multi-video sequencing, and full timeline editing remain fully functional inside "بیشتر ⋯" / secondary flows.

### Non-Goals
- Changing backend API endpoints, transcript polling, caption presets schema, or `@perpix/caption-renderer`.
- Rewriting `DesignDocument` schema (`DOCUMENT_SCHEMA_VERSION = 2`), canvas Konva rendering, OPFS media storage, or WebCodecs export workers.
- Modifying `@perpix/ui` itself unless a small bug is found (use existing `@perpix/ui` components and tokens).

### Anti-Goals
- **No multi-step forced wizard that traps the user:** Users must stay on the unified canvas workspace so they can add a second video, tweak words, change style, or re-export at any moment without switching between "beginner mode" and "pro mode" pages.
- **No horizontal scrolling clutter in the primary dock on 390px mobile:** The primary bottom dock must fit comfortably without burying critical buttons off-screen.
- **No web-like forms or generic placeholders:** Follow `@perpix/ui` Liquid Glass, `Typography` roles, semantic tokens, logical RTL spacing, and CSS-only transitions.

---

## 3. Constraints

- **UI Kit & Design Standards:** Strictly follow `@perpix/ui` (`perpix-ui-kit` skill): Base UI primitives, `glass`/`glass-flat`, `data-canvas-busy` during playback/scrubbing/dragging, `@phosphor-icons/react` (`XIcon` naming, `regular` weight default, `fill` for active, `bold` for dots/checks, `rtl:rotate-180` for directional icons), no `text-[..px]` / `rounded-[..]` / `#hex` / `transition-all`.
- **Mobile-first & RTL:** Design for `390px` baseline in `dir="rtl"` (Persian default), scaling cleanly to `md:` / `lg:` desktop viewports via `ResponsivePanel` (`Sheet` on `< md`, `Dialog` on `>= md`).
- **Backwards compatibility:** Existing saved designs (`DesignDocument` v1/v2) and existing video/caption/clip-edit behaviors must continue to load and save without migration breakage.
- **Test compatibility:** Existing Playwright tests in `apps/app/src/features/studio/_tests/` (`studio-captions.spec.ts`, `studio-video.spec.ts`, etc.) rely on semantic roles, labels, and `data-testid`s; tests affected by intentional UX/label changes will be updated alongside the refactor.

---

## 4. Approaches Considered

### Approach 1: Unified Native Canvas Workspace + Guided Flow *(Chosen)*
Keep a single unified canvas editor (`DesignEditor`), simplify the entry flow (`StudioHome` / `CreateDesignPanel`), collapse the full timeline by default in favor of a touch scrubber, replace the 11-item dock with a smart 4–5 item dock + **"بیشتر ⋯"** sheet, and chain `AutoCaptionPanel` → `CaptionStylePanel` (`detent="half"`) → optional `CaptionEditPanel`.

- **Why chosen:** Users stay on the real canvas with live video/caption preview at every step; adding a second video or adjusting style/words works naturally in one workspace; preserves all existing Konva/worker/storage infrastructure with focused component refactoring.

### Approach 2: Linear 4-Step Wizard + "Advanced Studio" Escape Hatch *(Rejected)*
Split the flow into 4 separate linear screens (1. Video → 2. Caption → 3. Style → 4. Export) with a toggle to jump into the current `DesignEditor`.

- **Why rejected:** Adding a second video, revisiting word edits after picking a style, or adding a quick title breaks a linear wizard and forces maintaining two separate editor experiences.

---

## 5. Detailed Design

### 5.1 Entry & Project Creation (`StudioHome`, `CreateDesignPanel`, `DesignCard`)

1. **Friendly video-first copy & empty state (`StudioHome`):**
   - Reframe copy from graphic-design terminology (`طرح‌های من` / `طرح جدید`) to video-captioning language (e.g., `ویدیوهای من`, `ویدیو جدید`).
   - Empty state (`designs.data.length === 0`): Show a clear, centered native empty card with a primary CTA button (`شروع با اولین ویدیو` / `انتخاب ویدیو`) directly on the screen in addition to the top/bottom primary action, so a first-time user doesn't have to hunt for the button.
   - `DesignCard`: Keep the native full-width mobile row / desktop grid tile, adding a rename action inside the card's `DropdownMenu` alongside `حذف` (or keeping rename inside the editor—see §5.2; **Builder call:** keep `DesignCard` menu focused on `حذف` for now unless a rename API helper is already trivial, and provide rename inside the editor header via `useDesignActions` / `designs` service—let's verify if `rename` API exists, otherwise keep title editable via existing update endpoint or skip rename if backend doesn't support title patch cleanly).
     *(Note: Checked `StudioHome`—let's verify `designs.ts` service capabilities during planning; if `saveDesign` or `PATCH` supports `title`, allow inline/sheet rename from editor header, otherwise auto-generate title from video filename cleanly without blocking creation.)*

2. **Frictionless creation (`CreateDesignPanel`):**
   - **Primary view = Video picker directly:** Remove the mandatory `اسم طرح` input and top-level `شروع با ویدیو / قالب خالی` tabs from blocking the user.
   - Open directly onto `VideoStartPicker` (drag/drop or tap to pick from device + gallery list).
   - **Auto-title:** When a video is selected, derive the project title automatically via `videoTitleFromName(suggestedName, defaultTitle, DESIGN_TITLE_MAX_LENGTH)`. (Optionally provide a subtle collapsed/inline edit link `تغییر نام پروژه` or handle title editing in the editor, so the user isn't forced through a form field.)
   - **1-tap submit or clear confirmation:** Once a video is picked (from gallery or local file), show its preview card (`VideoStartPicker` preview) with the primary button `ساخت و ورود به استودیو` (or `ادامه`), and only show a subtle secondary link/button `شروع با بوم خالی (بدون ویدیو)` that switches to `SizePicker` + title input if someone genuinely wants an empty canvas.

---

### 5.2 Native App Top Bar & Performance Shell (`StudioScreen`, `DesignPage`, `EditorActions`)

1. **Standard native navigation layout (`DesignPage` & `StudioScreen`):**
   - Place the Back button (`برگشت به ویدیوها` using `ArrowRightIcon className="ltr:rotate-180"`) in `StudioScreen`'s `leading` slot (start of the floating pill bar), matching `StudioHome` and native mobile conventions.
   - Show the project title in the center/start next to `leading`, and keep `SaveStatus` ultra-clean (compact subtle icon/dot next to title or status tooltip, surfacing text/retry button only when `saving`, `error`, or `conflict`).
   - Right/end (`action` slot): Compact `Undo` + `Redo` icon buttons + prominent primary pill button `ذخیره ویدیو` / `خروجی` (`ExportButton` with `variant="tinted"`).
   - Remove the `FilmStripIcon` timeline toggle from the top bar (`EditorActions`)—timeline expand/collapse lives in one consistent place right above the dock (`CollapsedTransport` ↔ `TimelineHeader`).

2. **60fps Liquid Glass performance (`data-canvas-busy`):**
   - Set `data-canvas-busy={playing || scrubbing || dragging ? "" : undefined}` on the `StudioScreen` root wrapper so `@perpix/ui` automatically switches `glass` chrome to `glass-flat` while video plays, scrubs, or canvas objects drag.

---

### 5.3 Canvas, Touch Scrubber, and Collapsible Timeline (`DesignCanvas`, `CollapsedTransport`, `TimelinePanel`)

1. **Timeline collapsed by default:**
   - Change the default of `timelineWanted()` in `DesignEditor` from `true` to `false` (using a fresh storage key or updated behavior so new/existing users land in the clean scrubber view by default, while remembering if they intentionally open the full timeline).
   - When `timelineOpen === false`, `DesignCanvas` receives `playhead={playhead}` when playing OR scrubbing? **Important detail:** check `DesignCanvas` line 324: `playhead={timelineOpen || playing ? playhead : null}`. Today, when `timelineOpen` is `false` and the video is paused, `DesignCanvas` passes `playhead={null}`, which displays **all objects at all times** instead of only objects visible at `clock.time`! For a multi-video or timed-caption editor, when a video exists on the canvas, passing `playhead={hasVideo || timelineOpen || playing ? playhead : null}` ensures scrubbing while paused accurately previews the video frame and captions at the playhead time!

2. **Upgraded `CollapsedTransport` (Native Video Scrubber):**
   - Layout (single compact glass bar above the bottom dock, ~48px):
     - `Play / Pause` pill button (`variant="tinted"`, `PlayIcon` / `PauseIcon` `weight="fill"`).
     - Interactive touch **`Slider`** (`min={0}`, `max={duration}`, `step={0.1}`, `value={playheadTime}`, `onValueChange` pauses playback if needed and seeks `playhead.seek(time)`).
     - Compact `TimeReadout` (`00:03 / 00:15` in `tabular-nums`).
     - Subtle `"تایم‌لاین"` toggle button (`FilmStripIcon` + `CaretUpIcon`) to expand the full `TimelinePanel` when needed.
   - Only render `CollapsedTransport` once there is content or duration to scrub; when the canvas is completely empty, hide the transport/timeline clutter so the `emptyAction` card shines cleanly.

3. **Canvas Refit Above Half-Height Sheets on Mobile (`detent="half"`):**
   - When a half-height preview sheet (`CaptionStylePanel`, `AnimationPanel`) is open on `< md` mobile viewports, `StudioScreen` reserves the sheet's height in `<main>` (e.g., matching `60dvh` bottom padding / `panelHeight`), causing `DesignCanvas` (`useCanvasFit`) to smoothly resize and center the video in the **upper ~40% of the screen** so bottom-anchored captions and safe-zone previews are never occluded by the sheet.
   - `CaptionEditPanel` remains a **full-height sheet** (`default` detent) on mobile so the phone keyboard, phrase chips, and `WordEditor` have comfortable room without squashing the layout.

---

### 5.4 Context-Aware Bottom Dock & "More" Sheet (`DesignDock`, `SelectionDock`, `MoreToolsPanel`)

Every state of the bottom dock holds **at most 4–5 clear actions** that fit within a `390px` phone width without awkward horizontal scrolling.

#### Resolving the Active Video/Caption Context
- In `DesignEditor`, compute the **active video** (`activeVideo`) even when `selectedId === null`:
  1. If `selected` is a `video`, use `selected`.
  2. If `selected` is a linked `caption`, use its parent video.
  3. Otherwise, find the video visible at `playhead.time`, or fall back to the first video in `document.objects`.
- Similarly, resolve `activeCaption` = the caption linked to `activeVideo` (if any).

#### Dock States
1. **Empty Canvas (no objects yet):**
   - `افزودن ویدیو` (`variant="tinted"`, `VideoCameraIcon`)
   - `بیشتر ⋯` (`DotsThreeIcon weight="bold"`) → opens "More" sheet with `افزودن متن`, `افزودن آیکون`, `پس‌زمینه`, `تایم‌لاین`.

2. **Video Present, No Caption Yet (nothing selected OR active video selected):**
   - `زیرنویس خودکار` (`variant="tinted"`, `ClosedCaptioningIcon`) — disabled/hidden only if `!activeVideo.hasAudio` (if silent, show muted/no-audio hint or `افزودن متن` prominently).
   - `ویدیو بعدی` (`PlusCircleIcon`) — appends next video after the last clip.
   - `صدا / بی‌صدا` (`SpeakerHighIcon` / `SpeakerSlashIcon`) — toggles `activeVideo.volume`.
   - `بیشتر ⋯` (`DotsThreeIcon weight="bold"`) — opens "More" sheet.
   - *(Note: If the video has `status === "missing"` or `"unsupported"`, keep the prominent `انتخاب دوباره فایل` / `دریافت دوباره` / warning action directly in the dock so recovery stays 1-tap.)*

3. **Video + Caption Present (nothing selected OR video/caption selected):**
   - `استایل` (`variant="tinted"`, `PaletteIcon`) — opens `CaptionStylePanel` for `activeCaption`.
   - `کلمه‌ها` (`PencilSimpleLineIcon`) — opens `CaptionEditPanel` for `activeCaption`.
   - `ویدیو بعدی` (`PlusCircleIcon`) — appends next video.
   - `بیشتر ⋯` (`DotsThreeIcon weight="bold"`) — opens "More" sheet.

4. **Non-Video / Non-Caption Object Selected (e.g., Text or Icon):**
   - *(Our call for mobile 5-button budget)* Keep the dock ≤ 5 actions on 390px mobile:
     - **Text selected:** `بازگشت` (`ArrowRightIcon className="ltr:rotate-180"`) · `ویرایش` (text editor) · `ظاهر` *(consolidates `TextStylePanel`, font size `-`/`+`, and `ColorSwatches` into one clean appearance sheet)* · `حذف` · `بیشتر ⋯`.
     - **Icon selected:** `بازگشت` · `رنگ` · `حذف` · `بیشتر ⋯`.

#### "بیشتر ⋯" (`MoreToolsPanel` via `ResponsivePanel`)
Opens as a clean bottom sheet (`Sheet` on mobile, `Dialog` on desktop) organized into two concise sections with native tappable rows/grid tiles:
- **Target resolution *(our call)*:** When a non-video/non-caption object (`text` or `icon`) is selected, clip/object actions (`برش در لحظه پخش`, `کپی`, `زمان‌بندی ±۰٫۱s`, `لایه بالاتر/پایین‌تر`, `انیمیشن`, `حذف`) target the **selected object** (hiding video-only rows like `صدا / بی‌صدا`, `طول کامل`, `جابه‌جایی`). Otherwise, actions target `activeVideo` / `subjectOf` (with caption linked).
- **ویرایش کلیپ و المان** *(shown when `activeVideo` or `selected` exists)*:
  - `برش در لحظه پخش` (Split at playhead)
  - `کپی` (Duplicate)
  - `بازگرداندن به طول کامل` (Restore full video, when trimmed)
  - `جابه‌جایی روی بوم` (Toggle canvas drag mode `movingId`, video)
  - `تغییر صدا / بی‌صدا` (video)
  - `زمان‌بندی دقیق (±۰٫۱ ثانیه)` (embeds/opens `TimingPanel` start/duration nudges)
  - `ترتیب لایه (بالاتر / پایین‌تر)` (`raise` / `lower` actions)
  - `باز کردن تایم‌لاین کامل` (Opens `TimelinePanel` for multi-track overview & drag/resize)
  - `حذف` (`destructive`)
- **افزودن و ظاهر بوم**:
  - `افزودن متن`
  - `افزودن آیکون`
  - `پس‌زمینه`
  - `انیمیشن` *(for `selected` or `activeVideo`/`activeCaption`)*

---

### 5.5 Guided Auto-Caption → Style Picker Flow (`AutoCaptionPanel`, `CaptionStylePanel`)

1. **`AutoCaptionPanel`:**
   - Keeps multi-clip pill selector when >1 uncaptioned audio video exists, language `RadioGroup` (`تشخیص خودکار`, `فارسی`, `انگلیسی`), privacy note for local videos, and stage progress description.
   - **Auto-handoff on completion:** When transcription succeeds and `captionForVideo` is added via `onAdd`, `AutoCaptionPanel` closes and invokes an `onCreated(caption)` callback in `DesignEditor` that **automatically opens `CaptionStylePanel` for that new caption** (`stylingCaptionId = caption.id`).
   - Show a gentle header subtitle in `CaptionStylePanel` when opened right after generation (e.g., `زیرنویس ساخته شد؛ استایل دلخواهت رو انتخاب کن`).

2. **`CaptionStylePanel` (`detent="half"` + Live Canvas Refit):**
   - Uses `ResponsivePanel` with `detent="half"` on mobile, while `StudioScreen` dynamically fits the video canvas into the upper ~40% above the sheet so bottom-anchored captions and safe-zone margins remain completely visible!
   - **Live preview on tap:** Tapping any style card immediately applies it to the caption (`onChange`), updating the real video canvas above the sheet in real time.
   - **Layout & `@perpix/ui` polish:**
     - Style presets rendered as a native horizontal `scroll-snap` carousel on mobile (compact cards with `Card interactive selected` and `CaptionPreview` thumbnail + preset name) and a clean responsive grid on `md:` dialogs, so the user sees the styles without pushing position/safe-zone controls far out of sight.
     - Keep `جای زیرنویس` (`بالا / وسط / پایین` `ButtonGroup`) and `دورِ دکمه‌های شبکه‌های اجتماعی` (`Switch`) directly accessible below the style strip.
     - **Footer actions:**
       - Secondary button (`variant="outline"`): `ویرایش کلمه‌ها` → closes Style panel and opens `CaptionEditPanel` immediately.
       - Primary button (`variant="tinted"`): `تأیید` (`done`).

---

### 5.6 Word Editing Improvements (`CaptionEditPanel`, `WordEditor`)

1. **Tap word → Seek silently + Explicit Play/Pause button:**
   - Remain a full-height sheet (`default` detent) on mobile so the phone keyboard, phrase list, and `WordEditor` have plenty of room.
   - When the user taps a `WordChip` (or uses `قبلی / بعدی`), pause if playing and seek the editor's playhead silently to the word's mapped design time (`word.startMs` adjusted for `caption.start` and `caption.offset`) so typing is never interrupted by unexpected audio.
   - Provide an explicit Play/Pause toggle button (`پخش / توقف`) inside `WordEditor` that plays continuously from the selected word's position until paused or the panel closes.
2. **Declutter `WordEditor`:**
   - Top row: `کلمه قبلی` | `Input` (auto-focused on edit or ready for quick typing) | `کلمه بعدی` | `حذف کلمه` (compact icon button with accessible label).
   - Hide the `شروع -/+` and `پایان -/+` millisecond steppers inside a collapsed `Accordion` item (`تنظیم دقیق زمان`) so ordinary users aren't confused by `00:01.3` steppers unless they want fine-grained timing control.

---

### 5.7 Simplified Export & Share (`ExportPanel`, `ExportResultPanel`)

1. **`ExportPanel` (`detent="half"`):**
   - Lead with a clear summary card/line showing the ready export target (e.g., `کیفیت کامل · حدود ۱۲ مگابایت`) and the primary CTA button **`آماده‌سازی ویدیو`** (`variant="tinted"`).
   - Move `کیفیت ویدیو` (`RadioGroup`) and `نرخ فریم (FPS)` (`ButtonGroup`) inside a collapsed `@perpix/ui` `Accordion` (`تنظیمات کیفیت و جزئیات`)—if the device capability check flags a problem with the default quality (e.g., insufficient storage or unsupported high quality), auto-select the best usable option and surface the warning outside the accordion so the user is never stuck.
   - Progress view (`making === true`): Clean progress bar, percentage readout, and cancel button.
2. **`ExportResultPanel`:**
   - Video preview (`max-h-[45dvh]`), with primary CTA **`اشتراک‌گذاری`** (`variant="tinted"` when `navigator.canShare` supports files, `ShareNetworkIcon`) + secondary **`ذخیره در گوشی/دستگاه`** (`variant="glass"`, `DownloadSimpleIcon`). On browsers without file-share support (e.g., desktop Chrome/Firefox), promote **`ذخیره در دستگاه`** to `variant="tinted"`.

---

## 6. What's Left to the Builder

1. **Title Rename Behavior:** Verify whether `designs.ts` / backend `PATCH /designs/:uuid` supports updating `title`. If supported, add a clean title edit popover/sheet when tapping the title in the top bar; if not, keep auto-generated filename titles (`videoTitleFromName`) and document it cleanly.
2. **Exact Time Mapping for Word Seek:** Implement the pure helper mapping `word.startMs` ↔ design timeline time (`caption.start + Math.max(0, word.startMs / 1000 - caption.offset)`) with unit tests so tapping a word in `CaptionEditPanel` lands on the exact video frame even for trimmed/split clips.
3. **Component Decomposition & Line Limits:** Keep every new or modified component focused (< ~100 logical lines), e.g., extracting `MoreToolsPanel`, `DockContext` helper, and `CollapsedTransport` scrubber cleanly.
4. **i18n (`fa.json`) & Tests:** Update `apps/app/src/shared/i18n/locales/fa.json` with concise, natural Persian copy, add unit tests for new pure helpers (dock resolution, word-to-design-time mapping), update affected Playwright specs (`studio-captions.spec.ts`, `studio-video.spec.ts`, `studio-designs.spec.ts`, `studio-clip-edits.spec.ts`), and verify responsive + RTL + light/dark visuals via `perpix-responsive-qa`.
