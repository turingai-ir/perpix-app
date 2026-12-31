---
name: perpix-ui-kit
description: The PerPix UI standard. Use before building, changing or reviewing any component in packages/ui, any Storybook story, or any app screen that migrates to @perpix/ui. Covers Liquid Glass surfaces, Base UI primitives written with shadcn conventions, design-language roles, CSS-only UI motion, @animateicons/react/lucide icons, RTL, mobile-first sizing and accessibility.
---

# PerPix UI kit standard

`packages/ui` (`@perpix/ui`) is the only UI kit. Every rule here was decided with the product owner. Do not reopen these decisions without being asked.

## 0. Scope and migration

- New reusable UI goes in `packages/ui/src/components/<name>.tsx` and is imported as `@perpix/ui/components/<name>`.
- Apps (`apps/app`, `apps/admin`) migrate gradually. Do not rewrite existing app screens, and do not delete legacy app components, unless the task asks for it.
- One-off, business-specific UI (finance summary, tables bound to API data, typography used by one page) stays in the app. Promote it to the kit only by the Rule of Three.
- Package exports: `globals.css`, `components/*`, `lib/*`, `hooks/*`, `dastkhat.css`. A new file is public once it is in one of these folders.

## 1. Visual direction: Liquid Glass, by Apple's rules

Glass is the layer of controls and navigation that floats above the content. It is not the look of everything.

### 1.1 Rules

| # | Rule |
|---|---|
| R1 | Blur only on the floating layer: header, tab bar, toolbar, menu, popover, dialog, sheet, toast. |
| R2 | Content (cards, rows, tiles, fields, tables, skeletons) is a standard material (`glass-flat` or solid): no blur, no specular edge. |
| R3 | No glass on glass. Inside a glass surface a child is a plain fill (`glass` does this itself; mark a hand-made glass bar with `data-glass`). |
| R4 | Regular glass everywhere. `glass-clear` only over photos and video, with bold light content. Never mix the two in one group. |
| R5 | Tint (`brand`, `tinted`) is the primary action only: at most one per screen or sheet. `brand` only for paying or for making something with AI; every other primary is `tinted`. In a toolbar the next step is `accent` (its colour, no fill). |
| R6 | On or chosen is not tint: `aria-pressed` (or `selected-state`), a soft fill with a primary ring. One of a few in a track (`ToggleGroup`, segmented `Tabs`) is a raised pill in a capsule instead. |
| R7 | Destructive is never the primary action; a red fill only inside a confirmation. |
| R8 | Symbols and labels on glass are monochrome, except for the primary action, a status, or the hue of a part of the product (2.4). |
| R9 | Capsule buttons, segmented controls, search and bars; circles for icon buttons; fields and tiles use `rounded-control`. |
| R10 | Concentric: child radius = parent radius - padding. |
| R11 | A partial-height sheet is inset and glassy; a full-height sheet meets the edges and is nearly solid. One sheet at a time. |
| R12 | Content under a bar fades with one `scroll-edge-top`/`scroll-edge-bottom` per edge; bars have no second background. |
| R13 | Cancel or close leads, confirm trails; a bottom sheet has a grabber. |
| R14 | The tab bar navigates; it holds no actions. |
| R15 | Reduced transparency: solid. More contrast: solid with a strong border. Reduced motion: fade. `lite` and busy canvas: no blur, fill of 94% or more. |
| R16 | At most 3 blurred surfaces on a phone, blur of 24px or less, no displacement filter, blur is never animated. |

### 1.2 Decisions changed with the owner (2026-12-26), and why

| Before | Now | Reason |
|---|---|---|
| Content is glass too (`glass-flat` with the same edge and shine) | Content is a standard material | Apple HIG Materials: do not use Liquid Glass in the content layer; the two layers did not read apart |
| Only violet and grey outside a status | A soft hue per part of the product (R8, 2.4) | The owner found the product colourless; the colours also help to find a place (2026-12-27) |
| Pill shapes rejected | Capsule buttons (R9); cards and fields stay moderate | Apple's control shapes (WWDC25 session 356) |
| White hairline only | Also a faint ink ring (`--glass-rim`) in the shadow of floating glass | A white edge is invisible on a white page |
| Saturation up to 140% | 160% light, 140% dark | Colour has to show through a 72% fill |
| Panel radius 24px | 28px | 28 - 16 padding = 12, the control radius |

