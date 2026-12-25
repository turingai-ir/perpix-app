import { useEffect, useRef } from "react";

import { FetchHttpError } from "@/shared/utils/custom-fetch/fetch-errors";
import type { DesignSummary } from "../model/design";
import { getDesign } from "../services/designs";
import { moveVideosToAppFiles } from "../services/move-to-app-files";
import { runSweep } from "../storage/janitor";
import { localStore } from "../storage/local-store";

interface Listing {
  designs: readonly DesignSummary[] | undefined;
  /** The list is whole: every page was read and nothing failed. */
  complete: boolean;
}

const whenIdle = (run: () => void): (() => void) => {
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(run);
    return () => cancelIdleCallback(id);
  }
  const id = setTimeout(run, 2000);
  return () => clearTimeout(id);
};

/** No answer (offline, an error, a session that ended) is not a no: the design's files then stay. */
const isGone = (designId: string) =>
  getDesign(designId).then(
    () => false,
    (error: unknown) =>
      error instanceof FetchHttpError && error.response.status === 404,
  );

/** Once the designs are listed, notes when each ends and sweeps the local data of the ones that are gone. */
export function useStorageSweep({ designs, complete }: Listing) {
  const swept = useRef(false);
  useEffect(() => {
    if (!designs || swept.current) return;
    const listedAt = Date.now();
    return whenIdle(() => {
      swept.current = true;
      void (async () => {
        for (const design of designs) {
          if (!design.expire_at) continue;
          await localStore
            .setExpiry(design.uuid, Date.parse(design.expire_at))
            .catch(() => undefined);
        }
        await runSweep({
          serverDesigns: complete ? new Set(designs.map((d) => d.uuid)) : null,
          serverListAt: listedAt,
          isGone,
        });
        await moveVideosToAppFiles();
      })();
    });
  }, [designs, complete]);
}
