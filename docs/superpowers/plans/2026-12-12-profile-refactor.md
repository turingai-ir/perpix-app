# Profile Section Rewrite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the whole profile area (`/profile/settings`, `/profile/payments`, `/profile/wallet-transactions`) from scratch on `@perpix/ui` so it matches the Liquid Glass shell, works phone-first, and carries no legacy styling.

**Architecture:** Three routes stay (URLs, route keys and `meta.title` unchanged). A new thin `ProfileLayout` owns the page frame and the section tabs. Each page is rebuilt from kit components (`Card`, `Tabs`, `Input`, `Table`, `ScrollArea`, `Badge`, `Avatar`, `Typography`, `Button`) with semantic tokens only. Data hooks, schemas and services are kept (they are tested and correct); only the view layer is replaced.

**Tech Stack:** React, react-hook-form + zod (existing schema), TanStack Query (existing hooks), `@perpix/ui` (Base UI + Tailwind tokens), Playwright (`apps/app/pw.local.config.ts`), `vp fmt`.

**Spec:** none separate. This plan plus `docs/agent-guides/DESIGN_LANGUAGE.md`, `packages/ui/MOTION.md`, `.agents/skills/perpix-ui-kit`. The user asked only for "rewrite the profile section completely and write a plan"; the scope calls below are mine and are listed under *Decisions to confirm*.

## What exists today (facts from the repo)

- Routes: `profile.settings`, `profile.payments`, `profile.walletTransactions` in `apps/app/src/app/router/routes.ts`; `/profile` redirects to settings (`router.tsx:118-146`). Pages are one-line re-exports in `apps/app/src/pages/profile/*`.
- `pages/profile/layout.tsx` (74 lines): sticky `header` with inline `style` gradient, hand-written `backdrop-blur-2xl`, `rounded-2xl`, `text-xs`; a 3-item `NavLink` row; no page title.
- `features/user/components/settings/` (about 1,100 lines):
  - `identity-hero.tsx` + `identity-card.tsx` + `identity-card.module.css` (507 lines) + `use-identity-card.ts`: a tilting, flipping 3D membership card. The CSS Module is outside the allowed list (animated art scenes only).
  - `settings-parts.tsx`: `PANEL_CLASS` hand-writes `backdrop-blur-xl backdrop-saturate-140` and three radial gradients (breaks "components never declare backdrop-filter" and the 3-blur budget; every panel is a blur layer).
  - `personal-info-form.tsx` (185): `right-3.5` / `left-3.5` hacks with `group-has-[input[dir=ltr]]`, `rounded-lg`, `h-12`, hex-free but pixel-ish values; overrides the kit Input look.
  - `account-glance.tsx`: wallet balance and plan name. The sidebar plan card now shows exactly this, so the profile shows it a third time.
  - `password-security.tsx`: dark gradient panel with `[&_[data-slot=input]]` overrides.
- Finance pages: `features/payment/components/history/*` (7 files) and `features/wallet/components/transactions/*` (8 files) share `@/shared/components/finance` (`FinanceHero`, `FinanceToolbar`, `PaginationFooter`, list states). They use the legacy table plus a mobile list, and a decorative hero with art.
- Existing specs that pin behaviour: `features/user/_tests/settings-save.spec.ts`, `settings-password.spec.ts`, `features/payment/_tests/finance-pages.spec.ts` (15 KB), `payment-history.spec.ts`. `features/wallet` has no `_tests`.
- Kit scrollbars: native bars are hidden globally; every scroller must be `ScrollArea`.

## Global Constraints

