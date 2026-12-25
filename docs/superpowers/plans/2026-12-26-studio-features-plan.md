# Studio: edit video by its text + "my brand" shop cards

Date: 2026-12-26. Scope: `apps/app/src/features/studio` (web + Android, one UI). No new backend endpoint, no new dependency, no per-use API cost beyond the captions the user already makes.

Paths below are relative to `apps/app/src/features/studio` unless they start with `packages/` or `apps/`.

## 0. Chosen pair, and why

1. **متن ویدیو (edit by text).** Delete a word or sentence and the video is cut. Fillers, repeats and retakes are suggested.
2. **برند من (brand kit + shop cards).** Logo, page handle, colours, font once; price and discount cards; one tap.

### What already exists (verified in code)

| Need | Exists | Missing |
|---|---|---|
| Cutting stretches of a file | `model/skips.ts`, `VideoObject.skips`, `applySkips` (ripple + one undo step), captions follow (`followVideos`), export audio via `straightClips`, playback | Source of a skip: only pauses. `withSkips` **replaces** the list |
| Word timings, editing, undo | `CaptionObject.words`, `caption-edit-panel.tsx`, `use-design-document` history | Cutting from words |
| Speech detection | `workers/speech.worker.ts` (VAD + loudness per frame, loudness thrown away) | A fine loudness envelope |
| Dictionary | Server dictionary with variants (`dictionary/`) | Nothing: do **not** build another |
| Caption looks saved per user | `POST /api/v1/studio/caption-presets/mine` (`presets.ts`, plan limit `mine_limit`) | Nothing: do not build another |
| Fonts | Device font library (`storage/font-library.ts`), exported via `request.fonts` | — |
| Safe zone | `REELS_SAFE` (top .14, bottom .35, left .06, right .16), `safe-zone-overlay.tsx` | — |
| Text with a box | `TextObject.highlight` | Struck-through old price, percent |
| Image / logo objects | **None.** Kinds are caption, icon, text, video | A new `image` kind |

### Alternatives rejected
- **Loudness to -14 LUFS:** useful but one switch, not a feature with depth. Good follow-up.
- **Retake one sentence:** every retake needs new captions (quota cost), and it depends on feature 1 first.
- **Cover maker / safe zone:** overlay exists; a cover is one frame plus text, which the editor nearly does.
- **Brand kit as only style presets:** already exists (`mine` presets). The new value is the logo, handle and cards.

### Honest limit of feature 2
The kit is kept **on the device** (like fonts and videos) and is wiped on sign-out (`purgeAll`, a privacy rule that stays). Without a backend endpoint it cannot sync, so "workflow lock-in" for agencies is weak in v1. Everything *applied* to a design is baked into the design and syncs with it. Server sync of the kit is a later backend task.

## 1. Research notes

Verified from vendor pages:
- Descript offers Delete, Delete with gap, **Ignore** (struck through, audio removed, restorable) and Remove from transcript; lists every filler with timestamps for review; has "Avoid harsh cuts" that skips fillers it cannot cut cleanly. Filler detection is English only on that page (another of their pages lists five languages; Persian is in neither).
- Submagic advertises removing bad takes, fillers and silences with pace modes and auto zoom (marketing page, not behaviour detail).

Reported by users (forum, not representative): abrupt cuts and left-over fragments after filler removal.

Secondary sources only: Chinese talking-head tools keep 0.2–0.5 s of pause and warn that over-cutting swallows syllables; a 110–125 % punch-in hides jump cuts, some viewers dislike it. Reels margins 14/35/6 % are quoted widely but no official Meta page confirming them was found. Profile grid crops covers to 3:4 (1080×1440). The "420×654" cover size in the strategy document was **not** confirmed.

Not found: research on Persian filler frequencies. **The filler lists below are our own judgement** and need checking against real transcripts.

Unknown, check first: whether our speech-to-text keeps «اِ / اِم» in words. Whisper-type models often drop them. The design works either way (see "sound without words").

---

## 2. Feature 1: متن ویدیو

### 2.1 User problem
A Persian talking-head take has «اِ…», restarted sentences and two or three tries of one line. Cutting them on a timeline on a phone means finding each spot by ear.

### 2.2 Flow (360 px)

**Entry.** Video dock: button **«متن ویدیو»** (next to «مکث‌ها»), shown when the video has sound.

