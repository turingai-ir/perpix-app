# RTL engine plan (video studio)

Status: items 1-11 implemented (item 12 belongs to the recorder work). As built, two things differ from the text below:
- `textDirection`: first strong letter, except a text starting in Latin with mostly RTL words ("iPhone رو خریدم") is RTL. A plain majority turned "دانلود Google Drive Beta رو" left-to-right.
- Item 1: `align` keeps `start|center|end`; the chosen side is a new optional `alignSide`. An older bundle strips it and still reads the text. New values inside `align` would have made it drop the whole text object, and its autosave would then lose it.
Ordered by user impact.
Paths: `S/` = `apps/app/src/features/studio/`, `R/` = `packages/caption-renderer/src/`.

Evidence used: code paths; `layoutPage`, `visualWordOrder`, `buildScene` run in node; headless Chrome `Range` rects as the UAX#9 reference; the 538 caption-renderer tests pass today.

## Rules to apply everywhere

1. An icon that shows lines pushed left puts the text on the left, in every language. Alignment is physical (left/center/right); direction is a separate thing that decides word order and punctuation.
2. One direction per block of text, computed by one function, used by canvas painter, DOM editor and export.
3. A row of the user's words is laid in the words' direction, never in the UI's.
4. Time (timeline, transport, zoom) is LTR.

Canva/CapCut: a web search found no vendor documentation on their RTL alignment, so rule 1 rests on the icons themselves and the owner's report, not on a competitor claim.

## Shared helper (do first)

`textDirection(text)`: majority of words by their first strong letter; tie → first strong; none → `ltr`. Put it in `R/caption-bidi.ts` (it replaces the first-letter logic of `captionDirection`) and export it; `S/objects/text/text-layout.ts:25 isRtl` calls it.

## Bugs

### 1. Text alignment buttons are reversed for non-RTL text (the owner's report)
- `S/objects/text/text-appearance-panel.tsx:32-35`: `start` → AlignRight icon, `end` → AlignLeft icon (labels راست‌چین / چپ‌چین, `fa.json` `textStyle.aligns`).
- `S/objects/text/text-painter.ts:42`: `right = (align === "end") !== rtl`.
- Repro: text `Hello` in a wide box, press راست‌چین → goes LEFT. Same for Persian-UI users typing `iPhone ...` sentences.
- Root cause: logical values behind physical icons and labels.
- Fix: schema (`text-model.ts:17`) becomes `left | center | right`, keeping `start | end` as legacy input. One `alignSide(align, direction)` resolves to `left|center|right`; used by painter, inline editor (`canvas-text-editor.tsx:56,106`) and the panel's pressed state. Buttons write physical values, ordered with `dir="ltr"` on the row: left, center, right.
- Saved designs: **no migration**. Legacy `start`/`end`/undefined resolve by direction exactly as today. Downgrade risk: an older cached bundle would reject `left`/`right` in zod; confirm how a parse failure is handled before shipping.
- Tests: painter with a recording context: {ltr, rtl} × {left, center, right, start, end, undefined} → `textAlign` and `x`; panel: pressed state for legacy values.

### 2. A Persian caption page that starts with an English word is laid out LTR
- `R/page-scene.ts:141` calls `captionDirection` (`R/caption-bidi.ts:10`, first strong letter) with **one page's** words.
- Repro: page `iPhone رو خریدم` → screen L→R `iPhone · خریدم · رو`; right (RTL) is `خریدم · رو · iPhone`. Also flips progress bar, emoji side, gap sides and wipe direction for that page only.
- Root cause: direction decided per page by first letter.
- Fix: `CaptionRenderer.setWords` computes `textDirection` once over the whole caption and passes it to `buildScene` (`R/renderer.ts:319`) as a parameter; `buildScene` falls back to the page's words when not given.
- Saved designs: rendering changes only for pages that are currently wrong, plus all-English pages inside a Persian caption (same word order; progress bar/emoji side follow the caption). Deliberate, no migration.
- Tests: `caption-bidi.test.ts` majority/tie; scene test: the page above has `rtl === true` and the expected `restX` order.

