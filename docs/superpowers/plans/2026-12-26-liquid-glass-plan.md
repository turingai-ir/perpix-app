# Liquid Glass plan (2026-12-26)

Goal: move the whole app closer to Apple's Liquid Glass, in look **and** rules, without making phones slower.
Method: fix tokens and `packages/ui` first, so most screens improve by themselves. No rewrite.

**[V]** = verified in code or in the cited source. **[I]** = inferred or proposed; check in the browser and on the device.
**(coordinate)** = others are editing that area now (`features/app-layout`, `features/studio/recorder`, studio text/caption; also uncommitted one-line edits in `sheet.tsx`/`dialog.tsx`).

## 1. Why it drifted [V]

1. Every overlay (sheet, dialog, alert-dialog, popover, dropdown) overrides the fill to `color-mix(card 86%)` and `--glass-surface-strong: var(--card)` (`sheet.tsx`, `dialog.tsx:~48`, `alert-dialog.tsx:47`, `popover.tsx:32`, `dropdown-menu.tsx:187`). In light theme that is a white slab.
2. Content and chrome share one look: `glass-flat` has the same white edge and shine as `glass`, so the layers do not read.
3. `tinted` means both "primary action" and "selected" (about 45 call sites), so one screen shows several violet buttons.
4. Docs do not match tokens: the kit skill §1.3 says fill 50% / flat 90% / saturate 125% / edge 40%,14% / scrim 22%. Code is 60,66% / 88,72% / 135,130% / 45%,10% / 24,55%. `DESIGN_LANGUAGE.md` §4 says card 16px, overlay 22px; code gives 16 / 24px. §9 and §11 still point to `shared/ui` shadcn components that moved to `@perpix/ui`.

## 2. Rules (short and checkable)

| # | Rule | Check |
|---|---|---|
| R1 | Glass (blur) only on the floating control/navigation layer: header, tab bar, toolbar, menu, popover, dialog, sheet, toast. | test T1 |
| R2 | Content (cards, rows, tiles, fields, tables, skeletons) uses a standard material: no blur, no specular edge. | T1 |
| R3 | No glass on glass. Inside a glass container a child is a plain fill. | T2 |
| R4 | Regular everywhere. Clear only over photo/video, with bold light content and a dim layer (at least 35%, we use night 55%). Never mix the two in one group. | review |
| R5 | Tint = the primary action only. At most **one** `brand`/`tinted` per screen or sheet (Apple allows one or two; we pick one). | T4 |
| R6 | Selected/on is not tint: `aria-pressed` + soft primary fill. | T3 |
| R7 | Destructive is never the default/primary action. Red fill only inside a confirmation. | review |
| R8 | Symbols and labels on glass are monochrome (`foreground`); colour only for primary or status. | review |
| R9 | Capsule for buttons, segmented controls, search and bars; circle for icon buttons; fields and dense grid tiles use `rounded-control`. | T5 |
| R10 | Concentric: child radius = parent radius − padding. | T5 |
| R11 | A partial-height sheet is inset and glassy; a full-height sheet is edge-attached and near opaque. One sheet at a time. | T6 |
| R12 | Content under a bar fades with one scroll-edge effect per edge; bars have no second background or divider. | review |
| R13 | Cancel/close leading, confirm trailing; a resizable or dismissible bottom sheet has a grabber. | review |
| R14 | Tab bar navigates only; no actions in it. The phone "Menu" item opens a navigation sheet, which is acceptable. | review |
| R15 | Reduced transparency → frostier/solid; more contrast → solid + strong border; reduced motion → fade; `lite`/`canvas-busy` → no blur and ≥94% fill. | T7 |
| R16 | At most 3 blurred layers on a phone; blur ≤ 24px; no displacement filter; never animate blur. | existing + T2 |

### Where this changes owner decisions in `perpix-ui-kit` (needs to be written into the skill)