**Screen A, no captions yet.** Sheet:
- Title «متن ویدیو»
- «برای اینکه بشه ویدیو رو از روی متنش برید، اول باید حرف‌هاش نوشته بشه.»
- Button «نوشتن متن» opens the existing `AutoCaptionPanel` (same quota rules, same limit view). Note: «از سهمیهٔ زیرنویس کم می‌شه.» After it returns, screen B opens.

**Screen B, the text.** `ResponsivePanel`, `detent="tall"`.
- Header line: «۱:۴۲ ← ۱:۱۸» (before → now), and a «برگشت» (undo) button.
- Suggestion strip (only if any): «۶ تا «اِ»  ·  ۲ تا تکرار  ·  ۱ برداشت دوباره» and a button «ببین».
- Body: sentences as paragraphs. Each starts with its time (tap = select the whole sentence). Words are wrapping chips, min height 44 px, RTL, text in `<bdi>`.
  - cut word: struck through and faded, stays in place
  - suggestion: dotted underline
  - sound without words: a chip «صدا»
  - a gap ≥ 0.6 s: a small «⋯»
- Several videos: one section per video in timeline order, «ویدیو ۱»، «ویدیو ۲». Each shows only words inside its own clip range.
- Footer:
  - nothing selected: «روی کلمه‌ای که نمی‌خوای بزن.»
  - selection: «حذف» (primary) · «از اینجا پخش کن» · «بی‌خیال»
  - selection all cut: «برگردون» replaces «حذف»

**Selecting.** Tap = select and seek there silently (`seekWord`). Tap a second word = extend to a range. Tap inside the range = start over from that word. No long-press or drag (they fight scrolling).

**Screen C, suggestions.** Same sheet, second view. Groups with a checkbox per item and per group:
- «صداهای اضافه» (certain): checked
- «تکرارها», «برداشت‌های دوباره», «شاید اضافه باشه», «صدای بدون متن»: unchecked
- each row: the sentence with the part highlighted, a ▶ that plays from 1 s before to 1 s after
- rows with no clean cut point: «ممکنه بریده شنیده بشه», unchecked
- Footer: «حذف ۶ مورد» / «برگشت»
- Nothing found: «چیز اضافه‌ای پیدا نکردم.»

**After a delete.** The list stays. Toast «حذف شد» with «برگردون». One action = one undo step, also for bulk.

**Extra switch** at the end of screen B: «زوم نرم روی برش‌ها» — «پرش تصویر کمتر دیده می‌شه.» Off by default.

### 2.3 Data model

`objects/video/video-model.ts`:

```ts
cuts: skipsSchema.optional(),    // cut by the user from the text, file seconds
pauses: skipsSchema.optional(),  // left out by the pause trimmer
punch: z.boolean().optional(),
// skips stays: always union(pauses, cuts), the only thing consumers read
```

- Legacy: `skips` present and `cuts` absent means `skips` are pauses. No data rewrite needed.
- New `model/word-cuts.ts`: `unionSpans`, `subtractSpan`, `composeSkips(video, {pauses?, cuts?})` (calls `withSkips`), `isWordCut(word, spans)` (the word's **midpoint** is inside).
- Cut state is derived from time, so it survives text corrections, word merges and highlight runs.
- Captions need no new field: `followVideos` already copies `skips`.

**Schema version.** `baseObjectSchema` strips unknown keys and `parseObject` drops unknown kinds, so an older app would silently delete the new data on save. Set `DOCUMENT_SCHEMA_VERSION = 3`, add `MIGRATIONS[2]` (identity), and add `versionOf(document)`: returns 3 only if the document has `cuts`, `punch`, an `image` or a `card`; otherwise 2. Use it in `use-design-autosave.ts` and `use-create-video-design.ts`, so designs not using the features still open in older Android builds. Check the server accepts `schema_version: 3` before release (generated type is a plain number).

### 2.4 Algorithms

**Loudness envelope.** `speech.worker.ts` also returns RMS in dB per 10 ms (480 samples at 48 kHz): `Float32Array`, 60 000 values / 240 KB for 10 min. Cache with the spans in `find-speech.ts`. If the VAD cannot run (`canDenoise()` false) or sound cannot be read, cuts fall back to word times with the padding below.

**Cut edges** for a run of cut words `i..j` (times in s; `prev` = last kept word before, `next` = first kept after, within the clip):
1. `from0 = prev ? prev.end + min(0.08, (w_i.start - prev.end)/2) : clip offset`
2. `to0 = next ? next.start - min(0.06, (next.start - w_j.end)/2) : clip media end`
3. If words overlap or touch (gap ≤ 0), use the word boundary itself.
4. Move each edge to the quietest 10 ms frame within ±60 ms, but never more than 30 ms into a kept word, and never past the middle of a cut word.
5. Round to 1 ms. Union with existing cuts. A kept sliver < 0.12 s between two cuts is swallowed (same `WORTH` as pauses).
6. "Unclean" flag: an edge whose frame is louder than (median spoken loudness − 14 dB) with a gap < 30 ms.

**Restore.** `subtractSpan(cuts, [spanStart, spanEnd])`, where the span reaches from the previous kept word's end to the next kept word's start. Restoring one word out of a cut run recomputes edges for the remaining runs.

**Clicks at cuts.** Add an 8 ms linear fade-out and fade-in (384 samples) at every internal edge. `straightClips` marks pieces `fadeIn`/`fadeOut`; apply in `ClipReader.addInto` (used by export and `audio.worker.ts`) and with gain ramps in `audio-playback.ts` `scheduleFallback`. No zero-crossing search: the fade covers it. This improves pause cuts too.

**Cut words must leave the screen.** Today `caption-painter.ts` lays out all words, so a deleted word would still show on its neighbours' page. Add `audibleWords(words, skips)`, memoised by both arrays (the painter's `WeakMap` is keyed by the words array, so identity must be stable). Keep a filtered-index → real-index map for `canvas-overlay.tsx` / `canvas-caption-word-editor.tsx` (`page.startIndex`). Make `wordsAsPlayed` use the same midpoint rule so SRT matches the screen.

