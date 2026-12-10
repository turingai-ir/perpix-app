import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteTerm,
  importTerms,
  listDictionary,
  saveTerm,
} from "./dictionary";

export const dictionaryKey = ["studio", "dictionary"] as const;

export function useDictionary(enabled = true) {
  return useQuery({
    queryKey: dictionaryKey,
    queryFn: ({ signal }) => listDictionary(signal),
    staleTime: 5 * 60_000,
    enabled,
  });
}

export function useDictionaryActions() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: dictionaryKey });
  const save = useMutation({ mutationFn: saveTerm, onSuccess: refresh });
  const remove = useMutation({ mutationFn: deleteTerm, onSuccess: refresh });
  const bulk = useMutation({ mutationFn: importTerms, onSuccess: refresh });
  return { save, remove, bulk };
}
