import { expect, test } from "vite-plus/test";

import { MODEL_OWNER_LOGOS } from "@perpix/ui/lib/model-owner-logos";

test("every configured model owner logo has a source", () => {
  const owners = Object.keys(MODEL_OWNER_LOGOS) as Array<
    keyof typeof MODEL_OWNER_LOGOS
  >;
  expect(owners.length).toBeGreaterThan(0);
  const missing = owners.filter((owner) => !MODEL_OWNER_LOGOS[owner]?.src);
  expect(missing).toEqual([]);
});