**Duration erosion (fix before anything).** `withSkips` floors the duration to 0.1 s and then derives the next end from that duration, so repeated edits can shave up to 0.1 s each at the tail. Keep milliseconds (`floor(played*1000)/1000`) in `withSkips`, and check `fitClip` / `retimeWithOffset` do not re-round. Test: cut and restore 50 times, duration unchanged.

**Suggestions** (`model/speech-suggestions.ts`, pure). Normalise: `normalizeSearch`, strip diacritics, punctuation, ZWNJ; collapse 3+ repeated letters.
- *Sound fillers* (checked): `^(ا{2,}|آ{2,}|اِ+|ا+م+|آ+م+|او+م+|م{2,}|اه+م*)$`, tested **before** stripping the kasra. Excluded: «ام»، «ا» alone without kasra (ambiguous).
- *Maybe words* (unchecked): یعنی، چیز، خب، مثلاً، دیگه، حالا، ببین، راستش، «در واقع»، «به اصطلاح». Listed only when a pause ≥ 0.25 s sits on at least one side **and** (for خب/ببین) it starts a sentence or (others) pauses sit on both sides.
- *Repeats:* identical adjacent n-grams, n = 4 down to 1, gap ≤ 1.2 s: cut the earlier one. Never for خیلی، کم، یواش، آروم، تند، دونه، هی، کلی، تک and numbers (real doubling). A single word that is a prefix (≥ 2 letters) of the next («می‌خوا می‌خوام») goes to "maybe".
- *Retakes:* split into utterances at sentence punctuation or gaps ≥ 0.6 s. Compare each with the next two: both ≥ 3 words and (first 3 words equal, or common-subsequence / shorter length ≥ 0.7). Mark the **earlier** one; the last try is kept.
- *Sound without words:* VAD speech ≥ 0.35 s with no word within 0.1 s. Offered unchecked (may be laughter or music). Only after `findSpeech` finishes.

**Soft zoom.** In `model/animation/shown-pose.ts`: for a video with `punch`, stretches are numbered by skips before the current media moment; odd ones get scale × 1.08. Captions follow the video's own `poseAt`, so they do not zoom. Only offered when the video covers the whole paper (the paper clip hides overflow). Check that the Pixi preview (`renderer/pixi-surface-renderer.ts`) reads the same pose; if not, apply it there too.

### 2.5 Interaction with pause removal
- `PausesPanel` applies `composeSkips(video, {pauses})` and keeps word cuts; "off" removes only pauses.
- `planPauses`: `applied` compares `video.pauses ?? (video.cuts ? [] : video.skips)`; `before` keeps the cuts.
- Words already inside a pause skip show as struck only if their midpoint is inside (should not happen); restoring such a word subtracts from `pauses` too.