- AGENTS.md: no `any`; no `text-[..px]`, `rounded-[..]`, `#hex`, `transition-all`; semantic tokens; glass only through `glass*` utilities; never hand-write `backdrop-blur` or `bg-white/xx`; max 3 blurred surfaces on mobile; `glass-flat` for cards, chips, anything in a scrolling list; looping animation on `transform`/`opacity` only; logical properties for RTL; no nested ternaries.
- Pick a role, not a pixel value (`DESIGN_LANGUAGE.md`): `Typography` variants for text, `rounded-card` / `rounded-control` / `rounded-panel` for radii.
- No dependency changes. Do not edit `src/shared/api/api.ts`. Do not read `fa.json` whole; edit it with targeted inserts.
- Cross-feature imports go through each feature's `index.ts`.
- New or rewritten files stay under about 100 logical lines; split by responsibility.
- All visible text via i18n keys; Persian first.
- Never run `vp fmt` on a folder; format only touched files.
- Do not commit; the user commits ("کامیت کن").

## Review Focus (not covered by any single task's happy path)

1. **User with no name / no email / unverified phone:** header shows the localized "unnamed" label, no empty gaps, no verified badge.
2. **Wallet or subscription request fails (503) on the settings page:** the page still renders and shows "unavailable" instead of an error screen.
3. **Save fails with a 422 field error:** the message appears under the right field and the form stays editable; the submit button never stays disabled after the error.
4. **Pending state on save and on password change:** double submit is impossible; focus stays on the button.
5. **Finance list with 0 rows, 1 page, and a failed page request:** empty, no pagination, and retry states are all reachable; filter + search with no matches shows the "clear filters" action.
6. **Phone width 320–390 and RTL:** no horizontal page scroll; tables degrade to the mobile list; the tab row scrolls inside a `ScrollArea` instead of clipping.
7. **Keyboard:** tab row is a real tablist or nav with `aria-current`; dialogs return focus to the row that opened them.

## File Structure

Created or rewritten:

- `apps/app/src/pages/profile/layout.tsx`: page frame; renders the title and `ProfileTabs`, then `<Outlet/>`.
- `apps/app/src/features/user/components/profile-tabs.tsx`: the three-section nav.
- `apps/app/src/features/user/components/settings/profile-header.tsx`: replaces `identity-hero.tsx` and `identity-card.tsx`.
- `apps/app/src/features/user/components/settings/personal-info-form.tsx`: rewritten on kit `Input`.
- `apps/app/src/features/user/components/settings/account-links.tsx`: replaces `account-glance.tsx`.
- `apps/app/src/features/user/components/settings/password-security.tsx`: rewritten.
- `apps/app/src/features/user/components/settings/settings-section.tsx`: replaces `settings-parts.tsx` (a kit `Card` wrapper with title, description, optional action).
- `apps/app/src/shared/components/finance/*`: rewritten on kit (`FinancePageHeader`, `FinanceToolbar`, `FinanceTable`, `PaginationFooter`, states).
- Payment and wallet history components rebuilt on those primitives.

Deleted: `identity-hero.tsx`, `identity-card.tsx`, `identity-card.module.css`, `use-identity-card.ts` (and its export from `features/user/index.ts`), `account-glance.tsx`, `settings-parts.tsx`, the finance hero art, and any i18n keys that become unused.

---

### Task 0: Baseline and safety net

**Files:**
- Test: `apps/app/src/features/user/_tests/settings-save.spec.ts`, `settings-password.spec.ts`, `apps/app/src/features/payment/_tests/finance-pages.spec.ts`, `payment-history.spec.ts`

**Interfaces:**
- Produces: a recorded list of which of these specs pass today, and screenshots of the three routes at 390×844 and 1440×900 in `/tmp/claude-1000/s/180920987286/scratchpad/profile-before-*.png`.

- [ ] **Step 1:** Run the four specs with `pnpm exec playwright test -c pw.local.config.ts --workers=1 <name>` and write down pre-existing failures (do not fix them here).
- [ ] **Step 2:** Take the before screenshots with a temporary `zz-shot.spec.ts` under `src/features/user/_tests/` (mock `user/me`, `wallet`, `subscription/active`, payments and wallet-transactions lists); delete the spec afterwards.
- [ ] **Step 3:** From each existing spec, list the accessible names and `data-*` hooks it depends on (labels, roles, `data-finance-page`, `data-finance-archive`). Keep these names in the new UI where they are still meaningful; otherwise update the spec in the same task that changes the UI.

