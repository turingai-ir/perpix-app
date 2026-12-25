import { beforeEach, expect, test, vi } from "vite-plus/test";

import {
  forgetPlanPurchase,
  movePlanPurchase,
  readPlanPurchase,
  rememberPlanPurchase,
} from "./plan-purchase";

beforeEach(() => {
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => kept.get(key) ?? null,
    setItem: (key: string, value: string) => void kept.set(key, value),
    removeItem: (key: string) => void kept.delete(key),
  });
});

test("only the payment that was for a plan is one", () => {
  rememberPlanPurchase({ executionUuid: "a", kind: "caption" });
  expect(readPlanPurchase("a")).toBe("caption");
  expect(readPlanPurchase("wallet-charge")).toBeNull();
  expect(readPlanPurchase(undefined)).toBeNull();
});

test("paying again keeps what it was for", () => {
  rememberPlanPurchase({ executionUuid: "a", kind: "core" });
  movePlanPurchase("a", "b");
  expect(readPlanPurchase("b")).toBe("core");
  movePlanPurchase("wallet-charge", "c");
  expect(readPlanPurchase("c")).toBeNull();
});

test("nothing is left after signing out, and a broken record is no plan", () => {
  rememberPlanPurchase({ executionUuid: "a", kind: "core" });
  forgetPlanPurchase();
  expect(readPlanPurchase("a")).toBeNull();
  localStorage.setItem("perpix:plan-purchase", "{");
  expect(readPlanPurchase("a")).toBeNull();
});
