import { useEffect, useState } from "react";

import { loadThumbnail } from "../services/design-thumbnail";

export interface ThumbnailView {
  url: string;
  background: string;
}

/** The pictures this device has of the designs listed, by design, as addresses the page can show. */
export function useDesignThumbnails(designIds: readonly string[]) {
  const [views, setViews] = useState<ReadonlyMap<string, ThumbnailView>>(
    new Map(),
  );
  const key = designIds.join(",");

  useEffect(() => {
    let cancelled = false;
    const made: string[] = [];
    void Promise.all(
      designIds.map(async (id) => {
        const thumbnail = await loadThumbnail(id).catch(() => undefined);
        if (!thumbnail || cancelled) return null;
        const url = URL.createObjectURL(thumbnail.image);
        made.push(url);
        return [id, { url, background: thumbnail.background }] as const;
      }),
    ).then((found) => {
      if (cancelled) return;
      setViews(new Map(found.filter((entry) => entry !== null)));
    });
    return () => {
      cancelled = true;
      made.forEach((url) => URL.revokeObjectURL(url));
    };
    // The ids are read through `key`, a string, so a new array with the same ids does not read again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return views;
}