| Old decision | New | Reason |
|---|---|---|
| "The whole app speaks Liquid Glass; content is glass-flat (same look)" | Content is a standard material | HIG Materials: "Don't use Liquid Glass in the content layer" |
| "Pill shapes everywhere" rejected | Capsule buttons (R9); cards/fields stay moderate | WWDC25 356, HIG |
| "No dark border; white hairline only" | Add a 1px 6% ink ring **in the shadow** of floating glass in light theme | White edge is invisible on a white page; iOS 27 added a darker edge |
| Saturation ≤ 140% | Light 160%, dark 140% | Colour must show through a 72% fill **[I]** |
| Panel radius `radius-2xl` (24px) | 28px | R10: 28 − 16 padding = 12 = control radius (today 24 − 16 = 8 under 12px buttons) |

Unchanged: blur ≤ 24px, 3 layers, no displacement or rainbow rims, 40px touch targets (see §4.2 for the invisible 44px hit area).

## 3. Tokens

### 3.1 `tokens.css`

| Token | Light before → after | Dark before → after |
|---|---|---|
| `--liquid-fill` (regular chrome) | card 60% → **64%** | card 66% → **70%** |
| `--liquid-fill-thick` (new: sheet, dialog, menu, popover, select) | 86% (inline) → **popover 72%** | 86% (inline) → **popover 82%** |
| `--liquid-fill-full` (new: full-height sheet) | — → **popover 96%** | — → **96%** |
| `--liquid-fill-flat` → content material | card 88% → **92%** | card 72% → **82%** |
| `--liquid-clear` (new, over media) | — → **night 55%** | same |
| `--glass-surface` (`lite`, busy: no blur) | card 85% → **94%** | 88% → **94%** |
| `--glass-surface-strong` | `var(--card)` → **popover 96%** | same |
| `--glass-blur` | 20px; coarse 12px → **keep**; new `--glass-blur-thick` 24px; coarse **16px** | same |
| `--glass-saturate` | 135% → **160%** | 130% → **140%** |
| `--liquid-scrim` | night 24% → **20%** | 55% → **50%** |
| `--glass-edge-light` | white 45% → **60%** | 10% → **12%** (audit test allows 10/12/14) |
| `--glass-rim` (new, outer ring) | — → `0 0 0 1px color-mix(in oklch, var(--shadow-ink) 6%, transparent)` | `0 0 0 1px oklch(0 0 0 / 35%)` |
| `--glass-nested-fill` (new, R3) | `var(--glass-subtle-fill)` (fg 5%) | fg **8%** (today's dark subtle fill is card 45%, invisible on a card-coloured sheet) |
| `--material-edge` (new, content) | fg 7% | fg 9% |

`--shadow-ink`, motion tokens and palette stay as they are.

### 3.2 Contrast (computed by sRGB compositing, ignores blur and saturation; re-measure in the browser) **[I]**

Worst backdrop = solid black under light glass, solid white under dark glass.

| Surface | foreground | muted (fg 80%) | primary text |
|---|---|---|---|
| light thick 72% | 8.2 | 5.4 | 3.8 → **5.1 with violet-11** |
| light regular 64% | 6.5 | 4.5 | 3.0 (5.9+ over page) |
| dark thick 82% | 8.5 | 6.1 | 4.2 → **5.8 with violet-11** |
| dark regular 70% | 6.0 | 4.5 | 2.9 (8.0 over page) |
| lite 94% | ≥12.8 | ≥7.9 | ≥6.2 |

So: inside `glass-thick` set `--primary: var(--violet-11)`; on regular chrome never use coloured text as the only cue (R8). Plan themes: repeat the check for `--plan-accent` on thick glass. Targets: 4.5:1 text, 3:1 icons and boundaries.
Note: the light sheet against a scrimmed white page is 1.55:1 and will still look pale where the page is plain white; the colour comes from the mesh and media behind. Judge on the device; do not go below 68% light.

### 3.3 `theme.css` utilities

- `glass-flat` (content, R2): `background: var(--liquid-fill-flat); border: 1px solid var(--material-edge); box-shadow: var(--glass-flat-shadow)`. Remove `--glass-shine`.
- `glass`: stop inheriting the content edge: `@apply glass-flat;` then `border-color: var(--glass-edge-light); box-shadow: var(--glass-shine), var(--glass-rim), var(--glass-shadow)`.
- `glass-thick` (new): `@apply glass; --primary: var(--violet-11); --glass-surface: var(--glass-surface-strong);` with `--liquid-fill: var(--liquid-fill-thick)` and `blur(var(--glass-blur-thick))`.
- `glass-clear` (new, no blur, so video stays cheap): `background: var(--liquid-clear); color: var(--night-foreground); border: 1px solid oklch(1 0 0 / 14%)`; opaque night under reduced transparency.
- R3 guard inside `@utility glass`, after the `@supports` block:
  ```css
  :where([data-slot$="-content"], [data-slot="toolbar"], [data-slot="bottom-navigation"], [data-glass]) & {
    background-color: var(--glass-nested-fill);
    box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none;
  }
  ```
  `glass-tinted`/`glass-brand` declare their fill later at equal specificity, so tint survives (assert in T2). Check `[data-slot$="-content"]` also matches card/accordion content; if so, list the overlay slots explicitly.
- `scroll-edge-top` / `scroll-edge-bottom` (new, R12): `linear-gradient(to bottom|top, var(--background), color-mix(in oklch, var(--background) 80%, transparent) 55%, transparent)`; no blur, `pointer-events: none`.
- `motion-sheet`: bottom `--sheet-from: translateY(calc(100% + 1rem))` so an inset sheet fully leaves.
- Radius: `--radius-panel: calc(var(--radius) + 1rem)` (28px).

`app/styles/utilities.css` `glass-blur` fallback saturate `125%` → `var(--glass-saturate)` only.

## 4. Kit changes (`packages/ui`)

### 4.1 Overlays
- `sheet.tsx`: variant `glass` → `glass-thick`; delete the two `[--…]` overrides. New prop `detent?: "partial" | "full"` (default partial), exposed as `data-detent`.
  - partial: `inset-x-2 bottom-2 rounded-panel` (all four corners), `mb-[env(safe-area-inset-bottom)]`, inner `pb-inset`, `max-h-[85dvh]`.
  - full: `inset-x-0 bottom-0 rounded-t-panel`, `--liquid-fill: var(--liquid-fill-full)`, no `backdrop-filter`, `max-h-[92dvh]`.
  - side sheets unchanged.
- `dialog.tsx`, `alert-dialog.tsx`, `popover.tsx`, `dropdown-menu.tsx`, `select.tsx` popup, `toast.tsx`: use `glass-thick` (toast may stay `glass`); delete inline overrides. Menus/popovers radius stays card/overlay.
- Close button in sheet/dialog: `shape="pill"`, variant `subtle`.

### 4.2 Button (`button.tsx`)
- `defaultVariants.shape: "rounded"` → `"pill"`. Call sites that need a tile say `shape="rounded"` (studio dock tiles, emoji and swatch grids). `toolbar.tsx` items and `ToolbarButton` → capsule inside a capsule bar.
- Hit area 44px without changing the visual 40px: `pointer-coarse:before:absolute before:-inset-0.5` (not inside `ButtonGroup`). **[I]** check `overflow-hidden` parents.
- `glass`, `subtle`, `outline`, `plain` get `aria-pressed:bg-primary/14 aria-pressed:text-primary aria-pressed:border-primary/30` (ghost already has it).
- `success` variant: stop using it for actions (keep for status on Badge/Chip). `destructive` unchanged, used only in confirmations.
- `chip.tsx` selected `glass`/`flat`: soft primary fill instead of `glass-tinted` (compound variants near line 210).
- `toggle.tsx:17` `data-pressed:glass-tinted` and `toolbar.tsx:91` `data-active:glass-tinted` → soft primary.
- `tabs.tsx`: list `rounded-full` already; `segmented` list and indicator → `rounded-full`; scroll arrows (lines 305, 365) `glass` → `glass-flat`.

### 4.3 Content parts that blur today (R1/R2) [V: class present; I: which default is used]
`input.tsx:23`, `textarea.tsx:22`, `select.tsx:53` (trigger `glass`) → `border-foreground/15 bg-card/80`; `accordion.tsx:17`, `table.tsx:44` and `:905` → `glass-flat`; `card.tsx:17` and `alert.tsx:30` stay as explicit opt-in but must not be used in scrolling content; `alert.tsx` default `surface: "glass"` → solid/flat.
`backdrop-filter-none!` on Button/Badge/Chip stays.

### 4.4 Docs
Rewrite skill §1 (table of §2 rules, §3 tokens, decision changes) and §2.2; `DESIGN_LANGUAGE.md` §4, §5, §7, §9, §11 (remove `shared/ui` shadcn references; Buttons section with R5–R9); add one line on detents to `MOTION.md`.

## 5. App fixes (`apps/app/src`)

### 5.1 Chrome and overlays
| File:line | Problem | Fix |
|---|---|---|
| `features/studio/components/responsive-panel.tsx:110-126` | `bottom-[var(--kb-inset)]` sheet, tall = 90dvh | `tall` → `detent="full"`; keyboard open → full; partial bottom = `calc(var(--kb-inset,0px) + 0.5rem)`; add the inset to `HALF_SHEET_HEIGHT` (canvas reserve) |
| `features/pricing/components/pricing.tsx:46-50` | `!h-dvh` | `detent="full"`, drop `!h-dvh`; `text-xl/3xl/sm/base` → type roles |
| `features/app-layout/components/phone-menu/index.tsx:53` (coordinate) | custom grid on the sheet | `detent="full"` if it fills the screen, else partial; close `shape="pill"`; `place-tile.tsx:9` fill `bg-foreground/6` is correct; tiles stay monochrome or keep tints only on the icon |
| `features/studio/components/studio-screen.tsx:98` | header `glass rounded-full` wraps buttons | OK; rely on R3 |
| `studio-screen.tsx:166` | tray `rounded-panel glass` | `glass-thick`; bottom divider line 176 `border-foreground/[0.08]` → `border-border` |
| `studio-screen.tsx:208` | `rounded-full glass p-1` around footer (double surface if footer is a Toolbar) | drop the wrapper surface when the child is a toolbar |
| `features/studio/components/selection-floating-bar.tsx:57`, `gesture-readout.tsx:32` | 3rd and 4th blur layers over the canvas | `glass-flat` |
| `features/studio/components/design-canvas.tsx:288,362` | glass status cards over canvas | `glass-flat` |
| `features/studio/components/collapsed-transport.tsx:41` | `rounded-panel glass` bar | `rounded-full` |
| `features/studio/objects/caption/canvas-caption-word-editor.tsx:89-90` (coordinate) | hand-made `bg-background/95 backdrop-blur-md` and opaque bottom bar | md: `glass-thick`; phone: `glass-thick rounded-t-panel` |
| `features/gallery/components/gallery-toolbar.tsx:31` | `rounded-3xl glass`, hand radii | `rounded-full` (one row) or `rounded-panel`; inner controls concentric |
| `gallery-sort-select.tsx:36,40,45` | hand-made trigger and popup (`bg-glass-strong`, gradient, `rounded-2xl`) | use `Select` defaults, no className surface |
| `gallery-search-field.tsx:15-32` | hand-made field | kit `Input` with `rounded-full`, clear button `shape="pill"` |
| `gallery-viewer-bar.tsx:6` | own `glass-blur` night recipe, 150% | `glass-clear` |
| `gallery-header.tsx:46` | literal `shadow-[…]` | `inset-shadow-highlight` + `shadow-overlay` |
| `features/studio/recorder/camera-stage.tsx:101,111,126,131,143,180`, `prompter-text.tsx:29` (coordinate) | `bg-night/65` by hand | `glass-clear` (prompter box may stay night/65 for reading); keep **no blur** over live video; record button `shape="pill"` already right |
| `features/app-layout/components/sidebar/sidebar-styles.ts:5-8` (coordinate) | `bg-sidebar/32`, custom shadows | `glass`; 32% is under the legibility floor |
| `sidebar/history.tsx:106` (coordinate) | sticky `bg-sidebar/60` slab | `scroll-edge-top` |
| `sidebar/user-profile-menu.tsx:100` (coordinate) | `rounded-card glass` menu | `glass-thick` / `DropdownMenuContent` default |
| `app-layout/components/app-layout.tsx` top gradient | hand gradient | `scroll-edge-top`; add `scroll-edge-bottom` behind the tab bar only if rows collide visually |
| `features/developers/components/public/landing-header.tsx:18` | sticky header with `border-b` + glass | floating capsule or keep edge-attached without the border |
| `features/generation/image/components/model-discovery.tsx:93`, `…/prompt-box/resolution-picker.tsx:~96`, `aspect-ratio-picker.tsx:96`, `dynamic-config/components/setting-help-popover.tsx:75` | opaque `border rounded-2xl shadow-2xl bg-popover` popups | remove surface classes; use the kit popover default |
| `features/generation/video/components/prompt-box.tsx:89` | `bg-background border rounded-lg` panel | `glass-flat rounded-card` |
| `…/media-output/video-output-item.tsx:59` | opaque hand card | `Card` |
| `shared/components/lazy-modal-fallback.tsx:12` | `glass p-5` | `glass-thick` |
| `shared/ui/drawer.tsx:40` | legacy `backdrop-blur-xs`; no importer found | delete if unused; `shared/ui/command.tsx` (used by model-discovery) keep, restyle only |
| `features/media-uploader/components/media-upload-strip.tsx:132`, `media-strip-items.tsx:254` | hand blur in a scrolling strip | gradient / solid `bg-background/90`, no blur |
| `features/auth/components/auth-celebration.module.css:14` | `blur(22px)` art scene | disable under `data-fx=lite` |

### 5.2 Primary actions (R5)
| File:line | Fix |
|---|---|
| `dashboard/components/dashboard-files.tsx:207,243` | both `brand`: keep the one for the visible state; if both show, second → `glass` |
| `dashboard/components/dashboard-workspaces.tsx:118,205` | keep one, other `glass` |
| `dashboard/components/dashboard-onboarding-guide.tsx:97,140,159` | one brand/tinted for the next step; done steps → check icon on `subtle` |
| `generation/image/components/result-card.tsx:20-23,152,181,197,199,209` | delete `PRIMARY_ACTION_CLASS` gradient; one `brand`, rest `glass`/`glass-clear` over the image |
| `studio/objects/video/pauses-panel.tsx:65,72,79` (verify branches) / `denoise-panel.tsx:41,53` | one per state; "close/done" next to a `brand` → `glass` |
| `studio/objects/caption/auto-caption-button.tsx:227,238` | upgrade `tinted` only when `brand` is absent |
| `studio/components/design-dock.tsx:179,222,270-271` | one tinted dock action; line 271 `className="glass-brand …"` → `variant="brand"`; dock never shows tinted + brand |
| `sidebar/plan-card.tsx:177,187` + `navigation.tsx:64` (coordinate) | `brand` in nav and plan card together: keep the plan CTA only for expiring/free, studio item → `glass` with accent icon |

### 5.3 Selected state used as tint (R6): replace `x ? "tinted" : …` with `variant="subtle" aria-pressed={x}`
`studio/objects/text/text-appearance-panel.tsx:173,198,225,239,250` · `caption/word-editor.tsx:122,204,215,239` · `caption/caption-edit-panel.tsx:64` · `caption/emoji-picker.tsx:55,74,109` · `caption/page-emoji-picker.tsx:31` · `caption/style-panel/choice-row.tsx:33` · `style-panel/templates-tab.tsx:124` · `caption-font-picker.tsx:81` · `highlight/smart-highlight-section.tsx:57` · `auto-caption-button.tsx:297` (coordinate: text/caption) · `video/video-properties.tsx:130,145` · `video/denoise-action.tsx:43` · `video/pauses-action.tsx:30` · `components/export-panel.tsx:323` · `components/playback-speed-button.tsx:16` · `components/animation-panel.tsx:98` · `components/collapsed-transport.tsx:81` · `gallery/gallery-filter-rail.tsx:24` · `gallery-layout-picker.tsx:17,26` · `gallery-toolbar.tsx:42` · `generation/video/components/video-mode-tabs.tsx:123,156` · `video-format-control.tsx:142` · `dynamic-config/.../switch-field.tsx:74` · `developers/.../custom-key-dialog.tsx:255,280`, `connect-settings.tsx:45,84`, `model-choice.tsx:28`, `request-log.tsx:55`, `usage-panel.tsx:51` · `wallet/components/token-amount-step.tsx:187`.
Single-choice groups should become `ToggleGroup`/segmented tabs where it costs nothing.

### 5.4 Radius and type clean-up (only when the file is touched)
`prompt-box` field-class strings (lines ~16-51 with `rounded-xl/2xl`), `media-strip-items.tsx` (7), `image-prompt-actions.tsx` (8), `features/pricing/components/pricing-plan-card.tsx:29-30`. `pages/design-preview` is a preview page: leave.

## 6. Themes and fallbacks
- `plan-themes.css` changes colours only; keep. Verify `--plan-accent` on `glass-thick` and the brand gradient on capsule buttons.
- Obsidian (`card` .165, `popover` .2): thick/full derive from `popover`, so it follows. Set `--glass-nested-fill` and rim there only if screenshots show flat layers.
- `data-fx=lite` / `data-canvas-busy`: `glass`, `glass-thick` → no blur, 94–96% fill; `glass-clear` unchanged.
- Reduced transparency / more contrast: `var(--popover)` solid; more contrast adds `foreground` border (exists); forced colours unchanged.

## 7. Performance **[I]: measure, do not assume**
- Cost is blurred area × radius, re-run each frame the backdrop or surface moves. Removing blur from fields, accordions, tables, tab arrows, canvas pills and nested children removes layers; full sheets (largest area) lose blur entirely.
- Added cost: thick blur 12→16px on phones, only on one modal layer. Over a dimmed static page. If a sheet-slide trace on the device drops frames, set coarse `--glass-blur-thick` back to 12px.
- Nested blur is wasted work: a filtered parent is a backdrop root, so a child can only blur the parent's inside.
- No SVG `feDisplacementMap` via `backdrop-filter: url()`: works reliably only in Chromium, unreliable or missing in Safari/Firefox (`@supports` can lie), and costs extra on large surfaces. Specular edge = inset gradients/shadows only.
- Scroll edge = gradient, not blur.
- Budget check on device: studio with a sheet open ≤ 3 elements with computed `backdrop-filter !== none`; trace sheet open/close and timeline scroll at 4× CPU throttle and on the phone.

## 8. Tests (add in the same step as the change)
- **T1** `glass-budget.test.mjs`: `input`, `textarea`, `select` trigger, `accordion`, `table`, `tabs` contain no `glass` utility; `glass-flat` body has no `backdrop-filter` and no `--glass-shine`.
- **T2** browser-render: a `.glass` inside `[data-slot="sheet-content"]` computes `backdrop-filter: none`; a `glass-tinted` there keeps its tint. App Playwright: count blurred elements ≤ 3 at 390×844 on home, studio, studio+sheet, gallery, phone menu.
- **T3** app static test: no `\? "tinted" :` / `: "tinted"}` in `apps/app/src/features/**` (allow-list: status maps).
- **T4** Playwright: visible `[data-variant="brand"], [data-variant="tinted"]` buttons ≤ 1 inside each dialog/sheet and ≤ 1 per page.
- **T5** audit: `Button` default shape `pill`; `--radius-panel` = 28px.
- **T6** sheet: `data-detent="partial"` has a non-zero side gap; `full` has none and computes no blur.
- **T7** extend `lite-tier.test.mjs` to `glass-thick`; reduced-transparency emulation gives alpha 1.
- **T8** contrast test (like `plan-themes.test.mjs`): composite thick/regular over black and white for light, dark, obsidian; fg and muted ≥ 4.5.
- **T9** docs drift: parse the token table in the skill and compare with `tokens.css`.
- **T10** app static test: no `backdrop-blur|backdrop-filter` in `features/**` except an allow-list (`auth-celebration`, generation placeholder).
- Screenshots: home, studio + each panel, gallery, phone menu, pricing, login; light/dark/obsidian, lite, reduced transparency, RTL, 390px and desktop.

## 9. Steps (each leaves the app working)
1. Baseline: screenshots and blur-layer count of the screens above.
2. Tokens + utilities (§3) with T7, T8. Overlays switch to `glass-thick` (§4.1 without detent). This already fixes the white sheet.
3. Content material + nesting guard + field/accordion/table/tabs blur removal (§4.3) with T1, T2.
4. Buttons: capsule, `aria-pressed`, chip/toggle/toolbar selected, hit area (§4.2) with T5. Screenshot every dense toolbar.
5. Sheet detents and concentric radius; `ResponsivePanel`, pricing, phone menu (coordinate) with T6.
6. Selected-state sweep §5.3 with T3, then primary-action sweep §5.2 with T4 (coordinate caption/sidebar files last).
7. Hand-made surfaces §5.1, `glass-clear` over media, scroll edges, with T10.
8. Docs (§4.4) + T9; full kit tests, Storybook light/dark, Playwright, device pass, `graphify update .`.

## 10. Risks
- `apps/admin` imports the same `globals.css`: check it after steps 2–4.
- Capsule default changes every button at once; `ButtonGroup` corners (`rounded-s-none`) need a look.
- Inset sheets interact with keyboard inset, drag-to-dismiss and the canvas reserve.
- Light theme over a plain white page can only look so glassy; the lever is the backdrop mesh, not a lower fill.
- Uncommitted work by others in app-layout, recorder, captions, `sheet.tsx`, `dialog.tsx`: rebase before steps 2, 5, 6.

## 11. Sources
- HIG Materials https://developer.apple.com/design/human-interface-guidelines/materials
- HIG Buttons https://developer.apple.com/design/human-interface-guidelines/buttons
- HIG Toolbars https://developer.apple.com/design/human-interface-guidelines/toolbars
- HIG Tab bars https://developer.apple.com/design/human-interface-guidelines/tab-bars
- HIG Sheets https://developer.apple.com/design/human-interface-guidelines/sheets
- HIG Color https://developer.apple.com/design/human-interface-guidelines/color
- Adopting Liquid Glass https://developer.apple.com/documentation/TechnologyOverviews/adopting-liquid-glass
- WWDC25 Meet Liquid Glass https://developer.apple.com/videos/play/wwdc2025/219/
- WWDC25 Get to know the new design system https://developer.apple.com/videos/play/wwdc2025/356/
- iOS 27 changes (press, not Apple) https://www.macrumors.com/2026/06/10/how-liquid-glass-is-changing-in-ios-27/
- backdrop-filter cost reports https://bugzilla.mozilla.org/show_bug.cgi?id=1732817 · https://web.dev/articles/backdrop-filter
- SVG displacement support https://bugs.webkit.org/show_bug.cgi?id=245510 · https://dev.to/dimonb19a/liquid-glass-needs-a-ladder-394j
