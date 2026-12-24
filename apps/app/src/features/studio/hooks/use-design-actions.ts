import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { Design, DesignList, DesignSummary } from "../model/design";
import { designErrorKey } from "../model/design-error";
import { createDesign, deleteDesign, renameDesign } from "../services/designs";
import { purgeDesign } from "../storage/janitor";
import { designKey, designsKey } from "./use-designs";

export function useDesignActions() {
  const client = useQueryClient();
  const { t } = useAppTranslate();

  const onError = (error: unknown) => {
    const key = designErrorKey(error);
    if (key) toast.error(t(key));
  };

  /** Changes the designs in every loaded page of the list. */
  const editPages = (edit: (items: DesignSummary[]) => DesignSummary[]) =>
    client.setQueryData<InfiniteData<DesignList>>(
      designsKey,
      (data) =>
        data && {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            items: edit(page.items),
          })),
        },
    );

  const create = useMutation({
    mutationFn: createDesign,
    onError,
    onSuccess: (design) => {
      client.setQueryData(designKey(design.uuid), design);
      return client.invalidateQueries({ queryKey: designsKey });
    },
  });

  // The new name shows at once; if the request fails the old one comes back with the list.
  const rename = useMutation({
    mutationFn: ({ uuid, title }: { uuid: string; title: string }) =>
      renameDesign(uuid, title),
    onMutate: async ({ uuid, title }) => {
      await client.cancelQueries({ queryKey: designsKey });
      const saved = client.getQueryData<InfiniteData<DesignList>>(designsKey);
      editPages((items) =>
        items.map((item) => (item.uuid === uuid ? { ...item, title } : item)),
      );
      return { saved };
    },
    onError: (error, _renamed, context) => {
      if (context?.saved) client.setQueryData(designsKey, context.saved);
      onError(error);
    },
    onSuccess: ({ uuid, title }) =>
      client.setQueryData<Design>(
        designKey(uuid),
        (design) => design && { ...design, title },
      ),
    onSettled: () => client.invalidateQueries({ queryKey: designsKey }),
  });

  // The card leaves the list at once; if the request fails it comes back.
  const remove = useMutation({
    mutationFn: deleteDesign,
    onMutate: async (uuid) => {
      await client.cancelQueries({ queryKey: designsKey });
      const saved = client.getQueryData<InfiniteData<DesignList>>(designsKey);
      editPages((items) => items.filter((item) => item.uuid !== uuid));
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

  return { create, rename, remove };
}
