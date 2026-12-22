# Admin Panel Responsive Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate horizontal overflow, broken mobile/tablet navigation, unscrollable dialogs, invisible scroll cues, undersized touch targets, and RTL/physical-CSS inconsistencies across all `apps/admin` screens at 375px, 768px, 1024px, and 1440px.

**Architecture:** Fix root-cause shared primitives first (`AdminLayout`, `Dialog`, `Button`/`Input`/`Select`, `DataTable`, `DetailPageLayout`, `SearchInput`, `CopyableUuid`, `ActiveEntityFilterBanner`), then systematically fix high-severity page bugs (non-wrapping filter bars that overflow even at 1440px, fixed-width caption preview, unlabeled mobile tier rows, unbreakable UUIDs, `grid-cols` mismatches, and physical directional classes). All changes stay scoped to `apps/admin` without changing API contracts, state logic, or installing new dependencies.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, `@base-ui/react`, `@perpix/ui` (`SelectField`, `Checkbox`, `Sheet` / `ScrollArea`), Vite+ (`vp`), React Router.

**Spec:** User request (review `apps/admin` responsiveness thoroughly and write a concrete implementation plan) + `perpix-ui-kit` / `better-layout` / `perpix-responsive-qa` standards.

## Audit Summary (Static Source Review)

> Browser visual verification status: **Not verified yet** (no Playwright config exists in `apps/admin`; `apps/app/playwright.config.ts` covers only the user app). All findings below come from inspecting all ~52 TSX feature components plus `apps/admin/src/components/*`, `apps/admin/src/lib/table.ts`, and `packages/ui/src/styles/native.css`.

### Root-Cause Findings by Severity