### Task 1: Profile frame and tabs

**Files:**
- Modify: `apps/app/src/pages/profile/layout.tsx`
- Create: `apps/app/src/features/user/components/profile-tabs.tsx`
- Modify: `apps/app/src/features/user/index.ts` (export `ProfileTabs`)
- Test: `apps/app/src/features/user/_tests/profile-layout.spec.ts`

**Interfaces:**
- Produces: `ProfileTabs: FC` (no props; reads `useLocation`), `ProfileLayout` default export.

- [ ] **Step 1: Write the failing test `profile-layout.spec.ts`:** at 390×844 and 1440×900, `/profile` redirects to `/profile/settings`; `getByRole("navigation", { name: "پروفایل" })` has three links; the current one has `aria-current="page"`; navigating to payments moves `aria-current`; `document.documentElement.scrollWidth <= innerWidth`.
- [ ] **Step 2: Run it; expect FAIL** (current nav has the label but no title, and the inline style).
- [ ] **Step 3:** Implement `ProfileTabs` as `NavLink`s styled with kit tokens: a `glass-flat` track, `rounded-control` items, icon plus `Typography` label, inside a horizontal `ScrollArea` so three tabs never clip at 320px. Active state through `aria-[current=page]:` classes, not `isActive` ternaries.
- [ ] **Step 4:** Rewrite `ProfileLayout`: max width from the shell, `Typography variant="title-1"` page title taken from the route `handle.title`, `ProfileTabs` below it (not sticky: the floating bottom nav and back button already occupy the edges), then `<main><Outlet/></main>`. No gradients, no `backdrop-blur`.
- [ ] **Step 5:** Run the spec; expect PASS. Run `tsc` (real command in Global notes of the shell plan: from `apps/app`, `pnpm exec tsc --noEmit -p tsconfig.app.json | grep error | grep -v TS6053`).

### Task 2: Settings page: header, sections, forms

**Files:**
- Create: `profile-header.tsx`, `settings-section.tsx`, `account-links.tsx`
- Modify: `personal-info-form.tsx`, `password-security.tsx`, `profile-settings-page.tsx`
- Delete: `identity-hero.tsx`, `identity-card.tsx`, `identity-card.module.css`, `use-identity-card.ts`, `account-glance.tsx`, `settings-parts.tsx`
- Modify: `features/user/index.ts` (remove `useIdentityCard`)
- Test: `settings-save.spec.ts`, `settings-password.spec.ts` (update), `profile-settings.spec.ts` (new)

**Interfaces:**
- Consumes: `useProfileSettings()` (unchanged: `{ userState, editState, form, onSubmit }`), `useWallet`, `useActiveSubscription`.
- Produces: `SettingsSection({ title, description?, action?, children, ...aria })`, `ProfileHeader({ user })`, `AccountLinks()`.

