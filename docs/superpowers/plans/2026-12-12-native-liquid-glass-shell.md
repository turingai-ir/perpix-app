# Native Liquid-Glass Shell + UI Kit Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the app shell (header, sidebar, mobile nav, dashboard) feel like a native app in Liquid Glass, first by cleaning and lightening `packages/ui`, so weak phones stay smooth.

**Architecture:** Three layers, in this order. (1) `packages/ui`: remove dead code, fix the rules the audit enforces, and add a single *glass performance tier* that every glass surface and the fluid backdrop obey. (2) App shell: floating glass capsule header, floating bottom nav (mobile), floating icon rail (desktop), all built from kit components. (3) Dashboard mobile pass. Each layer ships and is verified before the next starts.

**Tech Stack:** pnpm + Vite+ (`vp`), React, Tailwind (utilities in `packages/ui/src/styles/theme.css`), Base UI, Vitest (`vite-plus/test`), Playwright (`apps/app/pw.local.config.ts`).

**Spec:** this document plus the research notes below (no separate design doc; user said "write the plan first").

## Research notes (what the plan is built on)

- **Apple Liquid Glass (WWDC25 session 284, iOS 26 overview):** nav bars and toolbars are transparent and *float above content*; toolbar buttons are grouped, each group shares one glass background; the iPhone tab bar floats and can minimise on scroll-down; iPad sidebars float as glass with vibrant content running underneath. Source: https://developer.apple.com/videos/play/wwdc2025/284/ and https://developer.apple.com/documentation/technologyoverviews/liquid-glass. (Only overview pages and session notes were read; the normative HIG pages were not opened. Task 0 re-checks them.)
- **Blur cost (bug trackers, web.dev, blog posts; anecdotal, no controlled benchmark):** keep radius ~8–16px, limit simultaneous blurred elements, never animate blur over large areas, reduce blur on touch, give a solid fallback. Scrolling lag with `backdrop-filter` over moving content is reported on Firefox Android and on older Mali GPUs. Sources: https://bugzilla.mozilla.org/show_bug.cgi?id=1732817, https://bugzilla.mozilla.org/show_bug.cgi?id=1891831, https://web.dev/articles/backdrop-filter. **Consequence: measure on a throttled device; do not trust rules of thumb.**
- **Native-feel web guidance (web.dev PWA app-design, OpenReplay, Smashing):** `viewport-fit=cover` + `env(safe-area-inset-*)`, `overscroll-behavior: contain` on inner scrollers, 44×44 CSS px touch targets, bottom nav with 3–5 icon+label tabs. Sources: https://web.dev/learn/pwa/app-design, https://blog.openreplay.com/5-mobile-web-papercuts-fixes/. `packages/ui/src/styles/native.css` already covers part of this.

## What the repo audit found (facts, not guesses)

- `packages/ui/src/components`: 40+ files, ~10.7k lines. Largest: `table.tsx` 950, `chart.tsx` 642, `toast.tsx` 506, `chip.tsx` 496, `bottom-navigation.tsx` 490.
- Many kit components have **one or zero** importers in `apps/*`: alert-dialog, breadcrumb, chart, context-menu, direction-provider, divider, menubar, number-field, popover, select, table, tooltip (1 each). Candidates for removal or "keep, but justify".
- `apps/app/src/shared/ui/` holds a **parallel set of ~28 components** (button, dialog, sheet, select, …) that import `@/shared/lib/utils`, not `@perpix/ui`. Two design systems exist; this is the main source of inconsistent glass.
- 31 app files and 33 kit files use `glass`, `glass-tinted` or `glass-brand`. Each one that has `backdrop-filter` is a blur layer.
- Glass utilities (`theme.css:202-330`): `glass-flat` (no blur), `glass` (blur 20px / 12px on `pointer: coarse`, saturate 135%), `glass-tinted`, `glass-brand`, `glass-outline`. Reduced-transparency / high-contrast / forced-colors already fall back to solid.
- `FluidBackdrop` (WebGL) renders at scale 0.75, DPR ≤ 1.5, and pauses off-screen; it has no low-end tier yet.
- Infinite CSS animations exist in `theme.css` (`shimmer`, `float`, `ambient-field` 18s, `electric-flash`); each must be confirmed to be transform/opacity only and off-screen-paused.
- Shell: header = `HEADER_SURFACE_CLASS` full-width bar (`app-layout.tsx:41`), desktop sidebar = 17-file tree under `components/sidebar/`, mobile = `AppTopBar` + `MobileBottomNav` + `Sheet`. Fixed `FluidBackdrop` now sits under the sidebar (commit `68a8239c`).