| Severity | Location | Before | After | Why |
| --- | --- | --- | --- | --- |
| `HIGH` | `apps/admin/src/features/admin/components/admin-layout.tsx:249-396` | Mobile toggle renders `<aside>` inline above `<Outlet />` (`open ? "flex" : "hidden"`), pushing content down with no overlay, backdrop, Escape dismissal, max-height scroll, or safe-area padding; uses `min-h-svh`, `border-l`, `backdrop-blur-sm`, `text-xs` search input | Use a real edge `Sheet` (or fixed slide-over overlay drawer with scrim, Escape/focus trap, `dvh`, `overflow-y-auto`, safe-area insets) on `< lg`, `min-h-dvh`, `lg:border-e`, `pointer-coarse:text-base` search input, and `glass` mobile header (`px-4 pt-safe pb-3`) | Mobile nav currently dumps 20+ links inline in document flow and blocks access to page content |
| `HIGH` | `apps/admin/src/components/ui/dialog.tsx:31-47` | `DialogPopup` has no `max-h` or scroll container, outer wrapper is non-scrollable `flex items-center justify-center p-4`, close button uses physical `left-4` and tiny `p-1` hit area, uses `transition-all` and `text-right` | Add `max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain` (plus `p-4 sm:p-6` and outer `p-3 sm:p-4`), logical `end-4 top-4` close button with `pointer-coarse:min-h-10 pointer-coarse:min-w-10`, replace `transition-all` with `transition-[opacity,transform]` and `text-start` | Tall dialogs (`AiProviderFormDialog`, `AiModelProviderLinkDialog`, `FileEditDialog`, etc.) clip header/footer off-screen with zero scroll |
| `HIGH` | `apps/admin/src/features/ai/components/providers/ai-provider-form-dialog.tsx:551` & `apps/admin/src/features/ai/components/models/ai-model-provider-link-dialog.tsx:130` | `<DialogContent className="max-w-lg">` / `max-w-md` with no height cap or scroll, while holding up to 20 key rows or a 16-row JSON `<details>` editor | Inherit scroll/height cap from fixed `DialogPopup`, add `max-h-[90dvh] overflow-y-auto` | Editing multi-key providers or mode JSON breaks even on desktop laptops |
| `HIGH` | `apps/admin/src/features/ai/components/gateway/ai-gateway-requests-list-page.tsx:276`, `ai-models-list-page.tsx:349`, `ai-tasks-list-page.tsx:270`, `files-list-page.tsx:436`, `sessions-list-page.tsx:286`, `api-tokens-list-page.tsx:302`, `ai-providers-list-page.tsx:231`, `audit-events-list-page.tsx:221` | `flex flex-col ... sm:flex-row sm:items-center` with **no `flex-wrap`** and fixed `sm:w-72`/`sm:w-48`/`sm:w-44` children (Gateway bar totals ~1,288px, Models bar ~1,104px) | Replace with responsive CSS Grid (`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4` or `flex-wrap` with `min-w-0 flex-1` + `sm:w-auto`), keeping Reset cleanly aligned | Overflows horizontally off tablet (`768px`), laptop (`1024px`), and even desktop (`1440px` with sidebar = 1,104px content width) |
| `HIGH` | `apps/admin/src/features/studio/components/caption-template-editor.tsx:56-60,68-73,108-115,496-505` | `landscape: { width: 480, height: 270 }` rendered via inline `style={{ width: size.width }}` inside a 295px mobile dialog; `Field` has no `flex-wrap`; `Slider` uses fixed `w-28` + `w-10` | Wrap preview canvas in a responsive container (`w-full max-w-[270px]` / `max-w-[480px]` with `aspect-[9/16]` / `aspect-[16/9]` and scaled canvas CSS `w-full h-auto`); make `Field` `flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between`; make `Slider` `w-full sm:w-auto` with `flex-1` range input | Switching to 16:9 immediately explodes dialog width on mobile; sliders/labels collide in every group |
| `HIGH` | `apps/admin/src/components/custom/data-table.tsx:212-286` & `packages/ui/src/styles/native.css:8-13` | `native.css` hides ALL scrollbars globally (`scrollbar-width: none`) while `Table`, `overview-page.tsx`, and tab bars rely on silent `overflow-x-auto` with zero scroll cue; pagination left cluster (`flex items-center gap-2` + `mr-3`) lacks `flex-wrap` and overflows 375px | Add subtle scroll-hint edge fade / shadow indicator (or subtle horizontal scrollbar opt-in class for dense admin tables) on `Table` container; add `flex-wrap` and replace `mr-3` with `ms-0 sm:ms-3` in pagination; add compact mobile padding `px-3 py-3 sm:px-6` | Users on phone/tablet/desktop cannot see that wide tables scroll horizontally; pagination wraps badly or clips at 375px |
| `HIGH` | `apps/admin/src/components/ui/input.tsx:12`, `select.tsx:12`, `login-page.tsx:61`, `sms-test-page.tsx:93`, `entity-link.tsx:140`, `admin-layout.tsx:297` | `text-sm` (14px) and `text-xs` (12px) in `@layer utilities` override `native.css`'s `:where(input, select, textarea)` `16px` rule in `@layer base` | Add `pointer-coarse:text-base` (and `pointer-coarse:h-10` / `min-h-10` touch height) on `Input`, `Select`, and standalone `<input>` elements | Triggers forced iOS Safari auto-zoom on every input focus and leaves undersized 36px/24px controls on touch devices |
| `HIGH` | `apps/admin/src/features/finance/components/wallet-detail-page.tsx:430`, `subscription-detail-page.tsx:268,304`, `ai-gateway-request-detail-page.tsx:99`, `ai-task-detail-page.tsx:184`, `ai-task-message-result-dialog.tsx:174`, `entity-link.tsx:85`, `detail-page-layout.tsx:107` | Full 36-char monospace UUIDs rendered inside non-wrapping `flex justify-between` or plain `<Link>` / `<code>` without `min-w-0` or `break-all` | Add `flex-wrap gap-2`, `min-w-0`, and `break-all` (or reuse `CopyableUuid` truncated form) on every UUID display | Forces cards, banners, and modals wider than 375px |
| `MEDIUM` | `apps/admin/src/components/ui/button.tsx:21-33` | `xs`/`icon-xs` are `24px` (`h-6`/`size-6`), `sm`/`icon-sm` are `28px`, `default` is `32px` with zero `pointer-coarse:` hit-area expansion | Add `pointer-coarse:min-h-10` / `pointer-coarse:min-w-10` (or migrate shared actions gradually toward `@perpix/ui` sizing ladder), keeping desktop compact | Too small for reliable thumb taps on mobile/tablet (`375px`/`768px`) |
| `MEDIUM` | `apps/admin/src/components/custom/copyable-uuid.tsx:46`, `search-input.tsx:55-68` | Tiny ~18px icon buttons (`p-0.5` + `size-3.5`); `SearchInput` uses physical `right-3`, `pr-9`, `pl-8`, `left-2.5` | Switch to logical `start-3`, `ps-9`, `pe-8`, `end-2.5`; expand coarse hit targets (`relative pointer-coarse:before:absolute pointer-coarse:before:-inset-2.5` or `size-7 pointer-coarse:size-10`) | Hard to tap clear/copy icons on touch devices; physical positioning breaks RTL/LTR symmetry |
| `MEDIUM` | `apps/admin/src/components/custom/detail-page-layout.tsx:58-117` | Breadcrumb `<nav>` lacks `flex-wrap`; header card uses `p-6` on mobile; inner title wrapper lacks `min-w-0`; title lacks `break-words`; actions don't wrap cleanly on small phones | Add `flex-wrap` to breadcrumb `<nav>`, `p-4 sm:p-6`, `min-w-0 flex-1` on title block, `break-words` on `<h1>` | Long titles/breadcrumbs overflow header card on 375px |
| `MEDIUM` | `apps/admin/src/features/finance/components/topup-tiers-editor.tsx:52-84` | Table header row is `hidden sm:grid`, leaving stacked mobile rows with **no labels** on either input or effective profit output | Add `<span className="text-xs font-semibold text-muted-foreground sm:hidden">` labels per field in each mobile row and align remove button cleanly with label | On phones, discount tier inputs are completely unlabeled and confusing |
| `MEDIUM` | `apps/admin/src/features/subscriptions/components/plans-list-page.tsx:362`, `subscriptions-list-page.tsx:413`, `finance/components/payments-list-page.tsx:361`, `transactions-list-page.tsx:316`, `exchange-rate-page.tsx:323` | Filter grids mismatch item count (`sm:grid-cols-3` for 4 items, `lg:grid-cols-4` for 5 items), creating orphan rows; calculator uses `sm:grid-cols-4` at 640px (~140px cells, truncating formatted IRR amounts) | Match grid columns to item counts (e.g. `sm:grid-cols-2 lg:grid-cols-4` for 4 items; `sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5` or search `lg:col-span-2` for 5 items); change calculator to `sm:grid-cols-2 lg:grid-cols-4` | Orphan filter inputs waste vertical space; calculator values truncate at tablet portrait |
| `MEDIUM` | `apps/admin/src/features/users/components/user-detail-page.tsx:691`, `finance/components/wallet-detail-page.tsx:377`, `files/components/file-detail-page.tsx:235`, `ai/components/models/ai-model-providers-panel.tsx:111`, `subscriptions/components/subscription-operations-page.tsx:296`, `finance/components/exchange-rate-page.tsx:411` | Section headers use `flex items-center justify-between` without `flex-wrap` + `gap-3`; `exchange-rate-page.tsx` scrollable tab buttons lack `shrink-0 whitespace-nowrap` | Add `flex-wrap gap-3` on section headers; add `shrink-0 whitespace-nowrap` on horizontally scrollable tab buttons | Headings collide with action buttons/selects on 375px; tab labels squash awkwardly |
| `MEDIUM` | `apps/admin/src/features/subscriptions/components/subscription-detail-page.tsx:211`, `ai/components/tasks/ai-task-message-result-dialog.tsx:130`, `ai/components/models/ai-link-llm-pricing-dialog.tsx:53`, `ai/components/usage/ai-llm-usage-page.tsx:88` | Fixed `grid-cols-2` inside cards/dialogs crowds long Persian dates/labels/micro-dollar values on 375px; KPI numbers lack `break-words tabular-nums` | Change inner 2-col grids to `grid-cols-1 sm:grid-cols-2`; give KPI values `break-words text-base tabular-nums sm:text-lg` and wrap `SelectField` in `w-full sm:w-44` | Dates, statuses, and large numbers wrap poorly or overflow at 375px |
| `MEDIUM` | `apps/admin/src/features/ai/components/tasks/ai-task-detail-page.tsx:249-269` | `<DataTable>` wrapped inside `<CardContent className="p-0">` creates double borders and corner clipping | Render `<DataTable>` directly (or flatten inner border) matching `UserDetailPage` and `WalletDetailPage` | Visual double-border nesting and clipped table corners on mobile |
| `LOW` | Physical RTL classes & `vh` units across `apps/admin/src` | `text-right`/`text-left` in `overview-page.tsx:276`, `exchange-rate-page.tsx:576-583`, `subscription-operations-page.tsx:389-396`; `mr-3` in `data-table.tsx:222`; `hover:-translate-x-0.5` in `overview-page.tsx:144`; `90vh`/`85vh`/`70vh`/`60vh`/`65vh`/`55vh` in dialogs and previews; non-wrapping breadcrumbs in list pages; `min-h-svh` instead of `min-h-dvh`; `px-5`/`p-6` inconsistent page padding | Standardize to logical `text-start`/`text-end`, `ms-`/`me-`, `dvh` units, `flex-wrap` breadcrumbs, `min-h-dvh`, and `px-4 py-6 sm:px-6 lg:px-8` page shell spacing | Keeps RTL/LTR mirroring consistent, avoids iOS dynamic viewport bugs, and unifies mobile horizontal rhythm |

