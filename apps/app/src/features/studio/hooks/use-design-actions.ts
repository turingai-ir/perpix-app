import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { DesignList } from "../model/design";
import { designErrorKey } from "../model/design-error";
import { createDesign, deleteDesign } from "../services/designs";
import { purgeDesign } from "../storage/janitor";
import { designKey, designsKey } from "./use-designs";

export function useDesignActions() {
  const client = useQueryClient();
  const { t } = useAppTranslate();

  const onError = (error: unknown) => {
    const key = designErrorKey(error);
    if (key) toast.error(t(key));
  };

  const create = useMutation({
    mutationFn: createDesign,
    onError,
    onSuccess: (design) => {
      client.setQueryData(designKey(design.uuid), design);
      return client.invalidateQueries({ queryKey: designsKey });
    },
  });

  // The card leaves the list at once; if the request fails it comes back.
  const remove = useMutation({
    mutationFn: deleteDesign,
    onMutate: async (uuid) => {
      await client.cancelQueries({ queryKey: designsKey });
      const saved = client.getQueryData<InfiniteData<DesignList>>(designsKey);
      client.setQueryData<InfiniteData<DesignList>>(
        designsKey,
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.uuid !== uuid),
            })),
          },
      );
      return { saved };
    },
    onError: (error, _uuid, context) => {
      if (context?.saved) client.setQueryData(designsKey, context.saved);
      onError(error);
    },
    onSuccess: (_, uuid) => {
      void purgeDesign(uuid);
      return client.removeQueries({ queryKey: designKey(uuid) });
    },
    onSettled: () => client.invalidateQueries({ queryKey: designsKey }),
  });

  return { create, remove };
}
