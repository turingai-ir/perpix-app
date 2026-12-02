import { z } from "zod";

export const designSummarySchema = z.object({
  uuid: z.string(),
  title: z.string(),
  width: z.number(),
  height: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
  /** When the server removes the design; local copies (drafts, exports) go with it. Optional until the API ships it. */
  expire_at: z.string().optional(),
});
export type DesignSummary = z.infer<typeof designSummarySchema>;

export const designListSchema = z.object({
  items: z.array(designSummarySchema),
  has_next: z.boolean(),
});
export type DesignList = z.infer<typeof designListSchema>;

export const designSchema = designSummarySchema.extend({
  document: z.record(z.string(), z.unknown()),
  schema_version: z.number(),
  revision: z.number(),
});
export type Design = z.infer<typeof designSchema>;

export interface NewDesign {
  title: string;
  width: number;
  height: number;
}

/** The backend refuses more; the form stops it first. */
export const DESIGN_TITLE_MAX_LENGTH = 120;
export const DESIGNS_PAGE_SIZE = 20;