### 2.6 Edge cases
| Case | Behaviour |
|---|---|
| No captions | Screen A |
| Video has no sound | Button hidden |
| File missing on this device | Text editing works from word times; envelope skipped; playback asks to relink as today |
| Cut at clip start/end | `from0 = offset` / `to0 = media end`; `playedUntil` already handles an offset inside a skip |
| Result < 1 s (`MIN_DURATION`) | Refuse: «این‌جوری تقریباً چیزی از ویدیو نمی‌مونه.» |
| Split / duplicated clip | Both copies keep the lists; each section edits its own clip |
| Trimmed clip | Only words inside the clip range are listed |
| `restoreVideo` | Clears `skips`, `cuts`, `pauses`, `punch` |
| Caption word deleted in the caption editor | Text only, no video cut (unchanged behaviour) |
| Word time nudged after a cut | The cut stays; restore matches by overlap |
| Caption editor after cuts | Cut words shown struck, not editable until restored |
| Caption remade | Cuts are on the video, so they remain |
| Text/icon/logo over the video | `applySkips` already moves them with the words |
| Caption page across a cut | A gap > 700 ms in file time starts a new page; fine at a jump cut |
| Undo after closing | Normal editor undo |
| Plan limits | Cutting is free; only making captions counts |
| Sign-out | Cuts live in the design; envelope is memory only |

### 2.7 Files
New: `model/word-cuts.ts`, `model/speech-suggestions.ts`, `objects/video/text-edit/{text-edit-action,text-edit-panel,sentence-list,suggestions-view,use-text-edit}.ts(x)`.
Change: `video-model.ts`, `document.ts`, `pauses.ts`, `use-pauses.ts`, `pauses-panel.tsx`, `skips.ts`, `speech.worker.ts`, `speech-api.ts`, `find-speech.ts`, `export-audio.ts`, `audio-feed.ts`, `audio.worker.ts`, `audio-playback.ts`, `caption-painter.ts`, `caption-words.ts`, `shown-pose.ts`, `design-dock.tsx`, `caption-edit-panel.tsx`, `apps/app/src/shared/i18n/locales/fa.json` (+ other locales), keys under `features.studio.textEdit.*`.
Reuse: `applySkips`, `withSkips`, `clipMediaEnd`, `clipTimeOf`, `captionsOfVideo`, `phraseRanges`, `wordDesignTime`, `normalizeSearch`, `findSpeech`, `AutoCaptionPanel`, `ResponsivePanel`, `useBackDismiss`.

---

## 3. Feature 2: برند من

### 3.1 User problem
A shop or clinic adds the same logo, page name, colours and price label to every Reel, by hand, and often under Instagram's buttons.

### 3.2 Flow (360 px)

**Entry.** Add-elements dock: **«برند من»** and **«کارت قیمت»**.

**First time** (one scrolling sheet, every field optional except one of logo/handle):
- «یه بار بچین، همیشه یه‌جا داشته باش.»
- «لوگو» — «انتخاب عکس» (PNG/JPG/WebP ≤ 8 MB)
- «آیدی پیج» — placeholder «@yourshop»
- «رنگ‌ها» — «اصلی»، «تأکیدی» (prefilled from the logo), existing `color-swatches` / `color-input`
- «فونت» — existing caption font picker
- «ذخیره»
- Note: «فقط روی همین گوشی/مرورگر می‌مونه. اگه از حساب خارج بشی پاک می‌شه.»

**Saved.** Small preview on a 9:16 frame, three switches: «لوگو»، «آیدی»، «رنگ و فونت زیرنویس». Button «بذار روی ویدیو» (one undo step). «ویرایش برند».
- Pressing again replaces the earlier brand objects instead of doubling: «برند به‌روز شد.»

**Price card.**
- Chips: «قیمت» / «تخفیف»
- «اسم محصول» (optional), «قیمت» (تومان), for discount «قیمت قبلی»
- Live preview; percent shown: «۲۰٪ تخفیف»
- «از اینجا تا چند ثانیه؟» default ۴
- «اضافه کن»
- Errors: «قیمت قبلی باید بیشتر از قیمت جدید باشه.»

Tap a card or logo on the canvas: move, resize, «ویدیت», timing, animation, delete (existing dock).

### 3.3 Data model

`storage/keys.ts`: `GlobalName` gains `"brand"`. New `storage/brand-kit.ts` (`loadBrand`, `saveBrand`, `removeBrand`), zod-validated, never throws on read (same pattern as `font-library.ts`):

```ts
{ version: 1, handle?: string,
  logo?: { src: string /* data URL */, width: number, height: number },
  colors: { primary: string, onPrimary: string, accent: string },
  fontFamily?: string }
```

New object kinds:

```ts
image: base + { src: string /* data:image/(png|webp) */, role?: "logo" }
card:  base + { variant: "price"|"discount"|"handle", title?: string,
                price?: number, oldPrice?: number, text?: string,
                fill: string, ink: string, accent: string,
                fontFamily?: string, role?: "handle" }
```

The logo is embedded in the document, so the design opens with it on any device and the export worker needs no new transfer. Limit: longest side 512 px, data URL ≤ 90 000 characters. History uses patches, so it is not copied per step, but **each autosave sends it**. Check the server's body limit; if it is a problem, lower to 384 px / 45 000.

A `card` is one object, not three texts, so it moves as one and the struck price and percent stay right.

### 3.4 Algorithms
- **Logo:** `createImageBitmap(file, {imageOrientation: "from-image"})` → scale to 512 → WebP (check the result type; Safari may return PNG) at 0.9 → while too long, scale × 0.8, stop at 128 and refuse. SVG not accepted.
- **Colours from logo:** draw at 32×32, skip alpha < 128 and near white/black, bucket to 4 bits per channel; primary = biggest bucket weighted by saturation, accent = biggest bucket with hue ≥ 30° away. `onPrimary` = black or white, whichever has the higher contrast (≥ 4.5:1). No result: defaults.
- **Price input:** Persian, Arabic and Latin digits and separators (reuse the digit reading in `parseSide`). Shown with `toLocaleString("fa-IR")` + «تومان».
- **Percent:** `floor((old − new) / old × 100)`, shown only if ≥ 1.
- **Placement** (portrait, from `REELS_SAFE`): logo 18 % of width, top-left inside x ≥ 6 %, y ≥ 14 %; handle card centred at the bottom edge of the safe area (y = 65 % minus half height); price card centred at y ≈ 24 %. Captions' anchor is left as the user set it; if the handle overlaps the caption band (`captionPageBand`), move the handle to the top beside the logo. Other sizes: 4 % margins.
- **Timing:** logo and handle span the design (start 0, full duration); `applySkips` already shrinks spanning objects. Card: from the playhead, 4 s, `animation.in = {preset: "zoom", duration: 0.3}`, `out = fade 0.2`.
- **Caption colours:** `withBrand(template, brand)` in `caption-style.ts`: `states.active.color` and `roles.key.color` = accent, font = brand font; keep everything else (like `withPreset`). "Save this look" stays the existing "my styles".
- **Drawing images:** painters are synchronous. New `objects/image/image-registry.ts` (`registerImages(document)`: decode base64 → `Blob` → `ImageBitmap`, no `fetch(data:)` because of CSP), awaited by the editor, `export-video.ts`, `render-frame.ts` and `design-thumbnail.ts`, like `registerFonts`. Missing: dashed placeholder.
- **Card text:** canvas `direction = "rtl"`, measure and shrink to fit; old price has a 2 px-per-1080 line through it.
- **Fonts:** `use-video-export.ts` collects fonts from captions (`studioFontsOf`, `userFontsOf`); extend to cards (and confirm text objects).

### 3.5 Edge cases
No logo / no handle (skip that switch) · very wide logo (keep ratio) · transparent white logo on white (preview on the video) · storage full or private mode (kit lasts for the visit, say so) · corrupt kit (treated as empty) · removed kit (designs unchanged) · signed out (kit gone; designs keep their copies) · user font not on another device (fallback font, existing behaviour) · design with no video (cards still work) · landscape/square placement · non-integer or zero price · very long title (2 lines, then ellipsis) · undo of "apply" restores previous captions in one step · `design-command.ts` cannot add the new kinds (leave so) · timeline `describe`: «لوگو»، «کارت قیمت».

### 3.6 Files
New: `objects/image/{image-model,image-painter,image-object,image-registry}.ts(x)`, `objects/card/{card-model,card-layout,card-painter,card-object,card-properties,card-form}.ts(x)`, `components/brand/{brand-panel,brand-form,use-brand}.ts(x)`, `storage/brand-kit.ts`, `model/brand-apply.ts`, `model/logo-image.ts`, `model/price.ts`.
Change: `design-object.ts`, `registry.ts`, `painters.ts`, `keys.ts`, `storage/README.md`, `caption-style.ts`, `document.ts` (`versionOf`), add dock, `export-video.ts`, `render-frame.ts`, `design-thumbnail.ts`, `use-video-export.ts`, locales (`features.studio.brand.*`, `.card.*`).
Reuse: `replaceObject`/`addObject`, `font-library`, font picker, `color-swatches`, `color-input`, `REELS_SAFE`, `captionPageBand`, `parseSide`, `ResponsivePanel`.

