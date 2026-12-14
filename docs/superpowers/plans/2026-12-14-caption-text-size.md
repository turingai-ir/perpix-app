# Caption Text Size Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user change a caption's font size, and start new captions on portrait video smaller.

**Architecture:** A caption object gets an optional `textScale` (absent = 1). `shownCaption`, the one place both the Konva painter and the Pixi renderer ask for what to draw, multiplies the template's font size by it, so preview and export match. A slider above the style panel tabs writes the field.

**Tech Stack:** React, zod, `@perpix/ui` Slider, `vite-plus/test`.

**Spec:** `docs/superpowers/specs/2026-12-14-caption-line-editor-design.md` (§1 only; the line editor is a later plan).

## Global Constraints

- Slider «اندازه»: 50%–150%, step 5%; stored as `textScale` (0.5–1.5), absent = 100%.
- New captions on portrait video get 0.75; landscape and square get 1. Existing captions are not changed.
- Only the font size is multiplied, not stroke or shadow. Canvas corner drag is unchanged.
- The value survives a preset change.
- No new dependencies. All user text goes through i18n. No `any`.
- Paths below are inside `apps/app/src/features/studio/objects/caption/` unless they start with `apps/`.

## Review Focus

- The same caption drawn frame after frame must return the same template object (otherwise it is laid out every frame).
- Dragging the slider: each new value gives a new layout, and going back to 100% gives the saved template itself.
- A saved project: `textScale` survives `captionObjectSchema.parse`; a project without it stays unchanged.
- An out-of-range saved value is rejected the same way other bad fields are (schema bounds).
- Smart highlight or emojis on together with a size: both apply.

---

### Task 1: The field and its effect on drawing

**Files:** Modify `caption-model.ts`, `highlight/overlay.ts`; test `caption-model.test.ts`, `highlight/overlay.test.ts`.

**Interfaces:** Produces `CaptionObject.textScale?: number`; `shownCaption({words, template, highlight?, textScale?})`.

- [ ] **Step 1:** Tests: `captionForVideo` gives `textScale: 0.75` for a 1080×1920 canvas and none for 1920×1080 and 1080×1080; schema keeps `textScale: 1.25`, leaves it absent when absent, rejects `3`; `shownCaption` multiplies `base.font.size` only, returns the same object twice, a new one for a new scale, the saved template at 1, and keeps the highlight.
- [ ] **Step 2:** `pnpm exec vp test run caption-model overlay` — expect the new tests to fail.
- [ ] **Step 3:** Add `textScale: z.number().min(0.5).max(1.5).optional()`; set it in `captionForVideo` when `canvas.height > canvas.width`; scale in `shownCaption` and add `textScale` to the kept-answer check.
- [ ] **Step 4:** Run again — expect pass.

### Task 2: The slider

**Files:** Create `style-panel/text-size-row.tsx`, `style-panel/text-size-row.test.tsx`; modify `caption-style-panel.tsx`, `apps/app/src/shared/i18n/locales/fa.json` (`features.studio.caption.styleControls.textSize` = «اندازه»).

**Interfaces:** Consumes `textScale`. Produces `TextSizeRow({ object, onChange }: { object: CaptionObject; onChange: (patch: Partial<CaptionObject>) => void })`.

- [ ] **Step 1:** Static-markup test: the row has a slider named «textSize» key with min 50, max 150, value 75 and shows «۷۵٪»; without `textScale` it shows «۱۰۰٪».
- [ ] **Step 2:** Run — expect fail (module missing).
- [ ] **Step 3:** Implement the row (patch `{ textScale: percent / 100 }`) and place it above `StyleTabs`.
- [ ] **Step 4:** Run the caption tests, `pnpm typecheck`, `vp lint` on the changed files.
- [ ] **Step 5:** Look at it at 390px wide in the running app if it can be started; otherwise say it was not seen.

No commit steps: the user commits on request.
