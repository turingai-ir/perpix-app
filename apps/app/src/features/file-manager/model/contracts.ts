export const FILE_MANAGER_ALLOWED_CONTENT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "audio/mp3",
  "audio/mpeg",
  "audio/wav",
  "audio/wave",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
] as const;
import { z } from "zod";
import type { SchemaFileBody } from "@/shared/api/api";

const mediaFactsSchema = z.object({
  kind: z.enum(["image", "video", "audio"]),
  width: z.number().positive().nullable().optional(),
  height: z.number().positive().nullable().optional(),
  duration_seconds: z.number().nonnegative().nullable().optional(),
});
type MediaFacts = z.infer<typeof mediaFactsSchema>;
export type UserFileItem = Omit<
  SchemaFileBody,
  "uuid" | "meta" | "media_metadata" | "created_at" | "updated_at" | "expire_at"
> & {
  uuid?: string | null;
  meta?: Record<string, unknown>;
  media_metadata?: MediaFacts | null;
  created_at?: string | null;
  updated_at?: string | null;
  expire_at?: string | null;
};
export const previewListSchema = z.object({
  files: z.array(
    z.object({
      file_uuid: z.string().min(1),
      preview_url: z.string().url(),
      download_url: z.string().url(),
      // A small picture for lists; missing until the server has made it.
      thumbnail_url: z.string().url().nullable().optional(),
      expire_at: z.string().datetime({ offset: true }).nullable().optional(),
    }),
  ),
});
export type FilePreviewUrls = z.infer<
  typeof previewListSchema
>["files"][number];
export const fileIdSchema = z.object({ uuid: z.string().min(1) });
export const userFilesSchema = z.object({
  files: z.array(
    z.object({
      file_name: z.string(),
      file_size: z.number().nonnegative(),
      content_type: z.string(),
      uuid: z.string().nullable().optional(),
      is_public: z.boolean().default(false),
      meta: z.record(z.string(), z.unknown()).optional(),
      media_metadata: mediaFactsSchema.nullable().optional(),
      created_at: z.string().nullable().optional(),
      updated_at: z.string().nullable().optional(),
      expire_at: z.string().nullable().optional(),
    }),
  ),
  has_next: z.boolean(),
});
export const userFilesKey = ["get", "/api/v1/file-manager/user-files"] as const;
export const previewKey = (id: string) => ["file-manager", "preview", id];
export function canUseFileForGeneration(file: UserFileItem) {
  return (
    !file.expire_at || Date.parse(file.expire_at) > Date.now() + 60 * 60_000
  );
}
