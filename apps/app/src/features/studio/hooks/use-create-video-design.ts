import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import type { Design } from "../model/design";
import { designErrorKey } from "../model/design-error";
import { fitCanvasSize } from "../model/design-sizes";
import {
  DOCUMENT_SCHEMA_VERSION,
  EMPTY_DOCUMENT,
  addObject,
  type DesignDocument,
} from "../model/document";
import { createVideoObject } from "../objects/video/video-model";
import { videoErrorKey } from "../objects/video/video-errors";
import type { GalleryVideoMeta } from "../objects/video/video-gallery-list";
import { createDesign, deleteDesign, saveDesign } from "../services/designs";
import {
  fetchGalleryVideo,
  storeGalleryVideo,
  storeLocalVideo,
} from "../services/video-media";
import type { ProbedVideo } from "../services/video-probe";
import { saveDraft } from "../storage/draft";
import { designKey, designsKey } from "./use-designs";

export type PickedCreateVideo =
  | {
      kind: "local";
      file: File;
      probed: ProbedVideo;
      poster: string | null;
    }
  | {
      kind: "gallery";
      fileId: string;
      name: string;
      meta?: GalleryVideoMeta;
    };

export function useCreateVideoDesign() {
  const client = useQueryClient();
  const { t } = useAppTranslate();
  const [isPending, setIsPending] = useState(false);

  const createFromVideo = async (
    title: string,
    picked: PickedCreateVideo,
  ): Promise<{ design: Design; videoId: string } | null> => {
    setIsPending(true);
    let createdUuid: string | null = null;
    try {
      const resolved =
        picked.kind === "local"
          ? { probed: picked.probed, blob: null as Blob | null }
          : await fetchGalleryVideo(picked.fileId);
      const size = fitCanvasSize(resolved.probed.width, resolved.probed.height);
      const made = await createDesign({ title, ...size });
      createdUuid = made.uuid;

      const facts =
        picked.kind === "local"
          ? await storeLocalVideo(made.uuid, picked.file, picked.probed)
          : await storeGalleryVideo(
              made.uuid,
              picked.fileId,
              picked.name,
              resolved.blob!,
              resolved.probed,
            );

      const video = createVideoObject(facts, size, {
        start: 0,
        duration: facts.duration,
      });
      const document: DesignDocument = { ...EMPTY_DOCUMENT, objects: [] };
      addObject(video)(document);

      let latest = made;
      try {
        latest = await saveDesign(made.uuid, {
          document: document as unknown as Record<string, unknown>,
          schema_version: DOCUMENT_SCHEMA_VERSION,
          revision: made.revision,
        });
      } catch {
        // Fallback to local draft so the editor still opens with the video and autosaves it.
        await saveDraft(made.uuid, {
          revision: made.revision,
          document,
          savedAt: Date.now(),
        });
      }

      if (!facts.kept) toast.warning(t("features.studio.video.notKept"));
      client.setQueryData(designKey(made.uuid), latest);
      void client.invalidateQueries({ queryKey: designsKey });
      return { design: latest, videoId: video.id };
    } catch (error) {
      if (createdUuid) void deleteDesign(createdUuid).catch(() => {});
      if (error instanceof FetchHttpError) {
        const key = designErrorKey(error);
        if (key) toast.error(t(key));
      } else {
        toast.error(t(videoErrorKey(error)));
      }
      return null;
    } finally {
      setIsPending(false);
    }
  };

  return { createFromVideo, isPending };
}
