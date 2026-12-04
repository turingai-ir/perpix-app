import { expect, test } from "@playwright/test";

/** A ten-second video, shown from 2 s to 6 s of the design, starting 1 s into its file. */
const CLIP = { start: 2, duration: 4, offset: 1, mediaDuration: 10 };

const retime = (page: import("@playwright/test").Page, timing: object) =>
  page.evaluate(
    async ([clip, next]) => {
      const { retimeVideo } =
        await import("/src/features/studio-v2/objects/video/video-model.ts");
      type Video = Parameters<typeof retimeVideo>[0];
      const { start, duration, offset } = retimeVideo(
        clip as unknown as Video,
        next as Parameters<typeof retimeVideo>[1],
      );
      return { start, duration, offset };
    },
    [CLIP, timing] as const,
  );

test.beforeEach(async ({ page }) => page.goto("/"));

test("a video's start trimmed within its file shows earlier footage", async ({
  page,
}) => {
  expect(await retime(page, { start: 1.5, duration: 4.5 })).toEqual({
    start: 1.5,
    duration: 4.5,
    offset: 0.5,
  });
});

test("a video's start pulled past its first frame carries the whole clip back", async ({
  page,
}) => {
  expect(await retime(page, { start: 0, duration: 6 })).toEqual({
    start: 0,
    duration: 5,
    offset: 0,
  });
});

test("a video's end pulled past its last frame carries the whole clip on", async ({
  page,
}) => {
  expect(await retime(page, { start: 2, duration: 12 })).toEqual({
    start: 5,
    duration: 9,
    offset: 1,
  });
});

test("a moved video keeps its length and where it starts in its file", async ({
  page,
}) => {
  expect(await retime(page, { start: 7, duration: 4 })).toEqual({
    start: 7,
    duration: 4,
    offset: 1,
  });
});
