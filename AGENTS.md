# PerPix Frontend Agent Instructions

## Repository Layout (monorepo)

- This is a pnpm + Vite+ (`vp`) workspace: `apps/app` (the user app), `apps/admin` (the admin panel) and `packages/*` (code both use, such as `@perpix/caption-renderer`).
- Every path below that says `package.json`, `src/`, `docs/` or `scripts/` means the one inside `apps/app` (or `apps/admin` when the task is about the admin panel).
- Run commands from the repository root with `pnpm dev:app`, `pnpm dev:admin`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, or inside one app with `pnpm --filter <name> <script>`.
- Toolchain is Vite+: `vp dev`/`vp build` (Vite + Rolldown + Oxc), `vp test` (Vitest, import from `vite-plus/test`), `vp lint`/`vp fmt` (Oxlint/Oxfmt, configured only in the root `vite.config.ts`), `vp run` for tasks (replaces Turborepo) and `vpx` for TypeScript scripts. Import from `vite-plus`, not `vite`/`vitest`. Requires Node 24 (`.nvmrc`).
- Shared code goes in `packages/*` and is imported by its package name; never import across `apps/*`.

## Source of Truth

- Follow the actual dependencies, versions and scripts in `package.json`.
- Follow existing project patterns before introducing new architecture.
- Do not install, upgrade or remove dependencies unless explicitly requested.
- Detailed architecture requirements are stored in:
  `docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md`

## One look, web and app

- The website and the Android app are one UI. A screen has one design; editions differ only in which features and menu items they have (`apps/app/src/app/edition/`, `apps/app/docs/EDITIONS.md`).
- Platform checks (`isNativeCapacitor`) are for what the phone does (files, sharing, converting), never for how a screen looks.

## Local Development URL

- Always run and share the app at `http://localhost:5173/`.
- Use `pnpm dev`; keep port 5173 strict. Do not switch host or fall back to another port when it is occupied.
- The preview server also uses `localhost:5173`; stop the existing project server before switching between dev and preview.

## Context Discipline

- Read only files directly related to the current task.
- Search for symbols and usages before opening complete files.
- Do not scan the entire repository unless architectural analysis is required.
- Never inspect `node_modules`, `dist`, `coverage` or generated output directories.
- Keep terminal output limited to actionable errors and relevant results.
- Do not modify or refactor unrelated code.
- Before reading more than five files, confirm they are necessary for the task.
- Never print an entire large file when a focused excerpt is sufficient.
- Treat `src/shared/api/api.ts` as a large generated file. Never read it completely; search for the exact symbol, type or endpoint and inspect only the relevant section.
- Do not edit `src/shared/api/api.ts` manually unless explicitly requested.
- Never read `src/shared/i18n/locales/fa.json` completely. Search for the exact translation key and inspect only nearby entries.
## UI skills

Choose the skills relevant to the component or review from `.agents/skills/`.

- **PerPix UI standard (always first)** — Read `perpix-ui-kit` before any work in `packages/ui`, Storybook, or a screen migrating to `@perpix/ui`. Motion rules live in `packages/ui/MOTION.md`.

- **Shared components and themes** — Use `better-ui` for surfaces and component states, and `better-colors` for semantic tokens. In Storybook, inspect the same component in light and dark themes over its intended backdrops. Provide a solid surface when transparency is reduced or blur is unavailable.
- **Interaction and motion** — Use `animate` for interaction design; UI motion is CSS-only per `packages/ui/MOTION.md`. `gsap-web` is only for the canvas studio's seekable timelines (never in `packages/ui`): use the workspace GSAP imports and scope cleanup with `useGSAP`. Respect reduced motion and keep controls usable throughout the transition.
- **Performance review** — Use `review-animations` to evaluate transitions. Profile representative interactions on a mobile viewport, especially large blurred surfaces and scroll effects.
- **React** — Use `vercel-composition-patterns` for component APIs and `vercel-react-best-practices` for rendering performance (skip its Next.js-only rules).
- **Accessibility** — Use `accessibility` for a WCAG 2.2 audit and `better-accessibility` for keyboard operation, focus management, accessible names and state announcements. Use `better-colors` to measure contrast against the rendered backdrop. Exercise RTL and responsive states with `perpix-responsive-qa`.