## Priorities (user decision, 2026-12-12)

1. **Performance on weak phones is the top requirement; the best mobile experience is the goal.** Every task is designed phone-first (390×844, coarse pointer, 4–6× CPU slowdown) and desktop is derived from it, not the reverse.
2. **Hard gates.** A task that raises long tasks, lowers scroll fps below the Task 0 baseline, or adds a blur layer beyond the budget is not done. Task 0 numbers are recorded before any change and re-measured after each phase.
3. **Execution order is performance-first:** Task 0 → Task 3 (tiers) → Task 4 (rules) → Task 1 → Task 2 → Tasks 7, 5, 6 (mobile shell before desktop rail) → Task 8 → Task 9.
4. **Execution method: native** (one session, then one independent review of the whole branch). Tasks share interfaces (`PerfTier`, `FloatingBar`), so per-task subagents would mostly pay context cost.
5. Mobile defaults: `balanced` tier on every coarse pointer; `low` tier gets zero blur and a static backdrop; the fluid WebGL backdrop never runs on `low`, and on `balanced` runs at 30 fps, half resolution, and only while visible.

## Global Constraints

- No dependency installs/upgrades/removals (AGENTS.md).
- No `any`, no `text-[..px]`, `rounded-[..]`, `#hex`, `transition-all`; semantic tokens only; logical (RTL-safe) spacing; 0.25rem grid.
- Never hand-write `backdrop-blur` or `bg-white/xx` in components; glass comes only from the `glass*` utilities.
- Cross-feature imports go through the feature's `index.ts`; never import across `apps/*`.
- UI motion is CSS-only (`packages/ui/MOTION.md`); respect `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`.
- **Performance budget (new, enforced by Task 3):** at most **3 simultaneously visible `backdrop-filter` surfaces** on mobile (header capsule, bottom nav, one open overlay); **0 on the `low` tier**; blur radius ≤ 12px on touch; no blur inside scrolling lists or cards.
- Do not run `vp fmt` on folders (it reformats unrelated files); format only touched files.
- Do not commit/push until the user says so.

## Review Focus

- Weak phone (4× CPU slowdown, 2 GB RAM): scrolling the dashboard must not drop below ~50 fps; the backdrop must go static, not janky.
- `backdrop-filter` unsupported (older Android WebView): every glass surface needs a readable solid fallback in dark and light.
- Reduced transparency / high contrast: header, rail and bottom nav stay legible and operable.
- RTL: floating rail and capsule mirror correctly; sheet slides from the right in `dir="rtl"`.
- Keyboard + screen reader: closed rail/sheet is `inert`; `aria-current` on the active destination; focus returns to the trigger on close; every icon-only control has an accessible name.
- Notch / home indicator: bottom nav and top capsule respect `env(safe-area-inset-*)`; content is not covered by the floating bars (scroll padding matches bar height).

---

## Phase 0: Baseline

### Task 0: Capture baseline and re-read the normative guidance

**Files:**
- Create: `apps/app/src/features/app-layout/_tests/support/perf-probe.ts`
- Create: `docs/superpowers/plans/2026-12-12-baseline.md` (notes only)

**Interfaces:**
- Produces: `measureScroll(page: Page, opts: { cpuSlowdown: number; durationMs: number }): Promise<{ fps: number; longTasks: number }>` using CDP `Emulation.setCPUThrottlingRate` and a `requestAnimationFrame` counter + `PerformanceObserver("longtask")`.

