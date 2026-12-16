import { useEffect, useEffectEvent, useMemo } from "react";
import { toast } from "@perpix/ui/components/toast";

import { useCachedUserFiles } from "@/features/file-manager";
import { useAppTranslate } from "@/shared/hooks";
import type { JsonSchemaProperty } from "@/features/dynamic-config/hooks/use-dynamic-config-form.ts";

import {
  findFileLimitViolation,
  readFileLimits,
  type FileFacts,
  type FileLimitViolation,
} from "../../model/file-limits";

const LOCAL_FILE_ID = "local";
const DURATION_TIMEOUT_MS = 15_000;

/** A local audio or video file's length in seconds; null when it cannot be read. */
function readLocalDuration(file: File): Promise<number | null> {
  const isVideo = file.type.startsWith("video/");
  if (!isVideo && !file.type.startsWith("audio/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const media = document.createElement(isVideo ? "video" : "audio");
    const url = URL.createObjectURL(file);
    const done = (seconds: number | null) => {
      clearTimeout(timer);
      media.onloadedmetadata = null;
      media.onerror = null;
      URL.revokeObjectURL(url);
      resolve(seconds);
    };
    const timer = setTimeout(() => done(null), DURATION_TIMEOUT_MS);
    media.preload = "metadata";
    media.onloadedmetadata = () =>
      done(Number.isFinite(media.duration) ? media.duration : null);
    media.onerror = () => done(null);
    media.src = url;
  });
}

/**
 * Keeps a file field inside the gateway's size and length limits: a local file is
 * checked before its upload, and a selected file that breaks them is removed.
 */
export function useFileLimitGuard({
  property,
  selectedFileIds,
  removeFile,
}: {
  property?: JsonSchemaProperty;
  selectedFileIds: readonly string[];
  removeFile: (fileId: string) => void;
}) {
  const { t } = useAppTranslate();
  const limits = useMemo(() => readFileLimits(property), [property]);
  const cached = useCachedUserFiles(selectedFileIds);
  const selectedFacts: FileFacts[] = selectedFileIds.flatMap((id) => {
    const file = cached.get(id);
    if (!file) return [];
    const durationSeconds = file.media_metadata?.duration_seconds;
    return [{ id, sizeBytes: file.file_size, durationSeconds }];
  });
  const violation = limits
    ? findFileLimitViolation(selectedFacts, limits)
    : null;

  const announce = (found: FileLimitViolation) =>
    toast.error(
      t(`common.validationErrors.fileLimits.${found.key}`, found.params),
    );

  const discard = useEffectEvent((found: FileLimitViolation) => {
    removeFile(found.id);
    announce(found);
  });
  useEffect(() => {
    if (violation) discard(violation);
  }, [violation?.id, violation?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Whether a local file may be uploaded; an over-limit file is refused with its reason. */
  const acceptsLocalFile = async (file: File) => {
    if (!limits) return true;
    const durationSeconds = await readLocalDuration(file);
    const found = findFileLimitViolation(
      [
        ...selectedFacts,
        { id: LOCAL_FILE_ID, sizeBytes: file.size, durationSeconds },
      ],
      limits,
    );
    if (!found) return true;
    announce(found);
    return false;
  };

  return { acceptsLocalFile };
}
