import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { apiClient } from "@/shared/api";

import { fetchHighlights } from "./highlights";

vi.mock("@/shared/api", () => ({ apiClient: { POST: vi.fn() } }));

const post = vi.mocked(apiClient.POST);

describe("fetchHighlights", () => {
  beforeEach(() => {
    post.mockResolvedValue({ data: { key_indices: [], emojis: [] } } as never);
  });

  it("sends a word's suggested emoji only while its text is the one it was heard as", async () => {
    const hint = { text: "قهوه", emoji: "☕" };

    await fetchHighlights(
      [
        { text: "قهوه", startMs: 0, endMs: 300, hint },
        { text: "چای", startMs: 400, endMs: 700, hint },
      ],
      "medium",
    );

    const [, options] = post.mock.calls[0] as unknown as [
      string,
      { body: { words: { suggested_emoji?: string }[] } },
    ];
    expect(options.body.words.map((word) => word.suggested_emoji)).toEqual([
      "☕",
      undefined,
    ]);
  });
});
