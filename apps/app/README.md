# PerPix app

React + TypeScript + Vite. Run `pnpm dev:app` from the repository root.

Linting and formatting use the shared `@perpix/tooling` package with Oxlint and Oxfmt.

## Android

The Android app is this web build inside Capacitor (`capacitor.config.ts`, `android/`). Native code is reached only through `src/shared/platform`.

- `pnpm --filter perpix-app android:apk` builds a debug APK that installs next to the released app.
- `pnpm --filter perpix-app android:release` builds the signed APK. The key is read from `~/.config/perpix-android/keystore.properties`, or the file named by `PERPIX_ANDROID_KEYSTORE`. **Back this folder up:** without the same key no update installs over the released app.
- `android:bazaar` and `android:myket` build the versions for those stores. Never upload the website's APK there: see [docs/ANDROID_STORES.md](docs/ANDROID_STORES.md).
- `public/.well-known/assetlinks.json` holds that key's fingerprint, and must be live on `app.perpixai.ir` for the bank to return users to the app.
- To announce a release, upload the APK and set its `version` and https `url` in `public/android.json`; older apps then offer it.

See the [workspace guide](../../README.md) for commands and configuration.