- [ ] **Step 1:** Write `perf-probe.ts` with `measureScroll`.
- [ ] **Step 2:** Run it on the current dashboard at 390×844, slowdown 4 and 6, three runs each; record median fps and long-task count in the baseline doc.
- [ ] **Step 3:** Count live blur layers on the current dashboard: `document.querySelectorAll("*")` filtered by `getComputedStyle(el).backdropFilter !== "none"`; record the number per viewport (390 and 1440).
- [ ] **Step 4:** Open Apple's HIG pages for Toolbars, Tab bars, Sidebars, Materials; add the normative rules actually used (floating, grouping, minimise-on-scroll, min target size) to the baseline doc.
- [ ] **Step 5:** Commit the probe and notes.

**Verify:** baseline doc contains fps/long-task numbers and the blur-layer count for both viewports.

---

## Phase 1: Refactor `packages/ui`

### Task 1: Inventory and remove dead kit code

**Files:**
- Create: `docs/superpowers/plans/2026-12-12-ui-inventory.md`
- Modify/Delete: `packages/ui/src/components/*` per inventory; `packages/ui/test/components-audit.test.mjs` (`REQUIRED_COMPONENTS` list)

**Interfaces:**
- Produces: a table `component | importers in apps | importers in kit | stories | decision (keep/remove/merge)`.

- [ ] **Step 1:** Generate the table with a grep script over `apps/*`, `packages/*` (import specifier `@perpix/ui/components/<name>`); include Storybook stories as importers of kind "story".
- [ ] **Step 2:** For each component with 0 app importers, decide remove or keep. Rule: **keep only if a planned screen in Phases 2–3 uses it**; otherwise remove.
- [ ] **Step 3:** Delete removed components and their stories; update `REQUIRED_COMPONENTS` in the audit test accordingly.
- [ ] **Step 4:** Run `pnpm --filter @perpix/ui typecheck` and `pnpm exec vp test run` in `packages/ui`. Expected: pass (the `browser-render` file fails on missing `@playwright/test`; pre-existing).
- [ ] **Step 5:** Commit `refactor(ui): remove unused components`.

### Task 2: Resolve the duplicate `apps/app/src/shared/ui` set

**Files:**
- Modify: `apps/app/src/shared/ui/*` and their importers
- Create: `docs/superpowers/plans/2026-12-12-shared-ui-map.md`

**Interfaces:**
- Consumes: Task 1 inventory.
- Produces: for each of the ~28 `shared/ui` files, a decision: *re-export the kit component* (`export { Button } from "@perpix/ui/components/button"`), *keep (app-only, e.g. `form`, `command`, `input-otp`, `sonner`)*, or *delete*.

- [ ] **Step 1:** Diff each `shared/ui/<x>.tsx` against `packages/ui/src/components/<x>.tsx` (variants, props, classes); write the map.
- [ ] **Step 2:** For components whose API is a superset in the kit, replace the app file with a re-export. One component per commit; run the app typecheck after each.
- [ ] **Step 3:** For components where the app file has behaviour the kit lacks, move that behaviour into the kit first (test in `packages/ui/test`), then re-export.
- [ ] **Step 4:** Run `pnpm --filter ./apps/app typecheck` and the dashboard + studio Playwright specs that exist (`home-dashboard`, `studio-background`). Expected: pass.

**Scope guard:** stop and report if more than ~8 components diverge materially; propose splitting into a separate plan.

### Task 3 (REVISED, done): Glass performance, built on the existing `data-fx` tier

> Discovery while implementing: the app already has a visual-quality system (`apps/app/src/shared/lib/visual-quality`: `<html data-fx="full|lite">`, hardware detection, `?fx=` override, scroll-jank auto-downgrade). A second tier system was NOT added. Instead the kit now obeys the existing one:
> - `glass`, `glass-outline`, `glass-subtle` drop `backdrop-filter` under `[data-fx="lite"]` (test: `packages/ui/test/lite-tier.test.mjs`).
> - `FluidBackdrop` shows the still mesh under `lite`, stops live if the tier drops later, and on coarse pointers draws at 0.5 scale, DPR 1, 30 fps.
> - `Button` and `Badge` never blur (small controls); tab lists use `glass-flat`. Mobile dashboard blur layers: 11 → 2.
> The original Task 3 text below is superseded; keep only Step 6 (infinite-animation audit) as still open.

