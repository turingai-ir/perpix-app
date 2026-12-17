import { describe, expect, it } from "vite-plus/test";

import { servedModes, switchedOffModes } from "./link-modes";

const link = { modes: { _shared: {}, llm: {}, text_to_image: {} }, workflow_modes: [] };

describe("link modes", () => {
  it("never counts the shared or llm blocks as served modes", () => {
    expect(servedModes(link)).toEqual(["text_to_image"]);
  });

  it("does not flag the llm block as a switched-off mode", () => {
    expect(switchedOffModes(link)).toEqual(["text_to_image"]);
  });
});
