import { expect, test } from "vite-plus/test";

import { cn } from "../src/lib/utils.ts";

test("a caller can undo a component's touch size", () => {
  expect(cn("h-9 pointer-coarse:h-touch", "h-auto pointer-coarse:h-auto")).toBe(
    "h-auto pointer-coarse:h-auto",
  );
  expect(cn("pointer-coarse:size-touch-lg", "pointer-coarse:size-6")).toBe(
    "pointer-coarse:size-6",
  );
});