### Task 3 (original, superseded): Glass performance tiers

**Files:**
- Create: `packages/ui/src/lib/perf-tier.ts`
- Create: `packages/ui/src/hooks/use-perf-tier.ts`
- Modify: `packages/ui/src/styles/tokens.css`, `packages/ui/src/styles/theme.css` (glass utilities)
- Modify: `packages/ui/src/hooks/use-fluid-backdrop.ts`, `packages/ui/src/components/fluid-backdrop.tsx`
- Test: `packages/ui/test/perf-tier.test.mjs`

**Interfaces:**
- Produces: `type PerfTier = "high" | "balanced" | "low"`; `detectPerfTier(env: { deviceMemory?: number; hardwareConcurrency?: number; saveData?: boolean; reducedMotion: boolean; reducedTransparency: boolean }): PerfTier`; `usePerfTier(): PerfTier`; the tier is written as `data-perf="<tier>"` on `<html>`.
- Rules: `low` if `saveData`, or `deviceMemory ≤ 2`, or `hardwareConcurrency ≤ 4`, or `reducedTransparency`; `balanced` if coarse pointer and not low; otherwise `high`. A user override in `localStorage` (`perpix.perf`) wins. (Thresholds are starting points; Task 0 numbers may change them.)

- [ ] **Step 1: Write failing tests** for `detectPerfTier`: `{deviceMemory: 2}` → `low`; `{saveData: true}` → `low`; `{reducedTransparency: true}` → `low`; coarse pointer, memory 8, cores 8 → `balanced`; desktop → `high`; override wins.
- [ ] **Step 2:** Run them; expect FAIL (module missing).
- [ ] **Step 3:** Implement `perf-tier.ts` and `usePerfTier`; set `document.documentElement.dataset.perf` once on app start.
- [ ] **Step 4:** In `theme.css`, make `glass`, `glass-tinted`, `glass-brand` obey the tier: `high` blur 20px, `balanced` blur 12px / saturate 120%, `low` no `backdrop-filter` and a slightly higher-opacity solid `--liquid-fill` so legibility is preserved. All through tokens (`--glass-blur`, `--glass-saturate`, new `--liquid-fill-low`), not new classes.
- [ ] **Step 5:** `FluidBackdrop` per tier: `high` render scale 0.75 / DPR ≤ 1.5; `balanced` 0.5 / DPR ≤ 1 / 30 fps cap; `low` no WebGL at all, the static `backdrop-mesh` (already the fallback). Pause when the tab is hidden or the backdrop is off-screen (already present; add a test via a pure `frameInterval(tier)` helper).
- [ ] **Step 6:** Audit infinite animations in `theme.css`: each must animate only `transform`/`opacity`, and be disabled when `data-perf="low"` or under reduced motion. Remove any that do not meet this.
- [ ] **Step 7:** Run `packages/ui` tests and typecheck; add the new test to the audit's discovery if needed.
- [ ] **Step 8:** Commit `feat(ui): glass performance tiers`.

### Task 4: Fix and extend the rules the audit enforces

**Files:**
- Modify: `packages/ui/test/components-audit.test.mjs`
- Modify: `AGENTS.md`, `.agents/skills/perpix-ui-kit/*` (the rules text)

**Interfaces:**
- Produces new audit assertions (each as its own `test(...)`):
  - no `backdrop-filter`/`backdrop-blur` outside `theme.css` glass utilities;
  - no `glass` (blurred) class inside a scrolling list item or a `Card` (use `glass-flat`); applied via a source scan of `card.tsx`, `table.tsx`, `chip.tsx`;
  - every `@keyframes` used by an infinite animation touches only `transform`/`opacity`;
  - every icon-only `Button` usage in kit stories carries `aria-label`;
  - pointer-coarse targets ≥ 44px for `Button`, `Toggle`, `Tabs` triggers, `BottomNavigation` items.

