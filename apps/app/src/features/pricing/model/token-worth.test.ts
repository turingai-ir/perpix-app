import { describe, expect, it } from "vite-plus/test";

import { getTokenWorth } from "./token-worth";

const model = (
  name: string,
  supported_outputs: ("IMAGE" | "VIDEO")[],
  max_cost: number,
) => ({ name, display_name: name, supported_outputs, max_cost });
const models = [
  model("dear-image", ["IMAGE"], 200_000),
  model("image", ["IMAGE"], 30_000),
  model("video", ["VIDEO"], 400_000),
];

describe("getTokenWorth", () => {
  it("counts the cheapest model of each kind and rounds down", () => {
    expect(getTokenWorth(1_000_000, models)).toEqual([
      { output: "IMAGE", modelName: "image", count: 33 },
      { output: "VIDEO", modelName: "video", count: 2 },
    ]);
  });
  it("only counts models the plan opens", () => {
    expect(getTokenWorth(1_000_000, models, ["dear-image"])).toEqual([
      { output: "IMAGE", modelName: "dear-image", count: 5 },
    ]);
  });
  it("promises nothing it cannot pay for or has no price for", () => {
    expect(getTokenWorth(10_000, models)).toEqual([]);
    expect(getTokenWorth(10_000, [model("free", ["IMAGE"], 0)])).toEqual([]);
  });
});
