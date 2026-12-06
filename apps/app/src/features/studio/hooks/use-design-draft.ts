import { useQuery } from "@tanstack/react-query";

import type { Design } from "../model/design";
import { restoreDraft } from "../storage/draft";

/**
 * The unsaved document left by an earlier visit, read once before the editor opens. It is never read again
 * while the design is open: the revision moves with every save, and a later read would take a draft of this
 * very visit for a stale one.
 */
export function useDesignDraft(design: Design | undefined) {
  return useQuery({
    queryKey: ["studio-v2", "draft", design?.uuid],
    queryFn: () => restoreDraft(design as Design),
    enabled: design !== undefined,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
}