- [ ] **Step 1:** Write the new tests; run; expect failures that list real violations.
- [ ] **Step 2:** Fix each violation (or, if a rule is wrong, change the rule and say why in the commit).
- [ ] **Step 3:** Update the rules text in `AGENTS.md` and the ui-kit skill: add the performance budget and tier rule from Global Constraints.
- [ ] **Step 4:** Run `pnpm exec vp test run` in `packages/ui`; expect pass.
- [ ] **Step 5:** Commit `chore(ui): enforce glass budget and touch-target rules`.

---

## Phase 2: Shell, built from the kit

### Task 5: Floating glass capsule header

**Files:**
- Create: `packages/ui/src/components/floating-bar.tsx` (shared by header capsule and bottom nav)
- Modify: `apps/app/src/features/app-layout/components/app-layout.tsx`, `app-top-bar.tsx`, `header-slogan.tsx`
- Test: `apps/app/src/features/app-layout/_tests/shell.spec.ts`

**Interfaces:**
- Produces: `FloatingBar({ position: "top" | "bottom"; className?; children })` — `fixed`, inset from the edges by `--sat`/`--sab` plus 0.5rem, `glass`, `rounded-full`, content-sized; the page reserves matching scroll padding via a CSS variable `--shell-bar-h`.

- [ ] **Step 1:** Write failing spec: at 390 and 1440 the header is not full-width (its bounding width < viewport − 2×margin), has role `banner`, shows menu button, token balance, avatar; no element in it is under 44px tall on a coarse pointer.
- [ ] **Step 2:** Implement `FloatingBar`; replace `HEADER_SURFACE_CLASS` bar with a capsule. Group controls in one glass (per Apple: one glass per control group). Remove the slogan from the header (user decision pending; default: remove, move to the dashboard greeting).
- [ ] **Step 3:** Add `scroll-padding-top` / top padding equal to `--shell-bar-h` so content is never hidden under it.
- [ ] **Step 4:** Run the spec and screenshots (dark/light × 390/1440). Expected: pass; capsule floats over the fluid backdrop.
- [ ] **Step 5:** Commit.

### Task 6: Desktop floating icon rail (replaces the 17-file sidebar tree)

**Files:**
- Modify/Create: `apps/app/src/features/app-layout/components/sidebar/*` (collapse to: `rail.tsx`, `rail-item.tsx`, `rail-account.tsx`, `index.tsx`)
- Move: wallet + plan content into the profile popover (`rail-account.tsx`)
- Test: `shell.spec.ts`

**Interfaces:**
- Consumes: `FloatingBar` (position `"start"` variant added in this task: `position: "top" | "bottom" | "start"`).
- Produces: `Rail({ items: RailItem[]; open: boolean; onOpenChange(open: boolean): void })` where `RailItem = { to: string; label: string; icon: ReactNode }`.

- [ ] **Step 1:** Write failing spec: rail shows Home, Image, Video, Studio, Gallery as icon + short label; `aria-current="page"` on the active one; closed rail has `inert`; Tab order reaches every item; wallet charge and plan are reachable from the account popover in ≤ 2 interactions.
- [ ] **Step 2:** Implement the rail: floating, inset from the edge, one glass surface, items are flat (no nested blur). Expands on hover/focus on desktop to show labels (CSS only, transform/opacity).
- [ ] **Step 3:** Delete the now-unused sidebar files after confirming no importers (`grep`), including history if it is not surfaced elsewhere (**ask the user** before deleting history; it is functionality, not chrome).
- [ ] **Step 4:** Run spec, typecheck, screenshots dark/light × 1440.
- [ ] **Step 5:** Commit.

### Task 7: Mobile: floating bottom nav and a lighter menu sheet

**Files:**
- Modify: `apps/app/src/features/app-layout/components/mobile-bottom-nav.tsx`, `app-top-bar.tsx`
- Modify: `packages/ui/src/components/bottom-navigation.tsx` (shrink 490 lines: remove unused variants found in Task 1)
- Test: `shell.spec.ts` (mobile project)

