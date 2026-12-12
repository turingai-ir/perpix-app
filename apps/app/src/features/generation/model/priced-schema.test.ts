import { describe, expect, test } from "vite-plus/test";
import { isConfigValid } from "@/features/dynamic-config/model/form-schema";
import { getModelDynamicConfig } from "./model-dynamic-config";
import { pricedSchema } from "./priced-schema";

const prompt = { type: "string", minLength: 2 };

const { configSchema } = getModelDynamicConfig({
  modes: {
    text_to_video: {
      value: "text_to_video",
      config_schema: {
        type: "object",
        required: ["duration"],
        properties: {
          prompt,
          multi_prompt: { type: "array" },
          duration: { type: "integer" },
        },
        oneOf: [{ required: ["prompt"] }, { required: ["multi_prompt"] }],
      },
    },
    video_edit: {
      value: "video_edit",
      config_schema: {
        type: "object",
        required: ["prompt", "input_video"],
        properties: { prompt, input_video: { type: "string" } },
      },
    },
  },
});

const isPriceable = (values: Record<string, unknown>) =>
  isConfigValid(pricedSchema(configSchema!), values);

describe("pricedSchema", () => {
  test("does not wait for a prompt, which the estimate never sends", () => {
    expect(isPriceable({ mode: "text_to_video", duration: 5 })).toBe(true);
  });

  test("still waits for what the mode prices", () => {
    expect(isPriceable({ mode: "video_edit" })).toBe(false);
    expect(isPriceable({ mode: "video_edit", input_video: "a" })).toBe(true);
  });
});
