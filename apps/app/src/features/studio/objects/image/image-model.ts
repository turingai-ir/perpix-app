import { z } from "zod";

import { baseObjectSchema } from "../base";

/** A picture kept inside the document, so the design shows it on any device and in a worker. */
export const imageObjectSchema = baseObjectSchema.extend({
  kind: z.literal("image"),
  src: z
    .string()
    .max(200_000)
    .regex(/^data:image\/(png|webp);base64,/),
  /** What the timeline calls it, in the language it was made in. */
  name: z.string().default("لوگو"),
  role: z.literal("logo").optional(),
});
export type ImageObject = z.infer<typeof imageObjectSchema>;

export const MIN_IMAGE_SIZE = 32;