## Styling

- Build reusable PerPix UI in `packages/ui/src/components` and import it from `@perpix/ui/components/*`. Use the shadcn workspace configuration with project-owned components. Pass data, localized labels, and callbacks through props. Keep API clients, stores, routing and business logic in the consuming app.
- Accept `className` and merge it with defaults using `cn` from `@perpix/ui/lib/utils`. Use logical spacing and alignment for RTL.
- Use semantic colors from `packages/ui/src/styles/tokens.css` and map new tokens in the adjacent `theme.css`. Each app imports `@perpix/ui/globals.css` and can override tokens locally.
- Mobile-first (`sm:`/`md:`/`lg:`); coarse-pointer sizes are handled inside `shared/ui` (`pointer-coarse:`), do not hand-size touch targets.
- Shared keyframes live in `packages/ui/src/styles/theme.css` (`--animate-*`). The only allowed CSS Modules are animated art scenes (list and rules: `docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md` §3).
- Tests select by role, text or `data-*` hooks, never by styling classes.
- Performance budget (phones first; enforced by `packages/ui/test/glass-budget.test.mjs`): at most 3 blurred (`glass`) surfaces visible at once on mobile (floating header, bottom nav, one open overlay). Buttons, badges, chips, cards, tabs lists and anything inside a scrolling list use `glass-flat` (no blur). Components never declare `backdrop-filter`; only the `glass*` utilities do, and they drop blur under `<html data-fx="lite">`, `data-canvas-busy` and reduced transparency.
- Visual tier: `<html data-fx="full|lite">` is set by `apps/app/src/shared/lib/visual-quality` (hardware detection, scroll-jank auto-downgrade, `?fx=lite|full` for QA). Do not build another tier system; react to `data-fx`. In `lite` the fluid WebGL backdrop is off and decorative loops stop after one pass (keep a functional loop with `data-keep-motion`).
- Looping animations animate only `transform` and `opacity`. Use `--motion-dir` (1 or -1 in RTL) for horizontal transforms.
- Design language (Apple HIG as reference): `docs/agent-guides/DESIGN_LANGUAGE.md`. Read it before new pages, redesigns or any change that picks a font size, radius, shadow or colour. Pick a role, never a pixel value; do not add `text-[..px]`, `rounded-[..]`, `#hex` or `transition-all`.

## Code Standards

- Use TypeScript without introducing `any`.
- Prefer readable, straightforward React code.
- Avoid nested ternary expressions.
- Use the Rule of Three before creating shared abstractions.
- Preserve accessibility, RTL and existing localization conventions.
- User-visible text must follow the project's existing i18n system.
- Components must not perform direct API calls when existing services and hooks handle them.
- Cross-feature imports must use the feature's public `index.ts` API.
- Reuse existing components, hooks and utilities before creating new ones.
- Do not introduce new architectural patterns without a clear project requirement.

## File Scope

- New or substantially modified components and hooks should remain focused and preferably below 100 logical lines.
- Split files only when they contain multiple responsibilities.
- Do not refactor unrelated legacy files solely to satisfy a line limit.
- Make the smallest change that completely solves the requested task.

## Detailed Architecture Trigger

Read `docs/agent-guides/FRONTEND_ARCHITECTURE_FULL.md` before working on:

- API integrations or generated API contracts
- Jotai or TanStack Query state
- Offline-first behavior
- IndexedDB persistence
- PWA or service workers
- React Konva or performance-sensitive canvas code
- Feature boundaries or architectural changes
- Large cross-file refactors

Do not load the complete architecture document for isolated text, color, spacing or simple UI changes.

