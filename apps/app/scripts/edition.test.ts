import { expect, test } from "vite-plus/test";

import { findForbidden, resolveEdition } from "./edition";

const src = (path: string) => `/repo/apps/app/src/${path}`;
const generation = src("features/generation/index.ts");
const checkout = src("pages/checkout/page.tsx");
const studio = src("pages/studio/page.tsx");
const all = [generation, checkout, studio];
const forbiddenIn = (env: Parameters<typeof resolveEdition>[0]) =>
  findForbidden(all, resolveEdition(env).forbidden);

test("the website keeps everything", () => {
  expect(forbiddenIn({})).toEqual([]);
});

test("our own APK sells, but has no generation pages", () => {
  expect(forbiddenIn({ VITE_APP_EDITION: "studio" })).toEqual([generation]);
});

test("a store build is the studio edition without sales", () => {
  const env = { VITE_APP_STORE: "bazaar" };
  expect(forbiddenIn(env)).toEqual([generation, checkout]);
  expect(resolveEdition(env).conditions).toEqual(
    expect.arrayContaining(["perpix-studio", "perpix-store"]),
  );
});

test("a wrong name stops the build", () => {
  expect(() => resolveEdition({ VITE_APP_STORE: "bazar" })).toThrow();
  expect(() => resolveEdition({ VITE_APP_EDITION: "studo" })).toThrow();
  expect(() =>
    resolveEdition({ VITE_APP_EDITION: "web", VITE_APP_STORE: "myket" }),
  ).toThrow();
});
