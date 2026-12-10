import { z } from "zod";

import { apiClient } from "@/shared/api";

const termSchema = z.object({
  uuid: z.string(),
  preferred: z.string(),
  variants: z.array(z.string()),
});
export type DictionaryTerm = z.infer<typeof termSchema>;

const dictionarySchema = z.object({
  terms: z.array(termSchema),
  limit: z.number(),
});

const suggestionsSchema = z.object({
  suggestions: z.array(z.object({ heard: z.string(), preferred: z.string() })),
});
export type TermSuggestion = z.infer<
  typeof suggestionsSchema
>["suggestions"][number];

export const listDictionary = async (signal?: AbortSignal) => {
  const { data } = await apiClient.GET("/api/v1/studio/dictionary", { signal });
  return dictionarySchema.parse(data);
};

/** Keeps a term; one already kept with this spelling gets the new ways of hearing it added. */
export const saveTerm = async (term: {
  preferred: string;
  variants: string[];
}) => {
  const { data } = await apiClient.POST("/api/v1/studio/dictionary", {
    body: term,
  });
  return termSchema.parse(data);
};

/** Keeps many `(heard, preferred)` pairs at once; pairs with the same preferred spelling become one term. */
export const importTerms = async (
  pairs: readonly { heard: string; preferred: string }[],
) => {
  const { data } = await apiClient.POST("/api/v1/studio/dictionary/import", {
    body: { pairs: [...pairs] },
  });
  return dictionarySchema.parse(data);
};

export const deleteTerm = async (uuid: string) => {
  await apiClient.DELETE("/api/v1/studio/dictionary/{entry_uuid}", {
    params: { path: { entry_uuid: uuid } },
  });
};

/** Which of the user's corrections are worth remembering; nothing is saved by asking. */
export const suggestTerms = async (
  corrections: readonly { heard: string; preferred: string }[],
  signal?: AbortSignal,
) => {
  const { data } = await apiClient.POST(
    "/api/v1/studio/dictionary/suggestions",
    {
      body: { corrections: [...corrections] },
      signal,
    },
  );
  return suggestionsSchema.parse(data).suggestions;
};