---

## 4. Tests

Unit (`vp test`, next to the module):
- `word-cuts`: union, subtract, edges with and without envelope, start/end of clip, offset inside a cut, 50× cut/restore stable, pauses + cuts compose and separate.
- `speech-suggestions`: table of Persian cases, including negatives («خیلی خیلی», «ام» as a suffix, «یعنی» mid-phrase).
- `audibleWords` index mapping; `wordsAsPlayed` agreement.
- Fades: a pure buffer test (first and last 384 samples ramp).
- `versionOf`; old document parses unchanged.
- price parsing/percent; card layout; logo size loop (stubbed encoder); `applyBrand` idempotent.

Browser (`_tests/studio-text-edit.spec.ts`, `studio-brand.spec.ts`; transcript mocked, fixture `speech-pauses.mp4` with hand-written word times):
- delete a sentence → duration drops, word struck, not drawn on canvas; undo; reload keeps it; restore.
- pauses on, cut a word, pauses off → the word cut remains.
- **Exported file** (pattern of `studio-pauses.spec.ts`): duration within 0.2 s of the design, audio energy of the deleted sentence absent, no sample jump above threshold at the cut.
- brand: create, apply, apply again (no doubles), export a frame and check pixels of logo and card at expected places; sign-out leaves no `meta/brand`.
- 360×740 viewport, keyboard operation, accessible names (cut words announced «حذف شده»).

Device (Android): one real Persian recording, one caption run (record what the transcript keeps of «اِ»; save it as a fixture), listen to cuts, export.

## 5. Performance on weak phones
- Sentence list: `content-visibility: auto` per paragraph, memoised chips (as `WordChip`), no blur inside the list (`glass-flat`, budget test).
- Suggestions are one linear pass; compute on open and on word changes only.
- Envelope from the same single listening as pauses; screen is usable before it arrives.
- Many cuts: preview seeks more often. Test 60 cuts on the device; adjacent cuts < 0.12 s apart are merged.
- Images decoded once, `ImageBitmap` closed when the document closes. Card painter caches like text.

## 6. Steps (each leaves the app working)
1. `withSkips` millisecond duration + 50× test.
2. `word-cuts.ts`, `cuts`/`pauses` fields, `composeSkips`, pause panel updated, `versionOf`. No UI change.
3. `audibleWords` in painter, overlay index map, SRT rule.
4. Audio fades (export, playback, fallback).
5. Text panel: list, select, delete, restore, undo, several videos.
6. Envelope and quiet-point edges.
7. Suggestions and review view.
8. Soft zoom.
9. `image` kind + registry (editor, export, thumbnail).
10. `card` kind + price form.
11. Brand storage, form, apply, caption colours.
12. Device pass, exported-file checks, `graphify update .`.

Note: the working tree has uncommitted sidebar/phone-menu work (and `fa.json` edits) from other tasks; commit studio work with explicit paths only.

## 7. Risks
1. Speech-to-text may drop fillers or give rough word times: the headline "remove اِ" then relies on "sound without words". Verify at step 5 on a real recording.
2. Server may refuse `schema_version: 3` or large documents (not checked: backend is not in this repo).
3. Filler rules are unvalidated for Persian; false positives are contained by review-before-delete and undo.
4. Kit lost on sign-out or new device.
5. Pixi preview vs export parity for zoom and the new kinds (check each renderer path).

## 8. Sources
- https://help.descript.com/script-editing/filler-words.md
- https://help.descript.com/script-editing/delete-vs-ignore.md
- https://feedback.descript.com/feature-requests/p/smoother-transitions-when-removing-filler-words-from-script
- https://feedback.descript.com/features/p/filler-words-dont-ignoreremove-unless-they-can-be-cleanly-removed
- https://www.submagic.co/business/agencies
- https://www.capcut.com/resource/tools-to-edit-a-video-by-editing-its-transcript-what-actually-cuts-the-clip
- https://www.bilibili.com/opus/1209228439985324036 (tool round-up, partly promotional)
- https://larryjordan.com/articles/better-one-camera-editing-techniques/
- https://aclanthology.org/2025.icnlsp-1.36.pdf , https://arxiv.org/html/2408.16589v1
- https://www.hopperhq.com/blog/instagram-reel-size/
- https://care.submagic.co/en/article/how-to-use-brand-kit-in-submagic-16031pe/
