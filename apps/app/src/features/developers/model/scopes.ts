/** The short names of what a key may use, one per area. */
export function scopeLabelKeys(scopes: readonly string[]): string[] {
  const areas = [
    ["llm_gateway:", "pages.developers.scopes.badgeLlm"],
    ["studio:", "pages.developers.scopes.badgeStudio"],
    ["ai_task:", "pages.developers.scopes.badgeAiTask"],
    ["file_manager:", "pages.developers.scopes.badgeFiles"],
    ["ai_registry:", "pages.developers.scopes.badgeRegistry"],
  ] as const;
  return areas
    .filter(([prefix]) => scopes.some((scope) => scope.startsWith(prefix)))
    .map(([, labelKey]) => labelKey);
}