Unchanged: the performance budget, no displacement or rainbow rims, 40px touch targets (buttons reach 48px of hit height through an invisible layer).

### 1.3 Utilities (`src/styles/theme.css`)

| Utility | Use |
|---|---|
| `glass` | Floating chrome: fill, lit edge, shine, rim, shadow, blur |
| `glass-thick` | Large surfaces over the page: sheet, dialog, menu, popover. Frostier, more blur, darker violet text |
| `glass-flat` | Content material: no blur, no shine. Also over playing video |
| `glass-clear` | Controls over photos and video. No blur. `Button variant="clear"` |
| `glass-tinted`, `glass-tint-<color>`, `glass-brand` | The one primary action |
| `selected-state` | On or chosen |
| `glass-scrim` | Dim layer behind modal surfaces |
| `scroll-edge-top`, `scroll-edge-bottom` | Fade under a floating bar (gradient) |

Never write `backdrop-filter`, `backdrop-blur-*` or `bg-white/xx` by hand.

Sheets: `SheetContent detent="partial"` (default, inset) or `"full"` (edge to edge, nearly solid, no blur).

### 1.4 Token values (`src/styles/tokens.css`; a test compares this table with the file)

| Token | Light | Dark |
|---|---|---|
| `--liquid-fill` | `var(--card) 64%` | `var(--card) 70%` |
| `--liquid-fill-thick` | `var(--popover) 72%` | `var(--popover) 82%` |
| `--liquid-fill-full` | `var(--popover)` | `var(--popover)` |
| `--liquid-fill-flat` | `var(--card) 92%` | `var(--card) 82%` |
| `--liquid-clear` | `var(--night) 60%` | `var(--night) 60%` |
| `--glass-surface` | `var(--card) 97%` | `var(--card) 97%` |
| `--liquid-scrim` | `var(--night) 20%` | `var(--night) 50%` |
| `--glass-saturate` | `160%` | `140%` |
| `--glass-edge-light` | `1 0 0 / 60%` | `1 0 0 / 12%` |
| `--glass-nested-fill` | `var(--foreground) 7%` | `var(--foreground) 8%` |

Blur: `--glass-blur` 20px, `--glass-blur-thick` 24px; on `pointer: coarse` 12px and 16px.

- Change the look only through tokens, never inside a component. Check light, dark and obsidian over a busy backdrop.
- Glass sets `--muted-foreground` to `foreground` at 80%. Use `text-muted-foreground`; never hand-pick a grey.
- Contrast: 4.5:1 for text over the worst backdrop (black under light glass, white under dark), 3:1 for icons and state cues.

### 1.5 Never
Gradient or rainbow rims, SVG displacement filters (unreliable outside Chromium and costly), blur over 24px, a fill under 60% on a blurred surface.

### 1.6 Fallbacks (built into the utilities)
`prefers-reduced-transparency`, `prefers-contrast: more`, no `backdrop-filter` support, `forced-colors`, `[data-fx="lite"]` and `[data-canvas-busy]`. Do not override them.

## 2. Design-language roles

Pick a role, never a pixel value. The `cn` helper knows these roles, so a role passed in `className` overrides the component's default.

### 2.1 Type: `text-<role>`
`large-title`, `title-1`, `title-2`, `title-3`, `headline`, `body`, `subhead`, `footnote`, `caption`. Weight is set separately: `font-semibold` for titles and buttons, `font-medium` for row titles.

### 2.2 Radius (moderate; the product serves both B2C and B2B)

| Class | Use |
|---|---|
| `rounded-control` | Inputs, tiles that are buttons, small icons in tiles |
| `rounded-card` | Cards, tiles; also menus and listboxes (dropdown, context, menubar, select), toolbars and toasts: their items and buttons are `rounded-control`, so the radius is the item radius plus the 4-6px padding |
| `rounded-overlay` | Popover, dialog |
| `rounded-panel` | Sheets and drawers (28px; all corners on an inset sheet, `rounded-t-panel` on a full one) |
| `rounded-full` | Buttons (the default), segmented controls, chips, bars, search, avatars |

