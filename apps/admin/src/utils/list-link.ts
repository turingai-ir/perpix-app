/** A link to a list page that opens with these filters; the pages read them from the address. */
export function listLink(
  path: string,
  filters: Record<string, string>,
): string {
  const query = new URLSearchParams(filters).toString();
  return query ? `${path}?${query}` : path;
}
