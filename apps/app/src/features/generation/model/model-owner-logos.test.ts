import { expect, test } from "vite-plus/test";

import { MODEL_OWNER_LOGOS } from "@perpix/ui/lib/model-owner-logos";
import { aiRegistryModelOwnerEnumValues } from "@/shared/api/api";

test("every model owner of the API has a mark", () => {
  const missing = aiRegistryModelOwnerEnumValues.filter(
    (owner) => !MODEL_OWNER_LOGOS[owner]?.src,
  );
  expect(missing).toEqual([]);
});