**Interfaces:**
- Consumes: `FloatingBar({ position: "bottom" })`.

- [ ] **Step 1:** Write failing spec: at 390×844 the bottom nav is a floating capsule with 4–5 tabs (icon + label), each ≥ 44×44, respects `safe-area-inset-bottom`; scrolling down minimises labels (opt-in via `data-minimized`, CSS transform only), scrolling up restores; the "منو" sheet opens, traps focus, closes on Escape and returns focus to the trigger.
- [ ] **Step 2:** Implement; the sheet keeps `glass` (one overlay surface) but the page under it is not re-blurred (no second blur layer while open: header and nav drop to `glass-flat` via `data-overlay-open` on `<html>`).
- [ ] **Step 3:** Run spec + `measureScroll` at slowdown 4. Expected: blur layers ≤ 3, fps ≥ baseline.
- [ ] **Step 4:** Commit.

---

## Phase 3: Dashboard mobile pass

### Task 8: Dashboard on phones

**Files:**
- Modify: `apps/app/src/features/dashboard/components/*` (page, tiles, recent outputs)
- Test: `apps/app/src/features/dashboard/_tests/home-dashboard.spec.ts`

- [ ] **Step 1:** Write failing spec (390×844): first screen shows the three create tiles and "continue where you were" without horizontal scroll; no tile is under 44px; tiles use `glass-flat` (no blur); recent-output cards lazy-load media (`loading="lazy"`, `decoding="async"`) and have a fixed aspect ratio (no layout shift).
- [ ] **Step 2:** Implement; remove any per-card blur and any persistent animation; keep the single fixed `FluidBackdrop`.
- [ ] **Step 3:** Run `measureScroll` at slowdown 4 and 6; compare with the Task 0 baseline. Expected: fps ≥ baseline, long tasks ≤ baseline.
- [ ] **Step 4:** Commit.

---

## Phase 4: Verification

### Task 9: Cross-theme, cross-tier, cross-device pass

- [ ] **Step 1:** Screenshots: {dark, light} × {390, 768, 1440} × {tier high, low} (set `localStorage["perpix.perf"]`), for dashboard and studio. Review each for legibility and obscured content.
- [ ] **Step 2:** Emulate `prefers-reduced-transparency`, `prefers-contrast: more`, `prefers-reduced-motion`; confirm every bar stays readable and operable.
- [ ] **Step 3:** RTL check (the app is RTL by default; also run one LTR pass to catch hard-coded sides).
- [ ] **Step 4:** Re-run `measureScroll` and the blur-layer count; fill a before/after table in the baseline doc.
- [ ] **Step 5:** `pnpm --filter ./apps/app typecheck`, `pnpm lint` on touched files, `packages/ui` tests, targeted Playwright specs. Report anything not run.
- [ ] **Step 6:** Real-device check is **not automatable here**: list it as a manual step for the user (one low-end Android, one iPhone, installed as PWA).

---

## Open decisions for the user

1. Remove the slogan «پرپیکس می‌تونه!» from the header? (default: yes, move into the dashboard greeting)
2. Sidebar **history** (recent chats/projects): keep it somewhere (profile popover or Gallery), or drop it? (default: keep, move; will ask before deleting)
3. Desktop rail: icon-only that expands on hover (default) vs. always-labelled narrow rail.
4. Kit components with 0–1 importers: remove by default per Task 1 rule; confirm after seeing the inventory table.
5. Performance tier thresholds: accept starting values, tune after Task 0 numbers.

## Self-review

- **Spec coverage:** research (notes + Task 0), clean/refactor kit (Tasks 1–2), rules (Task 4), lightness on weak phones (Task 3 + budget + Tasks 7–9), header/sidebar/dashboard native feel (Tasks 5–8), mobile focus (Tasks 7–9), liquid glass kept (Tasks 3, 5–7).
- **Types:** `PerfTier`, `detectPerfTier`, `FloatingBar` (`"top" | "bottom" | "start"`), `Rail`/`RailItem` are defined once and reused consistently.
- **Proportion:** tasks give interfaces, test assertions and commands; bodies are left to the implementer.
