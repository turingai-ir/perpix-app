import { describe, expect, it } from "vite-plus/test";
import { isLlmModel } from "./model-kind";

const text = { supported_outputs: ["TEXT"], modes_supported: {} };
const image = { supported_outputs: ["IMAGE"], modes_supported: {} };
const bare = { modes: {} };
const media = { modes: { text_to_image: {} } };

describe("isLlmModel", () => {
  it("treats a text-only model without modes as an LLM, priced or not", () => {
    expect(isLlmModel(text, [bare], false)).toBe(true);
    expect(isLlmModel(text, [], false)).toBe(true);
  });

  it("treats an image model as media until it is priced per token", () => {
    expect(isLlmModel(image, [bare], false)).toBe(false);
    expect(isLlmModel(image, [bare], true)).toBe(true);
  });

  it("treats any link with modes as media", () => {
    expect(isLlmModel(text, [bare, media], true)).toBe(false);
  });

  it("treats a text model with model-level modes (speech to text) as media", () => {
    const stt = { ...text, modes_supported: { speech_to_text: {} } };
    expect(isLlmModel(stt, [bare], false)).toBe(false);
  });
});
