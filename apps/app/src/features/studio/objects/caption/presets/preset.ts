import { z } from "zod";

const presetSchema = z.object({
  uuid: z.string(),
  name: z.string(),
  config: z.record(z.string(), z.unknown()),
  schema_version: z.number(),
  is_active: z.boolean(),
  sort_order: z.number(),
  /** The categories of a designed style shipped with the app; stored presets have none. */
  tags: z.array(z.string()).optional(),
});
export type CaptionPreset = z.infer<typeof presetSchema>;

export const presetsSchema = z.object({
  system: z.array(presetSchema),
  mine: z.array(presetSchema),
  mine_limit: z.number().nullable(),
});