- [ ] **Step 1: Write failing `profile-settings.spec.ts`** covering Review Focus items 1, 2 and 3: (a) user with `name: null`, `email: null`, `is_verified: false` shows "بدون نام", no verified badge; (b) wallet 503 and subscription 503 still render the form and show "در دسترس نیست" in the links card; (c) save with a 422 `{detail: [{loc: ["body","email"], msg}]}` shows the message under the email field and the button is enabled again.
- [ ] **Step 2: Run; expect FAIL** on (a) because the hero renders an initial of an empty name, and on whatever the current structure cannot satisfy.
- [ ] **Step 3: `ProfileHeader`:** kit `Avatar` (initial fallback), display name (`Typography title-2`), phone number as `dir="ltr"` text, `Badge` for verified / not verified, member-since line. One `Card` in `glass-flat`. This replaces the 3D membership card (see Decisions).
- [ ] **Step 4: `SettingsSection`:** kit `Card` wrapper with `CardHeader` (title, description, optional action) and `CardContent`; `aria-labelledby` wired to the title id. No gradients or blur.
- [ ] **Step 5: `PersonalInfoForm`:** same react-hook-form fields and zod schema; use the kit `Input` with `label`, `startIcon`, `errorText`, `error` props so icons, RTL and errors come from the kit; email and phone are `dir="ltr"` (the kit now applies `dir` to the icon wrapper); phone read-only with a helper text; one primary `Button` aligned to the inline end, `isPending` disables it and shows the spinner. Delete the `right-3.5`/`left-3.5` hacks and `SETTINGS_INPUT_CLASS`.
- [ ] **Step 6: `AccountLinks`:** two list rows linking to payments and wallet transactions, each with an icon, a label and a chevron that flips in RTL. It no longer shows balance or plan (the sidebar plan card owns those). Keep one line of subscription status only if it needs no extra request (reuse the query keys the sidebar already warms).
- [ ] **Step 7: `PasswordSecurity`:** a `SettingsSection` hosting the existing `ChangePasswordForm`; remove the dark gradient side panel and the `[&_[data-slot=input]]` overrides (the kit Input is already correct). On wide screens, two columns: title and description on the start side, form on the end side.
- [ ] **Step 8: `ProfileSettingsPage`:** order: header, personal info, account links, password. Single column on phones, two columns from `lg` (info plus password in the main column, links in the aside). Keep the loading and error branches.
- [ ] **Step 9:** Update `settings-save.spec.ts` and `settings-password.spec.ts` to the new labels only where they changed; run all three specs; expect PASS.
- [ ] **Step 10:** `grep` the deleted symbols across `apps/app/src` and `docs` (`IdentityCard`, `useIdentityCard`, `AccountGlance`, `SettingsPanel`); expect no hits.

### Task 3: Finance primitives and pages (payments and wallet transactions)

**Files:**
- Rewrite: `apps/app/src/shared/components/finance/*`
- Rewrite: `features/payment/components/history/*`, `features/wallet/components/transactions/*`
- Keep unchanged: `use-payments-page.ts`, `use-wallet-transactions-page.ts`, all query hooks and services
- Test: `finance-pages.spec.ts` (update), `payment-history.spec.ts` (update), `wallet-transactions.spec.ts` (new, in `features/wallet/_tests/`)