## Testing Strategy

Always begin with the smallest relevant validation.

### Trivial UI Changes

For text, color, spacing or isolated styling changes:

- Do not create a new test unless behavior changes.
- Run only the smallest relevant lint or type validation.
- Do not run the complete build or Playwright suite unless requested.

### Behavioral Changes

For interactions, bug fixes or business logic:

- Add or update the relevant test.
- Follow Red-Green-Refactor when practical.
- Run targeted tests for the affected feature.
- Do not run unrelated test suites.

### Critical Changes

For API, offline behavior, persistence, routing, authentication, canvas or shared architecture:

- Read the complete architecture document.
- Apply its TDD and resiliency requirements.
- Run the relevant build, lint and Playwright validations.
- Run `generate-api` only when API contracts are involved.
- Run the complete verification suite before merge or when explicitly requested.

## Terminal and Tool Output

- Use targeted searches instead of repository-wide file reads.
- Prefer concise commands and filtered output.
- Do not include complete build logs when only a small error section is relevant.
- Do not repeatedly run successful commands without a concrete reason.
- Stop and report the blocker when additional broad analysis is required.

## Completion Report

Keep the final response concise and include:

- Files changed
- Validation performed
- Important risks or remaining work

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

## Agent tooling

- Tools are pinned in `mise.toml`: `mise trust && mise install && mise run ai:setup`.
- `rtk` condenses shell output. Claude Code runs it through a hook; other agents prefix noisy commands with `rtk` (`rtk git status`). `rtk bypass <cmd>` runs one command unfiltered.
- `headroom` is available as an MCP server (`headroom_compress`, `headroom_retrieve`). The full compression proxy is opt-in: `mise run ai:claude` / `mise run ai:codex`.
- TokenEconomizer is a user-level plugin; check it with `/tokeneconomizer:status`.
- `task-observer` (`.agents/skills/task-observer`, v3.16.4, CC BY 4.0, rebelytics/one-skill-to-rule-them-all) is activated by the block below.

```text
(task-observer activation block — template of v3.15.0)
Before the first tool call of any session, the first turn after a
compaction included, and before writing or proposing a plan, invoke the
task-observer skill AND run its Session Start Protocol: loading alone
activates nothing, and a harness note not to re-execute earlier skills does
not cover this protocol. The first call is one batch: an `ls` of the
workspace path below, the skill load and its per-skill lookup,
  bash ".agents/skills/task-observer/scripts/skill-load.sh" "$HOME/.perpix-observer" task-observer
with both paths filled in at install. A host that requires its plan call
first puts it in that batch, the protocol as its first item, revised after
the scan. Every turn with a tool call counts,
however simple it looks. Report a step you did not run in one line before
the answer when the user can act on it; every skipped step is recorded in
skill-observations/session-starts.log for the user. If the skill does not
resolve, tell the user in your first reply, never only in a log, naming the
probe (the skill listing, or the directory on disk); re-check the listing
on every later turn with a tool call and run the protocol the first time it
resolves. On disk but unlisted, or refused ("Unknown skill"): read its
SKILL.md directly and run the protocol; that is the activation, said once.

After each task, list this session's observation records and append, in the
same turn, a one-line summary of it to skill-observations/checkpoints.log
(ids and titles, or "none logged" plus one line per user correction and per
incident, each with why it is not an observation), never from memory. The
reply names what was logged, or that nothing was, in one line; details are
in that file. It catches a skill that never ran.

The task-observer workspace for this project (the folder that CONTAINS
skill-observations/, not skill-observations/ itself) is:
  $HOME/.perpix-observer (expand $HOME to the absolute path)
Every path the skill uses derives from that root, never from the working
directory. A subagent dispatched by a session that runs this protocol, or
a run whose environment sets TASK_OBSERVER_ROLE=child, does not run it and
does not write to the log; it reports its findings to its caller. Another
agent tool that reads this file only as a fallback for its own rules
skips this block.
```