Nested radii must look concentric: an inner radius is the outer radius minus the padding.

### 2.3 Spacing, shadows and colour
- **Size grid:** the base is 1rem, the browser's 16px root (the kit never overrides it); the unit is a quarter of it (`--spacing: 0.25rem`, 4px). Width, height, padding, margin, gap, inset and size are whole multiples of the unit (`p-4` = 1 base, `h-10` = 2.5 bases). No fractional steps (`p-1.5`, `size-3.5`: use `p-1`/`p-2`, `size-3`/`size-4`) and no `px`; arbitrary values (`w-[min(85vw,24rem)]`) use multiples of `0.25rem` or viewport, safe-area and CSS-variable terms. Only hairlines (borders, rings, 1-2px) are finer. Control heights share one ladder: 28 / 32 / 36 / 40 / 48px (`xs` / `sm` / default / `lg` / `xl`) for button, input, select, number-field and toggle, so controls in one row line up. Touch targets use `h-touch` / `min-h-touch` (10 units, 40px) and `touch-lg` (12 units, 48px), never `h-11`. Bottom bars (app navigation, studio dock) are compact: full width on phones, 48px high with 20px icons. They are deliberately compact for the dense studio: above WCAG 2.2 AA's 24px, below Apple's 44px advice for the default size (product owner's decision). `components-audit.test.mjs` enforces all of this.
- **AI:** what PerPix's AI does or made is marked with `AiNote` (studio) and started with a `brand` button with `SparklesIcon`. Sparkles mean AI and nothing else.
- **Spacing:** `p-inset-sm`, `p-inset`, `p-inset-lg` for padding; `gap-group` (related items), `gap-block` (inside a section), `gap-section` (between sections). Use logical spacing: `ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `inset-x-`.
- **Shadows:** `shadow-raised`, `shadow-overlay`, `shadow-modal`. Glass utilities already add their own shadow.
- **Colours:** semantic only: `primary`, `foreground`, `muted-foreground`, `destructive`, `border`, `card`, and the `accent-*` set for content tiles. A new colour becomes a token in `tokens.css` and is mapped in `theme.css`.
- **Forbidden:** `text-[..px]`, `rounded-[..]`, `#hex`, `rgb()` in components, `transition-all`, and `!important`.

### 2.4 Hues: which part of the product (`lib/hue.ts`)

`violet`, `magenta`, `cyan`, `green`, `amber`. One hue, one meaning, everywhere; the app keeps the list in `shared/lib/area-hues.ts` (image magenta, video cyan, studio violet, gallery amber, developers green).

- Pass `hue` to `IconWell` (tinted seat), `Card` (a wash from the starting corner), `Badge`, `EmptyState` or `BottomNavigationItem`. For anything else put `HUE_CLASS[hue]` on it and paint with `--hue` (symbol, 3:1), `--hue-ink` (text, 4.5:1), `--hue-soft`, `--hue-edge`.
- Always soft: no solid fill, no coloured button (R5), no coloured heading or body text. At most one hue per card.
- Not a status: `success`, `warning` and `destructive` stay what they are, and red is no hue. The hue always comes with a name or symbol.
- A new part of the product takes a free hue; a new hue needs tokens in both themes and passes `hue.test.mjs`.

## 3. Components: Base UI with shadcn conventions

### 3.1 Primitives
- Build on `@base-ui/react/<part>` (`button`, `dialog`, `popover`, `menu`, `menubar`, `tooltip`, `select`, `switch`, `tabs`, `toast` and so on). For semantic components without a dedicated primitive (`link`, `breadcrumb`, `typography`), compose with `@base-ui/react/use-render` + `mergeProps` so `render` prop composition (e.g., React Router `<Link>`) works without wrapper elements.
- Never copy shadcn component source, and never add Radix, Headless UI or React Aria.
- Base UI already handles focus traps, `aria-*`, portals, positioning, dismissal and `data-open`, `data-starting-style`, `data-ending-style`, `data-side`. Use them; do not reimplement them.

### 3.2 File shape (shadcn conventions, exactly)

```tsx
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "@perpix/ui/lib/utils";

function PopoverContent({ className, ...props }: PopoverPrimitive.Popup.Props) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner sideOffset={8}>
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn("glass motion-pop rounded-overlay p-inset outline-none", className)}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverContent, PopoverTrigger };
```