### 3. Numbers are ordered wrongly inside Persian
- `R/caption-bidi.ts:36` treats every number as `ltr`.
- Repro (renderer vs Chrome): `من ۳ ۴ تا` → `تا ۳ ۴ من` vs `تا ۴ ۳ من`; `قیمت ۱۰۰ ۲۰۰ شد` → `شد ۱۰۰ ۲۰۰ قیمت` vs `شد ۲۰۰ ۱۰۰ قیمت`; `سلام 15 Pro اومد` → `اومد 15 Pro سلام` vs `اومد Pro 15 سلام`.
- Root cause: ignores UAX#9 W2/W7/N1: a number joins LTR only when the previous strong letter is Latin.
- Fix: keep `lastStrong` (starting at `base`); a number without letters gets `lastStrong`. A node prototype matched Chrome on all eight cases tried.
- Saved designs: only currently wrong lines change. `این iPhone 15 Pro خوبه` and the existing `2.0` test stay the same.
- Tests: the three repros in `caption-bidi.test.ts`.
- Known limit: `lastStrong` restarts per wrapped row (UAX#9 resolves over the paragraph). Pass the preceding direction if it matters.

### 4. Word lists mirror English captions
- `S/objects/caption/caption-edit-panel.tsx:315` (`flex-wrap` of word chips) and `S/objects/caption/page-emoji-picker.tsx:25` inherit the UI's RTL.
- Repro: words `Hello world` → shown `world Hello`.
- Fix: `dir={textDirection(all words)}` on both rows. `<li>` time label stays in UI direction.
- Designs: none. Tests: component test asserting the `dir` attribute; browser check of the order.

### 5. Timeline zoom slider runs backwards
- `S/components/timeline-header.tsx:113`: `<Slider>` without `dir` inside `dir="ltr"` (line 81). `packages/ui/src/components/slider.tsx` then takes `rtl` from `DirectionProvider` (`app/app.tsx:33`).
- Repro (desktop, ≥ sm): drag the thumb toward the `+` button → zooms out.
- Fix: `dir="ltr"`, as `collapsed-transport.tsx` already does.
- Designs: none. Test: rendered slider has `dir="ltr"`; e2e: ArrowRight raises the value.

### 6. Wipe/shine/marker/underline follow the page, not the word
- `R/page-scene.ts:207` passes the page's `rtl` into `prepareDecoration`.
- Proven with preset 28: English word in a Persian page, wipe at 25% covers `x 180..240` of 240 (from the right).
- Fix: pass `wordRtl`. Numbers/neutral words: Persian digits already count as RTL; Latin digits wipe L→R (matches reading).
- Designs: only mixed-language pages change. Test: the case above expects `x = 0`, and the mirror case (Persian word in English page).

### 7. Persian sentence starting with English reads wrong in text objects; DOM editor and canvas disagree on multi-line
- `text-painter.ts:52` one first-letter direction for the whole object. `canvas-text-editor.tsx:73` and `text-edit-panel.tsx:55` use `dir="auto"`, which in a textarea means `unicode-bidi: plaintext` = direction **per paragraph** (confirmed in Chrome).
- Repro A: `iPhone جدید رسید` → LTR on canvas and editor. Repro B: `سلام\nhello.` → editor shows line 2 LTR on the left; canvas paints it RTL on the right with the period on the left.
- Fix: `dir={textDirection(draft)}` (explicit, no plaintext) on both editors; painter uses the same function.
- Designs: mixed texts whose majority differs from the first letter change (they are wrong today); single-language texts unchanged. Because fix 1 resolves legacy `start` by direction, such a text also changes side. Deliberate.
- Tests: helper table; editor `dir`; painter `direction`.

### 8. Caption template `left`/`right` are swapped for RTL (visible in admin, labels چپ/راست)
- `R/page-layout.ts:228`: `cursor = rtl ? free - shift : shift`.
- Proven: `align:"left"`, RTL → short row's centre at +150 (right side). Admin control: `apps/admin/src/features/studio/components/caption-template-editor.tsx:672`.
- Fix: `cursor = shift` for both directions.
- Designs/presets: the 46 shipped presets are all `center` (unaffected). Server presets or designs holding RTL + left/right would flip. Query server presets first; if any was authored to look right with the swap, swap its value in the same release. The studio has no caption align control, so user designs are very unlikely to be affected.
- Tests: add RTL left/right to `page-layout.test.ts:104`; run goldens (`packages/caption-renderer/golden`). Check whether any server renderer shares this logic.

### 9. Sentence punctuation after an English word lands on the wrong side
- `R/page-scene.ts:159`: a Latin word is drawn `ltr`, so `این خوبه iPhone.` puts the period right of iPhone; Chrome (RTL paragraph) puts it at the far left.
- Fix: in an RTL page, a LTR word ending in neutral punctuation and not followed by a LTR word is drawn (and measured) with `direction: "rtl"` if it is unsplit; for letter-split words move the trailing mark's piece to the left end.
- Designs: only those words. Test: scene test on `direction`, plus a browser pixel check.

### 10. Caption word field is RTL for English words
- `S/objects/caption/word-editor.tsx:168`: `<Input>` without `dir` → `Hello!` shows as `!Hello`.
- Fix: `dir="auto"`. Designs: none. Test: attribute.

### 11. Persian clip labels on the timeline
- `S/components/clip-paint.ts:66` draws into a canvas that inherits `ltr`: punctuation/digits reorder, and an overlong Persian label is clipped at its **beginning**.
- Fix: set `context.direction = textDirection(label)`; RTL: `textAlign = "right"`, `x = width - inset`. Timeline stays LTR.
- Designs: none. Test: recording-context test on direction and x.

### 12. Teleprompter uses one direction for the whole script
- `S/recorder/prompter-text.tsx:33`: `<p dir="auto">` is `isolate`, not `plaintext` (confirmed), so English paragraphs in a Persian script get RTL punctuation and right alignment, and the reverse.
- Fix: add `[unicode-bidi:plaintext]`. Designs: none. Test: class/computed style in browser.

## Checked, not bugs
- `slideLeft/Right/Up/Down` (`S/model/animation/pose.ts`): in and out both move the way the label says; preview, canvas and export share `poseAt`.
- Timeline, clip trim handles, fixed playhead: whole tree is `dir="ltr"`; pointer maths is physical. Transport slider is `ltr`.
- Canvas handles, snapping, guides, safe-zone overlay: physical `left/right`. Anchors are top/middle/bottom only.
- Icon grid: paint and hit-test both mirror.
- Other sliders sit in RTL UI and follow it. Undo/redo icons are flipped together with their mirrored row.
- Letter splitting is off for RTL words; ZWNJ and "لا" survive (lines split on U+0020 only, words drawn whole). Persian progress bar fills from the right.
- Preset `x` entrances stay physical (art direction).

## Suspicions needing a browser (not proven)
1. **SRT**: the file comes from `POST /api/v1/studio/words/subtitles` (`S/objects/caption/subtitle-files.ts`). Export `سلام iPhone.`, open in VLC and in a phone player: if the period is on the right, prefix each RTL text line with U+200F (server preferred).
2. **Inline editor wrapping**: textarea has `border-2`, so its content is 4 px narrower than the canvas line width. Type a line that just fits and compare wraps.
3. **Emoji + punctuation in RTL**: caption `عالی! 🔥` and text `(سلام) 😍`; compare canvas, editor and exported frame.
4. **Export parity** after fixes: the export worker has no document direction; every painter must set `direction` explicitly. Export `سلام\nhello.` with right alignment and compare a frame with the canvas, in Chrome and on the phone (WebKit/WebView).
5. **Icon search field** `S/objects/icon/icon-add-panel.tsx:82` is `dir="ltr"` with a Persian label: check label and icon placement.
6. **Recorded video mirroring** is a separate task and was not examined here.

## Order of work
1. Helper → 1, 7 (one change set, studio text).
2. 2, 3, 6, 9, 8 (caption-renderer, then goldens).
3. 4, 5, 10, 11, 12 (small UI fixes).
4. Browser pass of the repros and suspicions 1-5 on desktop and the phone.
