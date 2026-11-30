import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "vite-plus/test";

for (const app of ["app", "admin"]) {
  test(`${app} resolves the shared source and styles`, () => {
    const require = createRequire(
      new URL(`../../../apps/${app}/package.json`, import.meta.url),
    );
    for (const entry of [
      "components/alert",
      "components/bottom-navigation",
      "components/breadcrumb",
      "components/card",
      "components/chart",
      "components/chip",
      "components/divider",
      "components/link",
      "components/menubar",
      "components/table",
      "components/textarea",
      "components/typography",
      "globals.css",
    ]) {
      assert.ok(
        require.resolve(`@perpix/ui/${entry}`).includes("/packages/ui/src/"),
      );
    }
  });
}
