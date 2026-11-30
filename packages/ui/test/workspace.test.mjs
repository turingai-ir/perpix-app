import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "vite-plus/test";

for (const app of ["app", "admin"]) {
  test(`${app} resolves the shared source and styles`, () => {
    const require = createRequire(
      new URL(`../../../apps/${app}/package.json`, import.meta.url),
    );
    for (const entry of [
      "components/accordion",
      "components/alert",
      "components/alert-dialog",
      "components/bottom-navigation",
      "components/breadcrumb",
      "components/button-group",
      "components/card",
      "components/chart",
      "components/chip",
      "components/context-menu",
      "components/divider",
      "components/link",
      "components/menubar",
      "components/number-field",
      "components/radio-group",
      "components/scroll-area",
      "components/table",
      "components/textarea",
      "components/toggle",
      "components/toggle-group",
      "components/toolbar",
      "components/typography",
      "dastkhat.css",
      "globals.css",
    ]) {
      assert.ok(
        require.resolve(`@perpix/ui/${entry}`).includes("/packages/ui/src/"),
      );
    }
  });
}