- One file per component family, kebab-case file name, named `function` components, and one `export { … }` at the end.
- Name parts by shadcn convention: `X`, `XTrigger`, `XContent`, `XHeader`, `XFooter`, `XTitle`, `XDescription`, `XClose`, `XItem`.
- Every rendered part carries `data-slot="<component>-<part>"`. Tests and app overrides target `data-slot` and `data-*` state, never class names.
- Accept `className` and merge it last with `cn(defaults, className)`. Spread the remaining props onto the primitive.
- Variants use `cva`. Export the `xVariants` function, and expose the chosen variant as `data-variant`. Default variant: `glass`.
- Props use the primitive's own types (`PopoverPrimitive.Popup.Props`), extended by intersection. Do not use `any`.
- Compose other parts through Base UI's `render` prop (`render={<Button variant="glass" size="icon-sm" />}`), not by wrapping in an extra element.
- Keep each file focused and under about 100 logical lines. Put behaviour hooks in `src/hooks/` (for example `use-sheet-drag.ts`).
- **API-first:** before writing a new component, confirm its compound parts, `cva` variants, and prop types against Base UI and an existing component in `packages/ui/src/components/`.
- **Non-overlapping input actions & scrollbars:** for multi-line/scrollable fields with actions (`clearable`), use a `flex` surface shell (`focus-within` + `has-[...:focus-visible]`) instead of `absolute` overlays, add `relative` on coarse-pointer buttons using `pointer-coarse:before:absolute`, and vertical inputs scroll without a bar.
- **Cross-browser auto-sizing:** pair `field-sizing-content` with a `useLayoutEffect` (`scrollHeight` + `ResizeObserver`) fallback.

### 3.3 Inputs a component receives, and what stays outside it
- All user-visible text comes in through props (`closeLabel`, `label`, `placeholder`). The kit has no i18n, API calls, stores, routing, feature flags or business logic.
- An icon-only control requires an accessible-label prop.

### 3.4 Available components and feature contracts