**Interfaces:**
- Produces: `FinancePageHeader({ title, description, meta? })`, `FinanceToolbar({ search, filters, onClear })` (props stay close to today's), `FinanceTable<T>({ columns, rows, onRowAction })`, `FinanceList` (mobile card list), `PaginationFooter`, `FinanceEmpty/Error/Loading`.

- [ ] **Step 1: Write failing `wallet-transactions.spec.ts`** for Review Focus items 5 and 6: 0 rows shows the empty state and no pagination; a failed request shows an error with a retry button that refetches; search with no matches shows "clear filters"; at 390px the table is not in the DOM and the list is, with no horizontal page scroll.
- [ ] **Step 2: Run; expect FAIL** (wallet has no spec today, so confirm which parts already pass and keep those).
- [ ] **Step 3: Primitives.** `FinancePageHeader` is a plain title row (no hero art). `FinanceToolbar` uses kit `Input` (search, `clearable`) and a chip row of filters inside a horizontal `ScrollArea`. `FinanceTable` uses the kit `Table` inside `ScrollArea`; row actions are real buttons. `FinanceList` is a stack of `Card` rows in `glass-flat` for the mobile layout. The table is shown from `md`, the list below it (one rendered at a time, via the existing `useViewportBreakpoint`, not two hidden trees).
- [ ] **Step 4: Summary tiles** (`payment-summary`, `wallet-summary`): one row of at most three stat tiles using `Card` and `Typography`; numbers use `formatLocalizedNumber` / `formatTokenAmount` as today.
- [ ] **Step 5: Rebuild** `PaymentHistoryPage`, `PaymentArchive`, `PaymentTable`, `PaymentMobileList`, `PaymentStatus` (kit `Badge` with status tone), and the wallet equivalents on the primitives. Keep `data-finance-page` and `data-finance-archive` hooks if the specs use them.
- [ ] **Step 6:** `PaymentDetailsDialog` and `PaymentReceipt`: confirm they use kit `Dialog` with `closeLabel`, return focus to the opening row, and scroll inside `DialogBody`. Fix only what the check shows.
- [ ] **Step 7:** Update `finance-pages.spec.ts` and `payment-history.spec.ts` for changed names; run them plus the new spec; expect PASS.
- [ ] **Step 8:** Delete the finance hero art and any helper that nothing imports (`grep` each export before deleting).

### Task 4: Rules audit, i18n cleanup, docs

**Files:**
- Modify: `apps/app/src/shared/i18n/locales/fa.json` (targeted removal of unused `pages.profile.settings.card*`, `hero*`, `overview*` keys; do not open the file whole)
- Modify: `.agents/skills/perpix-ui-kit/SKILL.md` only if a new rule was learned

- [ ] **Step 1:** Run the style audit on the touched trees: `grep -rnE "backdrop-blur|backdrop-filter|rounded-\[|text-\[[0-9]+px|#[0-9a-fA-F]{3,6}|transition-all|bg-white/" apps/app/src/features/user apps/app/src/pages/profile apps/app/src/shared/components/finance apps/app/src/features/payment/components apps/app/src/features/wallet/components`; expect no hits that this work introduced.
- [ ] **Step 2:** For each removed i18n key, `grep` its path across `apps/app/src`; delete only keys with zero references; check JSON still parses (`python3 -c "import json;json.load(open(...))"`).
- [ ] **Step 3:** Blur budget: open each route at 390×844 and count `backdrop-filter` elements with `getComputedStyle` in a temporary spec (floating nav, plus at most one overlay); expect at most 3.
- [ ] **Step 4:** Real typecheck, kit tests (`cd packages/ui && pnpm test`), then the touched Playwright specs together; `pnpm exec vp fmt` on touched files only.
- [ ] **Step 5:** Screenshots at 390×844 and 1440×900 in light and dark (`?fx=lite` too) for all three routes; compare with the Task 0 "before" shots; check RTL alignment, focus rings, and that every scroller has a visible kit scrollbar.
- [ ] **Step 6:** `graphify update .`, then report: files changed, validation, risks. No commit until the user says so.

## Decisions to confirm (my calls; correct any)

1. **Delete the flipping 3D identity card** (and its 507-line CSS module). It is decorative, costs a CSS Module that the rules forbid, and duplicates the name and phone shown elsewhere. Replaced by a compact `ProfileHeader`. If you want a signature visual, it can return later as a small scene in the allowed art-scene list.
2. **Settings page stops showing wallet balance and plan** (the sidebar plan card already shows them); it keeps links to the two history pages.
3. **Finance pages lose the hero art** and become title, summary tiles, toolbar, list.
4. **Routes, schema, services and query hooks are untouched**, so no API or router risk.
5. **Execution method:** native (one session), then one independent review of the whole branch, because Tasks 2 and 3 share the new primitives and `SettingsSection`/`FinancePageHeader` names.

## Self-review

- Spec coverage: frame (Task 1), settings (Task 2), payments and wallet (Task 3), rules, i18n and docs (Task 4), safety net (Task 0). Review Focus items 1–3 are tested in Task 2, 5–6 in Task 3, 4 and 7 are checked by the existing password and save specs plus the Task 4 screenshots and keyboard pass.
- Names used later match their definitions: `ProfileTabs`, `ProfileHeader`, `SettingsSection`, `AccountLinks`, `FinancePageHeader`, `FinanceToolbar`, `FinanceTable`, `FinanceList`.
