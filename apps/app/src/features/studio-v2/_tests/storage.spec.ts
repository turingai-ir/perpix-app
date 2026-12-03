import { expect, test } from "@playwright/test";

const A = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0";
const B = "bbbbbbbb-4f50-4162-8394-a5b6c7d8e9f0";
const AB = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f1";

const LOCAL = "/src/features/studio-v2/storage/local-store.ts";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async (path) => {
    const { localStore } = await import(/* @vite-ignore */ path);
    await localStore.purgeAll();
  }, LOCAL);
});

test.describe("local store", () => {
  test("a value comes back as it was put", async ({ page }) => {
    const value = await page.evaluate(
      async ([path, a]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.put(a, "draft", "current", { n: 1 });
        return localStore.get(a, "draft", "current");
      },
      [LOCAL, A],
    );
    expect(value).toEqual({ n: 1 });
  });

  test("putMany writes every entry, or none when one cannot be stored", async ({
    page,
  }) => {
    const result = await page.evaluate(
      async ([path, a]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.putMany(a, [
          { kind: "export-chunk", id: "j/1", value: 1 },
          { kind: "export-chunk", id: "j/2", value: 2 },
          { kind: "export-chunk", id: "j/3", value: 3 },
        ]);
        const stored = await localStore.list(a, "export-chunk");
        let failed = false;
        try {
          await localStore.putMany(a, [
            { kind: "snapshot", id: "x", value: 1 },
            { kind: "snapshot", id: "y", value: () => undefined },
          ]);
        } catch {
          failed = true;
        }
        return {
          stored: stored.length,
          failed,
          snapshots: await localStore.list(a, "snapshot"),
        };
      },
      [LOCAL, A],
    );
    expect(result).toEqual({ stored: 3, failed: true, snapshots: [] });
  });

  test("one design's prefix does not reach another's", async ({ page }) => {
    const listed = await page.evaluate(
      async ([path, a, ab]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.put(a, "draft", "current", 1);
        await localStore.put(ab, "draft", "current", 2);
        return localStore.list(a);
      },
      [LOCAL, A, AB],
    );
    expect(listed).toEqual([`design/${A}/draft/current`]);
  });

  test("purging a design takes only that design", async ({ page }) => {
    const left = await page.evaluate(
      async ([path, a, b]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.put(a, "draft", "current", 1);
        await localStore.put(b, "draft", "current", 2);
        await localStore.purgeDesign(a);
        return localStore.allDesignIds();
      },
      [LOCAL, A, B],
    );
    expect(left).toEqual([B]);
  });

  test("touch makes the record and keeps a known expiry", async ({ page }) => {
    const metas = await page.evaluate(
      async ([path, a]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.touch(a, { expireAt: 5000 });
        const first = await localStore.readMeta(a);
        await localStore.touch(a, { expireAt: undefined });
        const second = await localStore.readMeta(a);
        await localStore.touch(a, { expireAt: null });
        const third = await localStore.readMeta(a);
        return [first.expireAt, second.expireAt, third.expireAt];
      },
      [LOCAL, A],
    );
    expect(metas).toEqual([5000, 5000, null]);
  });

  test("purging everything leaves nothing, and the store still works", async ({
    page,
  }) => {
    const after = await page.evaluate(
      async ([path, a, b]) => {
        const { localStore } = await import(/* @vite-ignore */ path);
        await localStore.put(a, "draft", "current", 1);
        await localStore.putGlobal("benchmark", { fast: true });
        await localStore.put(b, "draft", "current", 2);
        await localStore.purgeAll();
        const empty = await localStore.allKeys();
        await localStore.put(a, "draft", "current", 3);
        return { empty, again: await localStore.get(a, "draft", "current") };
      },
      [LOCAL, A, B],
    );
    expect(after).toEqual({ empty: [], again: 3 });
  });
});