## Global Constraints

- Do not install, upgrade, or remove dependencies.
- Keep `apps/admin` changes strictly inside `apps/admin` (only touch `packages/ui` if explicitly adding an opt-in utility; prefer admin-local CSS in `apps/admin/src/styles/globals.css` for admin table scrollbars so `apps/app`'s native scrollbar-free UX is untouched).
- Preserve all existing API hooks, business logic, routes, i18n keys, and `data-*` contracts.
- Use logical spacing/alignment (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `text-end`).
- Follow PerPix conventions: `dvh` over `vh`/`svh`, `>= 16px` input font size on `pointer-coarse`, `>= 40px` touch target floor on `pointer-coarse` controls, avoid `transition-all`.
- Keep components concise and avoid unrelated refactoring.

## Review Focus

1. **Dynamic mobile viewport + soft keyboard (`375×812`):** Tall form dialogs (`PlanFormDialog`, `AiProviderFormDialog` with 10+ keys, `CaptionPresetFormDialog`) stay scrollable with reachable submit/cancel buttons when iOS keyboard shrinks `dvh`.
2. **Tablet portrait/landscape transition (`768×1024` and `1024×768`):** Every filter bar (especially AI Gateway with 6 filters + Reset, and AI Models with 5 filters + Reset) wraps cleanly inside its card without clipping horizontally at `768px`, `1024px`, `1280px`, and `1440px` (accounting for the `272px` sidebar at `lg+`).
3. **Dense table discoverability:** With `packages/ui` hiding scrollbars globally, a user viewing `DataTable`, Overview recent payments, or the 90-day daily chart sees an unmistakable visual cue that horizontal scrolling is available and can scroll smoothly on both touch and mouse/trackpad.
4. **Long unbreakable data in RTL:** 36-char UUIDs, long file names, email addresses, and 12-digit micro-dollar/IRR numbers never push any card, dialog, filter banner, or header wider than `375px`.
5. **Caption template preview resizing:** Switching between `9:16` and `16:9` inside `CaptionPresetFormDialog` scales cleanly inside the dialog width on `375px`, `768px`, and `1440px` with no horizontal scrollbar or distorted aspect ratio.

---

### Task 1: Fix Mobile Navigation Shell (`AdminLayout`)

**Files:**
- Modify: `apps/admin/src/features/admin/components/admin-layout.tsx:249-396`
- Modify: `apps/admin/src/features/auth/components/login-page.tsx:61-69`
- Modify: `apps/admin/src/features/auth/components/session-gate.tsx:39`
- Modify: `apps/admin/src/components/custom/error-boundary.tsx:41`

**Approach:**
- Replace the inline mobile `<aside>` toggle in `AdminLayout` with a slide-over drawer overlay (`fixed inset-y-0 start-0 z-50 w-[min(85vw,18rem)] overflow-y-auto overscroll-contain`) backed by a dimmed scrim (`fixed inset-0 z-40 bg-black/50 lg:hidden`) when `open` is true, OR compose `@perpix/ui/components/sheet` (`side="inline-start"`) for free focus trap, Escape dismissal, and swipe/animation support.
- Lock body scroll / close drawer on route change or Escape key, and include a visible close button inside the mobile drawer header.
- Keep desktop sidebar as `hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-68 lg:shrink-0 lg:overflow-y-auto lg:border-e lg:border-b-0`.
- Change `min-h-svh` → `min-h-dvh` in `AdminLayout`, `LoginPage`, `SessionGate`, `ErrorFallbackPage`.
- Add `pt-[max(env(safe-area-inset-top),0.75rem)] pb-3` on mobile `<header>` and `pb-[max(env(safe-area-inset-bottom),1rem)]` on drawer footer.
- Ensure `<header>` title block has `min-w-0 flex-1` + `truncate` so long page titles never push the menu button off-screen.
- Make sidebar search `<Input>` use `pointer-coarse:text-base` and clear button have adequate touch area (`size-7 pointer-coarse:size-10`), using logical `border-e` instead of `border-l`.
- Also make mobile menu toggle button use `size="icon"` with `pointer-coarse:size-10`.

- [ ] **Step 1: Update `AdminLayout` to use an overlay drawer on `< lg` and `min-h-dvh` / logical borders / safe-area padding**
- [ ] **Step 2: Update `min-h-svh` → `min-h-dvh` in `login-page.tsx`, `session-gate.tsx`, `error-boundary.tsx`, and fix `login-page.tsx` `inputClass` to prevent iOS zoom (`text-base sm:text-sm` or `pointer-coarse:text-base`)**
- [ ] **Step 3: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint`**
  Expected: PASS with zero errors.
- [ ] **Step 4: Commit**
  `git commit -m "fix(admin): convert mobile nav into accessible overlay drawer with safe areas"`

---

### Task 2: Harden Core UI Primitives (`Dialog`, `Button`, `Input`, `Select`, `SearchInput`, `CopyableUuid`)

**Files:**
- Modify: `apps/admin/src/components/ui/dialog.tsx:11-80`
- Modify: `apps/admin/src/components/ui/button.tsx:5-38`
- Modify: `apps/admin/src/components/ui/input.tsx:6-20`
- Modify: `apps/admin/src/components/ui/select.tsx:6-20`
- Modify: `apps/admin/src/components/custom/search-input.tsx:50-75`
- Modify: `apps/admin/src/components/custom/copyable-uuid.tsx:30-55`
- Modify: `apps/admin/src/components/custom/entity-link.tsx:78-163`
- Modify: `apps/admin/src/features/sms-test/components/sms-test-page.tsx:93`

**Approach:**
- `dialog.tsx`:
  - Outer wrapper: `fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4`.
  - `DialogPopup`: add `max-h-[calc(100dvh-1.5rem)] w-full overflow-y-auto overscroll-contain p-4 sm:max-h-[calc(100dvh-2rem)] sm:p-6`, replace `transition-all` with `transition-[opacity,transform]`.
  - Close button: change physical `left-4` → `end-3 top-3 sm:end-4 sm:top-4`, expand touch hit area (`flex size-8 items-center justify-center pointer-coarse:size-10`), add Persian `sr-only` label (`بستن`).
  - `DialogHeader`: `text-start pe-9` (so title never collides with close button!).
  - `DialogFooter`: keep `flex-col-reverse gap-2 sm:flex-row sm:justify-start`, ensure full-width buttons on mobile aren't squished.
  - `DialogBackdrop`: reuse `glass-scrim` or keep smooth opacity fade.
- `button.tsx`:
  - Replace `transition-all` with `transition-[color,background-color,border-color,opacity,transform]`.
  - Add `pointer-coarse:min-h-10` on text sizes (`default`, `xs`, `sm`, `lg`) and `pointer-coarse:min-h-10 pointer-coarse:min-w-10` on icon sizes (`icon`, `icon-xs`, `icon-sm`, `icon-lg`) — keeping desktop compact while fixing mobile taps globally.
- `input.tsx` & `select.tsx`:
  - Add `pointer-coarse:h-10 pointer-coarse:text-base` so iOS never auto-zooms and touch height is 40px.
- `sms-test-page.tsx:93`: add `pointer-coarse:text-base` to raw `<input>`.
- `search-input.tsx`: replace `right-3`, `pr-9`, `pl-8`, `left-2.5` with `start-3`, `ps-9`, `pe-10`, `end-1.5`; enlarge clear button hit target (`flex size-7 items-center justify-center pointer-coarse:size-10`).
- `copyable-uuid.tsx`: add `min-w-0 max-w-full`, use `break-all` when `full` is true, and expand copy button hit area (`flex size-6 shrink-0 items-center justify-center pointer-coarse:size-10`).
- `entity-link.tsx`:
  - `ActiveEntityFilterBanner`: add `min-w-0 max-w-full break-all` to `<code>` displaying full UUIDs.
  - `DateRangeFilter`: change inputs from `w-36 text-xs` to `min-w-0 flex-1 sm:w-40 sm:flex-none text-xs pointer-coarse:text-base` and wrappers to `w-full sm:w-auto flex items-center gap-1.5`.

- [ ] **Step 1: Update `dialog.tsx`, `button.tsx`, `input.tsx`, and `select.tsx`**
- [ ] **Step 2: Update `search-input.tsx`, `copyable-uuid.tsx`, `entity-link.tsx`, and `sms-test-page.tsx`**
- [ ] **Step 3: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint`**
  Expected: PASS.
- [ ] **Step 4: Commit**
  `git commit -m "fix(admin): make dialogs scrollable, enforce touch targets and prevent iOS zoom"`

---

### Task 3: Fix `DataTable` Pagination, Horizontal Scroll Discoverability, and `DetailPageLayout`

**Files:**
- Modify: `apps/admin/src/styles/globals.css`
- Modify: `apps/admin/src/components/ui/table.tsx:4-18`
- Modify: `apps/admin/src/components/custom/data-table.tsx:206-290`
- Modify: `apps/admin/src/components/custom/detail-page-layout.tsx:50-120`

**Approach:**
- `globals.css`: add a scoped `.admin-scroll-x` utility class restoring a slim, subtle horizontal scrollbar (`scrollbar-width: thin`) on wide admin data tables and horizontal chart containers so users on desktop/tablet/mobile immediately notice scrollable overflow without changing `apps/app`.
- `table.tsx`: apply `admin-scroll-x overscroll-x-contain` on `[data-slot="table-container"]` (and subtle edge cue or `scroll-smooth`).
- `data-table.tsx`:
  - Make pagination left info group wrap cleanly: `flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground`.
  - Replace physical `mr-3` with no margin (gap handles wrapping cleanly on mobile and desktop).
  - Pagination container: `flex flex-col gap-3 border-t border-border bg-card/50 px-3 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:px-6`.
  - Make pagination prev/next buttons `size="icon-sm"` (40px on coarse pointers thanks to Task 2).
- `detail-page-layout.tsx`:
  - Outer padding: `px-4 py-5 sm:px-6 sm:py-8 lg:px-8`.
  - Breadcrumb `<nav>`: add `min-w-0 flex-wrap`.
  - Header card: `p-4 sm:p-6`, title wrapper `min-w-0 flex-1`, `<h1>` `break-words text-xl font-bold tracking-tight sm:text-3xl`, subtitle `min-w-0 break-all font-mono text-xs text-muted-foreground`.

- [ ] **Step 1: Add `.admin-scroll-x` in `apps/admin/src/styles/globals.css` and apply it in `table.tsx`**
- [ ] **Step 2: Fix `data-table.tsx` pagination wrapping and logical spacing**
- [ ] **Step 3: Fix `detail-page-layout.tsx` breadcrumb wrapping, padding, and long-title/UUID wrapping**
- [ ] **Step 4: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint`**
  Expected: PASS.
- [ ] **Step 5: Commit**
  `git commit -m "fix(admin): restore table scroll cue and fix pagination and detail header wrapping"`

---

### Task 4: Fix Non-Wrapping Filter Bars & Mismatched Filter Grids Across All List Pages

**Files:**
- Modify: `apps/admin/src/features/ai/components/gateway/ai-gateway-requests-list-page.tsx:212,248,276-399`
- Modify: `apps/admin/src/features/ai/components/models/ai-models-list-page.tsx:297,349-451`
- Modify: `apps/admin/src/features/ai/components/tasks/ai-tasks-list-page.tsx:214,244,270-339`
- Modify: `apps/admin/src/features/ai/components/providers/ai-providers-list-page.tsx:196,231-277`
- Modify: `apps/admin/src/features/files/components/files-list-page.tsx:365,395,436-520`
- Modify: `apps/admin/src/features/security/components/sessions/sessions-list-page.tsx:226,260,286-360`
- Modify: `apps/admin/src/features/security/components/tokens/api-tokens-list-page.tsx:242,276,302-375`
- Modify: `apps/admin/src/features/security/components/audit/audit-events-list-page.tsx:189,221-265`
- Modify: `apps/admin/src/features/subscriptions/components/plans-list-page.tsx:321,362,447`
- Modify: `apps/admin/src/features/subscriptions/components/subscriptions-list-page.tsx:372,413,544`
- Modify: `apps/admin/src/features/finance/components/payments-list-page.tsx:332,361,518`
- Modify: `apps/admin/src/features/finance/components/transactions-list-page.tsx:288,316,442`
- Modify: `apps/admin/src/features/users/components/users-list-page.tsx:455`

**Approach:**
- Convert every rigid `sm:flex-row sm:items-center` filter bar into a clean responsive CSS Grid (matching `UsersListPage`/`PaymentsListPage` pattern):
  - **6 items** (`ai-gateway-requests-list-page`): `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3`
  - **5 items** (`ai-models-list-page`, `subscriptions-list-page`, `payments-list-page`, `transactions-list-page`): `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5` (or `lg:grid-cols-6` with search `lg:col-span-2`, selects `lg:col-span-1`)
  - **4 items** (`plans-list-page`): `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4`
  - **3 items** (`ai-tasks-list-page`, `files-list-page`, `sessions-list-page`, `api-tokens-list-page`): `grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4` with search `sm:col-span-2 lg:col-span-2`
  - **2 items** (`ai-providers-list-page`, `audit-events-list-page`): `grid grid-cols-1 gap-3 sm:grid-cols-3` with search `sm:col-span-2`
- Put `hasActiveFilters` reset actions in a consistent wrapping footer row (`flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs`) across `users`, `plans`, `subscriptions`, `payments`, `transactions`, and the AI/files/security list pages.
- Add `flex-wrap` to all list-page breadcrumb rows and tab switcher wrappers (`w-full sm:w-fit flex-wrap` or scrollable with `shrink-0`).
- Remove `sm:w-72` / `sm:w-48` / `sm:w-44` fixed widths inside grid cells so every control fills its grid track cleanly.
- Standardize `files-list-page.tsx:419` bulk action bar to `flex-wrap gap-2`.

- [ ] **Step 1: Fix AI and Files list filter bars + breadcrumbs + tabs**
- [ ] **Step 2: Fix Security, Subscriptions, Finance, and Users list filter grids + active-filter footer rows**
- [ ] **Step 3: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint`**
  Expected: PASS.
- [ ] **Step 4: Commit**
  `git commit -m "fix(admin): replace overflowing filter bars with responsive grids across list pages"`

---

### Task 5: Fix Caption Template Editor & All Tall Form Dialogs

**Files:**
- Modify: `apps/admin/src/features/studio/components/caption-template-editor.tsx:55-120,312-320,490-545,630-645`
- Modify: `apps/admin/src/features/studio/components/caption-preset-form-dialog.tsx:194`
- Modify: `apps/admin/src/features/studio/components/caption-presets-order-dialog.tsx:32`
- Modify: `apps/admin/src/features/subscriptions/components/plan-form-dialog.tsx:673`
- Modify: `apps/admin/src/features/ai/components/models/ai-model-form-dialog.tsx:401`
- Modify: `apps/admin/src/features/ai/components/models/ai-models-order-dialog.tsx:56`
- Modify: `apps/admin/src/features/ai/components/models/ai-model-provider-link-dialog.tsx:130`
- Modify: `apps/admin/src/features/ai/components/models/ai-link-llm-pricing-dialog.tsx:53`
- Modify: `apps/admin/src/features/ai/components/providers/ai-provider-form-dialog.tsx:551`
- Modify: `apps/admin/src/features/ai/components/tasks/ai-task-message-result-dialog.tsx:93,130,174`
- Modify: `apps/admin/src/features/files/components/file-preview-dialog.tsx:48,84,90,106,120`

**Approach:**
- `caption-template-editor.tsx`:
  - Preview pane: remove fixed inline `style={{ width: size.width }}` and render `CaptionPreview` inside a responsive wrapper (`mx-auto w-full`, `max-w-[270px]` for portrait / `max-w-[480px]` for landscape) with CSS `[&_canvas]:h-auto [&_canvas]:w-full [&_canvas]:max-w-full` (or container `aspect-[9/16]` / `aspect-[16/9]` scaling via `ResizeObserver` width clamped to `size.width`).
  - `Field`: `flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 text-xs`.
  - `Slider`: `flex w-full items-center gap-2 sm:w-auto`, range input `min-w-0 flex-1 sm:w-28 sm:flex-none`.
  - `Card` header: add `flex-wrap gap-2`.
  - `Grid` wrapper: `grid min-w-0 gap-4 lg:grid-cols-[auto_1fr]`, with `min-w-0` on both children.
  - `IconButton`: rely on updated `Button` coarse-pointer hit target floor.
- Replace all `max-h-[90vh]` / `max-h-[85vh]` with `max-h-[90dvh]` / `max-h-[85dvh]` (and `max-h-[60dvh]`/`55dvh` for media previews).
- Add explicit `max-h-[90dvh] overflow-y-auto` on `AiProviderFormDialog` and `AiModelProviderLinkDialog` (and `FileEditDialog` benefits from `DialogPopup` base).
- `ai-link-llm-pricing-dialog.tsx:53`: `grid-cols-1 gap-2 sm:grid-cols-2`.
- `ai-task-message-result-dialog.tsx`: line 130 `grid-cols-1 sm:grid-cols-2`; line 174 `flex-wrap gap-2` + `break-all` on `ai_model_uuid`.
- `file-preview-dialog.tsx`: line 120 ensure action links wrap cleanly on narrow screens (`flex-wrap`).

- [ ] **Step 1: Make `CaptionTemplateEditor` preview, fields, and sliders responsive**
- [ ] **Step 2: Normalize `dvh` scroll caps and inner grids/UUID wrapping across all form/preview dialogs**
- [ ] **Step 3: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint`**
  Expected: PASS.
- [ ] **Step 4: Commit**
  `git commit -m "fix(admin): make caption editor and form dialogs responsive on mobile and tablet"`

---

### Task 6: Fix Detail Pages, Dashboards, Tier Editor, and RTL/Physical CSS

**Files:**
- Modify: `apps/admin/src/features/overview/components/overview-page.tsx:84,101,144,200,275-276`
- Modify: `apps/admin/src/features/finance/components/wallet-detail-page.tsx:377,430`
- Modify: `apps/admin/src/features/finance/components/exchange-rate-page.tsx:323,411-445,552,573-590`
- Modify: `apps/admin/src/features/finance/components/topup-tiers-editor.tsx:51-85`
- Modify: `apps/admin/src/features/finance/components/payment-detail-page.tsx:266,295`
- Modify: `apps/admin/src/features/subscriptions/components/subscription-detail-page.tsx:175,211,268,304`
- Modify: `apps/admin/src/features/subscriptions/components/subscription-operations-page.tsx:230,296,365,390-415`
- Modify: `apps/admin/src/features/users/components/user-detail-page.tsx:513,544,691`
- Modify: `apps/admin/src/features/ai/components/gateway/ai-gateway-request-detail-page.tsx:99`
- Modify: `apps/admin/src/features/ai/components/tasks/ai-task-detail-page.tsx:184,249-273`
- Modify: `apps/admin/src/features/ai/components/models/ai-model-providers-panel.tsx:111`
- Modify: `apps/admin/src/features/ai/components/usage/ai-llm-usage-page.tsx:78-96`
- Modify: `apps/admin/src/features/files/components/file-detail-page.tsx:98,235,264,270,286`
- Modify: `apps/admin/src/features/studio/components/caption-presets-page.tsx:184`

**Approach:**
- `overview-page.tsx`:
  - Standardize padding `px-4 py-6 sm:px-6 sm:py-8 lg:px-8`.
  - Controls cluster line 101: `flex w-full flex-wrap items-center gap-3 sm:w-auto`.
  - Daily bar chart line 200: add `admin-scroll-x overscroll-x-contain`.
  - Recent payments table line 275: add `admin-scroll-x`, replace `text-right` with `text-start`, replace `hover:-translate-x-0.5` with `rtl:hover:-translate-x-0.5 ltr:hover:translate-x-0.5`.
- `topup-tiers-editor.tsx`: add `sm:hidden` field labels for "از مبلغ شارژ (میکرودلار)", "تخفیف روی سود ما (٪)", and "سود ما بعد از تخفیف (٪)" inside each mobile card row; align delete button with clear label or start/end placement on mobile.
- `exchange-rate-page.tsx`: calculator grid `sm:grid-cols-2 lg:grid-cols-4`; report tab bar buttons `shrink-0 whitespace-nowrap` + `admin-scroll-x`; `CardHeader` `flex-wrap gap-2`; table alignment `text-start`/`text-end`.
- `wallet-detail-page.tsx`: line 430 summary row `flex-wrap gap-2` + `break-all` on `wallet.user_uuid`; line 377 section header `flex-wrap gap-3`.
- `subscription-detail-page.tsx`: line 175 `CardTitle` `flex-wrap gap-2`; line 211 `grid-cols-1 sm:grid-cols-2`; lines 268 & 304 `flex-wrap gap-2` + `break-all` on UUIDs.
- `subscription-operations-page.tsx`: line 230 tabs `flex-wrap w-full sm:w-fit`; line 296 reports header `flex-wrap gap-3`; line 365 `CardHeader` `flex-wrap gap-2`; table alignment `text-start`/`text-end` + `admin-scroll-x`.
- `user-detail-page.tsx`: line 691 sessions header `flex-wrap gap-3`; lines 513/544 use `min-w-0 truncate` instead of fixed `max-w-[220px]`.
- `ai-gateway-request-detail-page.tsx:99` & `ai-task-detail-page.tsx:184`: add `break-all` on user UUID links (and `flex-wrap` wrapper). Remove redundant `<CardContent className="p-0">` double border wrapping `<DataTable>` in `ai-task-detail-page.tsx`.
- `ai-model-providers-panel.tsx:111`: `CardHeader` `flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`.
- `ai-llm-usage-page.tsx`: wrap `<SelectField>` in `w-full sm:w-44`; KPI `<dd>` `break-words text-base font-bold tabular-nums sm:text-lg`.
- `file-detail-page.tsx`: line 98 actions `flex-wrap`; line 235 preview header `flex-wrap gap-2`; lines 264/270/286 use `dvh`.
- `caption-presets-page.tsx:184`: breadcrumb `flex-wrap`.

- [ ] **Step 1: Update `overview-page.tsx`, `exchange-rate-page.tsx`, `topup-tiers-editor.tsx`, and `ai-llm-usage-page.tsx`**
- [ ] **Step 2: Update all detail pages (`wallet`, `payment`, `subscription`, `subscription-operations`, `user`, `ai-gateway-request`, `ai-task`, `ai-model-providers-panel`, `file`, `caption-presets`)**
- [ ] **Step 3: Run `pnpm --filter perpix-admin-panel typecheck && pnpm --filter perpix-admin-panel lint && pnpm --filter perpix-admin-panel build`**
  Expected: PASS with zero TS/lint/build errors.
- [ ] **Step 4: Commit**
  `git commit -m "fix(admin): resolve mobile overflow, unlabeled rows, and RTL alignment in detail/report views"`

---

### Task 7: Multi-Viewport Verification & Knowledge Graph Update

**Files:**
- Verify (no code changes unless defects are found)

- [ ] **Step 1: Run `apps/admin` locally (`pnpm --filter perpix-admin-panel dev`) and inspect all key routes at:**
  - Mobile: `375 × 812`
  - Tablet portrait: `768 × 1024`
  - Tablet landscape / small laptop: `1024 × 768`
  - Desktop: `1440 × 900`
- [ ] **Step 2: Explicitly verify these critical screens & states:**
  1. `/login` (iOS input focus font-size ≥ 16px, centered inside `dvh`)
  2. Mobile drawer open/close/Escape/route-navigate in `AdminLayout`
  3. `/overview` (daily chart 30/90 days scroll cue, recent payments table scroll cue)
  4. `/ai/gateway-requests` (6-filter bar wraps cleanly at 375/768/1024/1440)
  5. `/ai/models` (5-filter bar + detail providers panel + `AiModelProviderLinkDialog` with expanded JSON `<details>`)
  6. `/ai/providers` (`AiProviderFormDialog` with 5+ API keys scrolls cleanly)
  7. `/studio/caption-presets` (`CaptionPresetFormDialog` in both `9:16` and `16:9` at 375px)
  8. `/finance/topup-policy` (mobile tier rows have clear labels)
  9. `/finance/wallets/:walletUuid` (charge dialog UUID wrapping)
  10. `/users/:userUuid` and `/subscriptions/:subscriptionUuid` (headers, UUIDs, actions, pagination)
- [ ] **Step 3: Check `document.documentElement.scrollWidth <= window.innerWidth` at every route and viewport**
- [ ] **Step 4: Run `graphify update .` after code changes are complete**
