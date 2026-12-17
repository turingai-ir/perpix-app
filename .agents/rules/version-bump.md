## Automatic Patch Version Bump

`apps/app/vite.config.ts` emits `dist/version.json` and `__APP_BUILD_ID__` from `apps/app/package.json`'s `version` field so deployed clients detect new builds and avoid stale-chunk errors.

Rules:
- Whenever you commit changes that modify anything under `apps/app/` (unless `apps/app/package.json` `version` was already bumped for this change or the user explicitly says not to), increment the patch number in `apps/app/package.json` by 1 (e.g. `0.7.1` -> `0.7.2`) and stage `apps/app/package.json` in the same commit.
- Never leave `apps/app/` code changes committed with the previous `version`, otherwise clients on the old build will not detect the update via `/version.json`.
