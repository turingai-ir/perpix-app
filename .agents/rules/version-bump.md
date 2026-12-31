## Automatic Patch Version Bump

`apps/app/vite.config.ts` emits `dist/version.json` and `__APP_BUILD_ID__` from `apps/app/package.json`'s `version` field so deployed clients detect new builds and avoid stale-chunk errors.

- `.githooks/pre-commit` automatically increments the patch version in `apps/app/package.json` whenever staged files include `apps/app/` (unless `"version"` was already bumped in the staged diff).
- If `.githooks` is not active (`git config core.hooksPath` is unset), enable it with `git config core.hooksPath .githooks` or bump the patch version in `apps/app/package.json` manually before committing.
