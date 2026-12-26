import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";

import { expect, test } from "vite-plus/test";

/**
 * One UI for the website and the app (docs/EDITIONS.md). Only the files below may ask which build or device they
 * are in. Before adding one, make sure it is a page or section one build lacks, or logic the phone or a store
 * requires. Never a different look, layout or label.
 */
const ALLOWED = {
  "which pages, sections, menu items and plans a build has": [
    "app/router/route-preload.ts",
    "app/router/router.tsx",
    "features/app-layout/components/mobile-back-button.tsx",
    "features/app-layout/components/mobile-bottom-nav.tsx",
    "features/app-layout/components/phone-menu/index.tsx",
    "features/app-layout/components/sidebar/content.tsx",
    "features/app-layout/components/sidebar/navigation.tsx",
    "features/app-layout/components/sidebar/plan-card.tsx",
    "features/app-layout/model/phone-places.ts",
    "features/auth/components/login-shell.tsx",
    "features/pricing/components/pricing.tsx",
    "features/pricing/hooks/use-paid-plans.ts",
    "features/user/components/profile-tabs.tsx",
    "features/user/components/settings/appearance-settings.tsx",
    "pages/profile/layout.tsx",
  ],
  "what the phone does differently: files, updates, payment, its WebView": [
    "app/router/version-check.ts",
    "features/ai-task-events/hooks/use-ai-task-notifications.ts",
    "features/app-runtime/services/cleanup-offline-support.ts",
    "features/app-runtime/services/register-asset-sw.ts",
    "features/legal/components/legal-link.tsx",
    "features/media-uploader/components/media-file-picker-dialog.tsx",
    "features/payment/hooks/use-leave-when-paid.ts",
    "features/payment/hooks/use-payment-events.ts",
    "features/payment/hooks/use-payment-result.ts",
    "features/studio/services/deliver-export.ts",
    "pages/payment/result/page.tsx",
    "shared/utils/download-file.ts",
  ],
  "what a store forbids: buying, and recording the session": [
    "features/app-layout/components/sidebar/plan-card-balance.tsx",
    "features/app-layout/components/sidebar/user-profile-menu.tsx",
    "features/app-layout/model/support-link.ts",
    "features/pricing/components/subscription-nudge.tsx",
    "features/pricing/hooks/use-pricing-feature.ts",
    "features/studio/hooks/use-export-limits.ts",
    "features/studio/objects/caption/auto-caption-button.tsx",
    "features/studio/objects/caption/create-caption-options.tsx",
    "features/studio/objects/caption/quota/use-caption-nudge.ts",
    "features/wallet/components/transactions/wallet-hero.tsx",
    "features/wallet/components/wallet-next-step.tsx",
    "features/wallet/hooks/use-wallet-charge-dialog.ts",
    "shared/lib/analytics/index.ts",
  ],
};

/** Where those questions are defined and answered. */
const OWNERS =
  /^(app\/edition\/|shared\/platform\/|shared\/lib\/(app-store|platform)\.ts$|vite-env\.d\.ts$)/;

const ASKS =
  /\b(isNativeCapacitor|isStoreBuild|getAppStore|getPlatformKind|isNativePlatform|getPlatform|VITE_APP_EDITION|VITE_APP_STORE)\b|["']#edition|["']@capacitor\/core["']/;

const src = join(import.meta.dirname, "../src");

function filesThatAsk() {
  return readdirSync(src, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(sep).join("/"))
    .filter((file) => /\.tsx?$/.test(file))
    .filter((file) => !/(^|\/)_tests\/|\.(test|spec)\.tsx?$/.test(file))
    .filter((file) => !OWNERS.test(file))
    .filter((file) => ASKS.test(readFileSync(join(src, file), "utf8")))
    .sort();
}

test("only the listed files ask which build or device they are in", () => {
  expect(filesThatAsk()).toEqual(Object.values(ALLOWED).flat().sort());
});

test("the studio edition takes nothing from the website's, which the build would refuse", () => {
  const imports = readdirSync(join(src, "app/edition/studio")).filter((file) =>
    /["']\.\.\/web["'/]|edition\/web/.test(
      readFileSync(join(src, "app/edition/studio", file), "utf8"),
    ),
  );
  expect(imports).toEqual([]);
});