| Component | Features & Complete Contract |
|---|---|
| `action-tile` | One action in a grid of a few (icon over a short name), all of the same weight. `pressed` only for a mode that stays on. A setting that is on or off is a `ListSwitch`, not a tile. |
| `list` | Rows that belong together (`flat`/`subtle`): `ListButton` (`icon`, `description`, `navigates`, `destructive`) and `ListSwitch` (named after the setting, whole row tappable). |
| `button` | Variants: `glass`, `clear` (over media), `tinted` (primary), `brand` (hero gradient), `success`, `destructive`, `outline`, `subtle`, `ghost`, `plain`. `aria-pressed` shows the chosen state. Shapes: `pill` (default), `rounded` (tiles). Sizes: `xs`–`xl`, `icon-xs`–`icon-xl`. Features: `loading`, `loadingText`, `haptic` (light/medium), coarse-pointer 40px hit targets. |
| `card` | Solid (`default` `bg-card shadow-raised`), `subtle`, `outline`, `glass`/`flat` surfaces, compound parts (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardMedia`, `CardFooter`), `interactive`, `selected`, `disabled`, `useRender`. |
| `toast` | Stacked deck collapse (`stacked`), pause on hover, visual countdown bar (`ToastProgress`), exit transitions (`data-[ending-style]`), drop-in `<Toaster />`, and imperative API: `toast()`, `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`, `toast.promise()`, `toast.dismiss()`. |
| `alert` | Semantic banners (`default`, `info`, `success`, `warning`, `destructive`), `solid` / `glass` surfaces, `AlertTitle`, `AlertDescription`, `AlertAction`, `dismissible` (`open`/`defaultOpen`/`onOpenChange`, `closeLabel`). |
| `input` | Clearable button slot (`clearable`, `onClear`), password reveal eye toggle (`showPasswordToggle` on `type="password"`), neutral `helperText` alongside destructive `errorText`, symmetrical `startIcon` / `endIcon` slots, 40px touch targets. |
| `textarea` | `default` / `glass` variants, `sm`–`lg` sizes, cross-browser `autoResize`, `clearable` flex shell (`textarea-field`), localized `showCount`, `helperText` / `errorText`. |
| `avatar` | Outer wrapper `rounded-full`, automatic initials generator (`name` prop) supporting Persian/Arabic and Latin, status dots (`online`, `busy`, `away`, `offline`), `AvatarGroup` with logical crescent overlap (`[&>*+*]:-ms-2.5`). |
| `badge` | Non-interactive status dots (`dot`, `dotVariant`) and numeric `count` with localized Persian numerals and `overflowCount` (`+۹۹`). For interactive/deletable tags use `chip`. |
| `chip` | Interactive filter/action/tag chips + `ChipGroup` (`single`/`multiple` selection), `glass`/`flat`/`solid`/`outline`/`tinted`/`success`/`destructive`, `avatar`/`icon` slots, `deletable` (`deleteLabel`), `useRender`. |
| `dialog` | Centered glass modal, `glass-scrim`, `closeLabel`, dedicated `DialogBody` scroll container with pinned header/footer, `overscroll-contain`. |
| `sheet` | `side`: `bottom` (mobile default), `top`, `inline-start`, `inline-end`. Dedicated `SheetBody`, swipe-to-dismiss grabber (`SheetGrabber` with 40px touch height). |
| `tabs` | Sliding pill indicator (`TabsIndicator`), horizontal drag-to-scroll via `useDragScroll`, `snap-none` during active drag, frosted edge dissolution masks (`getMaskImage`), floating glass nav arrows, 40px touch targets. |
| `checkbox` | Base UI checkbox, tactile haptics, tri-state indeterminate mode (`MinusIcon`), 40px coarse hit target. |
| `switch` | Base UI switch, tactile haptics, sliding thumb with 40px coarse hit target expansion. |
| `slider` | Base UI slider, live value bubble (`showValueBubble`), tactile step haptics, 40px coarse touch area. |
| `select` | Base UI select (`Select`, `SelectTrigger`, `SelectContent`, `SelectItem`) + `SelectField` (`useSelect` + `@base-ui/react/combobox`) supporting `multiple` chips, `searchable`, `clearable`, `selectAll`, `loading`, `errorText`. |
| `dropdown-menu` | Base UI menu, items with icons, checked state (`DropdownMenuCheckboxItem`), destructive variant, shortcut slot (`DropdownMenuShortcut`). |
| `popover` | Base UI popover, glass overlay with spring animation (`motion-pop`), collision padding. |
| `tooltip` | Base UI tooltip, night surface (`bg-night`), hidden on mobile touch devices (`pointer-coarse:hidden`). |
| `table` | `Table` + `DataTable` (`default` / `plain` / `glass`), `density`, `striped`, `stickyHeader`, sortable `TableHead` (`aria-sort`), selectable rows (`aria-selected`), custom `cell` renderers, `TableToolbar`, `TablePagination` (`rtl:rotate-180`). |
| `chart` | Canvas charts via `react-chartjs-2` + `chart.js`, `useChartTheme` (live `--chart-1..5`, light/dark, RTL, `prefers-reduced-motion`), `ChartLegend` toggle (`aria-pressed`), `loading`/`error`/`empty` states. |
| `link` | `useRender` (`<a>` or React Router), `default`/`muted`/`foreground`/`destructive`/`plain`/`glass`, `underline`, `external` (`rel="noopener noreferrer"`, `ArrowUpRightIcon`), `disabled` (`aria-disabled`). |
| `bottom-navigation` | Mobile bottom tab bar (`glass`/`flat`/`solid`), a floating capsule, `safe-area-inset-bottom`, `value`/`defaultValue` or React Router `useRender`, `activeIcon`, `dot`/`badge`, `min-h-11` (`pointer-coarse:min-h-12`). |
| `typography` | Apple HIG roles (`large-title`–`caption`), `useRender`, `tone`, `align`, `numeric` (`tabular-nums`), `gradient`, `truncate`/`lineClamp`, plus `TypographyLead`, `TypographyBlockquote`, `TypographyList`, `TypographyCode` (`copyable`), `TypographyKbd`, `TypographyMark`. |
| `progress` | Base UI progress, `brand` / `tinted` / `glass` / status variants, determinate & indeterminate states. |
| `skeleton` | `glass` / `subtle` / `card` / `tinted`, `shimmer` / `pulse` / `none`, `SkeletonText` preset. |
| `toggle` / `toggle-group` | Base UI `Toggle` & `ToggleGroup` (`default`/`glass`/`outline`/`ghost`, `sm`/`md`/`lg`, `icon`), `segmented` / `pills` / `attached` group variants, `multiple`, `data-pressed`, `triggerHaptic("selection")`. |
| `accordion` | Base UI `Accordion` (`plain`/`card`/`glass`), `multiple`, collapsible `AccordionContent` (`--accordion-panel-height`), `CaretDownIcon` (`data-panel-open:rotate-180`), `triggerHaptic("selection")`. |
| `button-group` | Attached or spaced horizontal/vertical `Button` groups (`rounded-s-none`/`rounded-e-none`, `-ms-px`), `ButtonGroupSeparator`, `ButtonGroupText` (`tabular-nums`). |
| `toolbar` | Base UI `Toolbar` (`glass`/`flat`/`plain`, horizontal/vertical) with roving keyboard focus, `ToolbarGroup`, `ToolbarButton` (`active`, `triggerHaptic("selection")`), `ToolbarSeparator`, `ToolbarLink`, `ToolbarInput`. |
| `scroll-area` | Base UI `ScrollArea` (`vertical`/`horizontal`/`both`), `overscroll-contain`, logical `end-0.5` Liquid Glass `ScrollBar` & `Thumb`. |
| `radio-group` | Base UI `RadioGroup` & `Radio` (`default`/`glass`, `sm`/`default`), `RadioGroupCard`, `triggerHaptic("selection")`, `pointer-coarse:before:min-h-11`. |
| `alert-dialog` | Base UI `AlertDialog` (`glass`/`flat`, `sm`/`default`), non-dismissable outside click, `AlertDialogAction`, `AlertDialogCancel`. |
| `choice-tile` | One of a few, shown as tiles on Base UI Radio: `ChoiceTileGroup` (`columns` 1–4) and `ChoiceTile` (`layout` `tile`/`row`, `media`, `label`, `description`, `meta`, `lockedLabel`). A locked choice stays selectable. For a short text-only choice use `toggle-group`. |
| `model-owner-logo` | The mark of the company behind a model, by the `model_owner` of the API. Decorative; `fallbackSrc` then `fallback` for an unknown owner, `animateArrival` for the one just chosen. A new owner needs an SVG in `src/assets/model-owners` and a row in `lib/model-owner-logos.ts`. |
| `media-frame` | The one frame for a photo or video: `status` (`ready`/`loading`/`empty`/`error`), reserved `ratio`, `fit`, `selected`, and `MediaFrameActions` (`top`/`bottom`) for `clear` buttons over the media. |
| `upload-tile` | `UploadTile` (`icon`/`tile`/`wide`) asks for a file; `UploadItem` shows one (`ready`/`uploading`/`error`) with remove and retry. Choosing and uploading stay in the app. |
| `empty-state` | Why there is nothing here and what to do next: `icon`, `tone`, `title`, `description`, `action`, `size`. |
| `page-header` | The top of every page: its one `h1`, `icon` with the `hue` of the area, `description`, `actions`. `insetStart` leaves room for the floating back button. Do not hand-write a page title. |
| `otp-field` | A one-time code on Base UI OTP Field, one box per digit, always left to right; `slotLabel` names the boxes. |
| `field` | Base UI Field: `Field`, `FieldLabel`, `FieldControl` (`render`), `FieldDescription`, `FieldError`. The form library stays in the app. |
| `direction-provider` | Direction context for synchronous RTL and LTR subtrees. |

## 4. Icons
- Use `@animateicons/react/lucide` with Lucide `XIcon` names (`XIcon`, `CheckIcon`, `ChevronLeftIcon`, `EllipsisVerticalIcon`). Do not use inline SVG for UI icons.
- Decorative icons get `aria-hidden`. Size comes from the parent (`[&_svg]:size-4` in buttons/inputs) or `size={...}` / `size-*` class. Glyph minimum is `size-4` (16px) for icons that are a control on their own; `size-3` only for marks sized to caption text (badge, chip, link, checkbox mark).
- Directional icons (chevrons, arrows) mirror in RTL with `rtl:rotate-180` (or `rtl:-scale-x-100` for asymmetric icons).

## 5. Motion

`packages/ui/MOTION.md` is the full standard; read it before adding any movement. The essentials:

- **What moves:** only `transform`, `translate` and `opacity`. Never animate blur, `backdrop-filter`, shadow, size or layout.
- **How:** CSS transitions driven by Base UI's `data-starting-style` and `data-ending-style`, not keyframes, so motion can be interrupted.
- **Utilities:** `motion-fade` (scrims), `motion-pop` (menus, popovers, tooltips, dialogs, scaling from `--transform-origin`), `motion-sheet` (edge slide with a spring, drag-aware), `pressable` (scales to 97% on tap), `focus-ring` (outline).
- **Duration tokens:** tap 100ms, press 150ms, exit 160ms, enter 260ms, sheet 320ms, page 380ms. Easings are `--ease-enter`, `--ease-exit` and `--ease-spring`. Exits are always faster than entries.
- **Pages:** React Router `viewTransition`, or `withViewTransition()` from `@perpix/ui/lib/view-transition`.
- **Libraries:** no extra animation library in `packages/ui` (no GSAP, Animate UI or react-spring); `@animateicons/react/lucide` is the only exception for icon micro-animations. GSAP lives only in the canvas studio, for seekable timelines.
- **Reduced motion:** a short fade remains. Controls work from the first frame, and every gesture has a button or Escape equivalent.

## 6. Mobile-first and the native-app feel

The product is mobile-first and must feel like a native app, not a website. Design every screen at 390px first. Desktop is an enlargement of the phone layout, never the other way round.

### 6.1 Base behaviour (already global in `src/styles/native.css`)
- No tap highlight, no double-tap zoom delay (`touch-action: manipulation`), and no long-press text selection or preview on controls.
- No rubber-band bounce or pull-to-refresh on the whole document (`overscroll-behavior: none`).
- Inputs are at least 16px on touch screens, so iOS never zooms in.
- Do not undo these in components. Readable content (article text, captions, prompts) stays selectable; add `select-text` where needed.

### 6.2 Layout like an app
- **Shell:** use `h-dvh` / `min-h-dvh`, never `100vh`.
  - The page is a fixed shell: floating top bar, a content area that scrolls, and a bottom tab bar.
  - Only the content scrolls; the bars stay in place.
- **Safe areas:** every edge bar pads with `env(safe-area-inset-*)`.
- **Primary navigation:**
  - Phones: a bottom tab bar (3–5 tabs, icon plus a short label, active icon `weight="fill"`).
  - `lg:` and up: a sidebar.
  - Never use a hamburger menu as the main navigation on phones.
- **Actions:**
  - Primary actions sit within thumb reach (bottom half, or a floating button above the tab bar), not in the top corners.
  - Destructive confirmations are bottom sheets on phones.
- **Overlays on phones:** menus, pickers and forms open as bottom sheets (`Sheet side="bottom"`) and as popovers or dialogs from `md:` up.
- **Titles:** large page titles (`text-large-title`) at the top of a screen. A compact title can stay pinned in the top bar while scrolling.

### 6.3 Touch and response
- **Tap targets:** at least 40px on `pointer-coarse`, handled inside the component. Apps never hand-size targets.
- **Visible response:** every tap responds within 100ms. Use `pressable` on buttons, rows and cards; `active:` states, not `hover:`, carry the feedback.
- **Hover:** never required. Anything shown on hover must also be reachable by tap.
- **Gestures (always with a button equivalent):**
  - Swipe down closes a bottom sheet.
  - Horizontal swipe is for carousels only, using `scroll-snap`.
- **Scrolling:**
  - Scroll containers use `overscroll-contain`.
  - Horizontal lists scroll natively with momentum and snap; no JavaScript scroll libraries.
  - Gesture areas use `touch-none`.
- **Keyboard on phones:** set `inputMode`, `enterKeyHint` and `autoComplete` on every input. Keep the focused field and its submit button visible above the keyboard.

### 6.4 Perceived speed
- **Loading:** show skeletons in the real layout, not centered spinners. A spinner is only allowed inside a button that is busy.
- **Updates:** optimistic. Update the UI at once and roll back on error with a toast.
- **Navigation:** routes change with a View Transition (§5). Keep tab screens mounted so switching tabs is instant and keeps the scroll position.
- **Content shift:** images and media reserve their aspect ratio; no layout shift when data arrives.

### 6.5 App chrome (set once per app, in the app's `index.html`)
- **Viewport:** `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, so safe areas work.
- **Status bar:** `<meta name="theme-color">` for light and dark, so the bar matches the app.
- **PWA:** `display: standalone` in the manifest, with `apple-mobile-web-app-capable`.

## 7. Accessibility (required, not optional)
- **Keyboard:** everything works by keyboard. Focus is visible through `focus-ring`, which survives forced colours. Do not use `outline-none` without `focus-ring`.
- **Names and semantics:** every control has an accessible name. Dialogs and sheets have a `Title` (visually hidden is allowed) and, ideally, a `Description`.
- **Contrast:** text on glass is at least 4.5:1 (3:1 for large text, icons, and interactive UI boundaries/tracks/thumbs per WCAG 1.4.11). Measure over the real backdrop (`mesh`, `photo`, `plain`) in both light and dark with `better-colors`, and ensure `disabled` states and dark-mode `bg-night` surfaces (`dark:border-glass-edge-light`) do not disappear into the backdrop.
- **State:** never shown only through colour. Use weight, icon fill or text as well.
- **Direction:** RTL is the default locale direction. Check every component in both `dir="rtl"` and `dir="ltr"`.

## 8. Definition of done
1. **Story:** a story in `apps/storybook/stories/<name>.stories.tsx` using `@storybook/react-vite` (`Meta`, `StoryObj`, `satisfies Meta<typeof X>`) with `title: "Components/<Name>"`, `argTypes` for all variants/states, and a centered decorator (`min-h-[70vh] p-inset-lg`). `.storybook/preview.tsx` already provides global toolbar controls for `theme` (`light`/`dark`), `backdrop` (`mesh`/`photo`/`plain`), `direction` (`rtl`/`ltr`), and mobile viewports (`390px` baseline)—do not wrap stories in a duplicate `DirectionProvider` or hardcoded theme wrapper. Cover every variant and state (`Playground`/`Default`, `AllVariants`, `disabled`, `loading`, `error`, `open`).
2. **Visual:** checked at `390px` mobile baseline and desktop across light/dark, `rtl`/`ltr`, and all 3 backdrops.
3. **Reviews:** `better-accessibility` for keyboard and names; `better-colors` for measured contrast; `animate` if the change moves anything; `perpix-responsive-qa` when an app screen changes.
4. **Tests:** register new components in `packages/ui/test/components-audit.test.mjs` (`REQUIRED_COMPONENTS`) and add behavioural assertions using `node:test` + `node:assert/strict` (selecting by role, text, or `data-slot`, never styling classes).
5. **Checks:** `pnpm --filter @perpix/ui typecheck`, `pnpm --filter @perpix/ui test`, `pnpm --filter perpix-storybook typecheck` pass. Then run `graphify update .`.

## Related skills
- **Surfaces and polish:** `better-ui`
- **Layout and text:** `better-layout`, `better-typography`, `better-writing`
- **Motion:** `animate`
- **Canvas studio only:** `gsap-web`
- **React structure:** `vercel-composition-patterns` (compound components, prop design, React 19), which matches §3
- **React performance:** `vercel-react-best-practices`. Ignore its Next.js-only rules (RSC, `next/*`, server actions); this is a Vite SPA
- **Accessibility audit:** `accessibility` (WCAG 2.2 checklist) with `better-accessibility`
- **Final UI review:** `web-design-guidelines`
- **Mobile QA:** `perpix-responsive-qa`

## Precedence

This skill wins over generic skills whenever they disagree. Known conflicts:
- `animate` and `better-ui` suggest the Motion library and springs in JavaScript. Use CSS only (§5).
- `better-ui` uses `scale(0.96)` on press. Use `pressable` (0.97).
- `vercel-composition-patterns` and `web-design-guidelines` may show Radix or shadcn code. Keep the patterns, but build on Base UI (§3).
- `gsap-web` covers scroll storytelling, Lenis and ScrollTrigger. In PerPix, GSAP is only for studio timelines and existing app animations. Never use smooth-scroll libraries: they break the native scroll feel (§6).
