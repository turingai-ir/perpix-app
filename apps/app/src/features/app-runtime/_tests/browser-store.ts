import { get, keys, set } from "idb-keyval";
import { onlineManager } from "@tanstack/react-query";
import { queryClient } from "@/shared/lib/react-query";

export async function readOldCache() {
  try {
    return JSON.stringify(await get("REACT_QUERY_OFFLINE_CACHE")) ?? "";
  } catch {
    return "";
  }
}
export async function seedOldCache() {
  await set("REACT_QUERY_OFFLINE_CACHE", { private: "old-account" });
  await set("file-manager:completion:old", { upload_id: "old-token" });
  await set("editor-snapshot:keep-draft", { layers: [1] });
}
export async function inspectStorage() {
  return { keys: await keys(), draft: await get("editor-snapshot:keep-draft") };
}
/** What a query and a mutation do while offline, and after the connection is back. */
export async function exerciseDisconnectedRequests() {
  const previous = onlineManager.isOnline();
  onlineManager.setOnline(false);
  const calls = { queries: 0, mutations: 0 };
  try {
    const query = queryClient.query({
      queryKey: ["disconnected-test"],
      retry: false,
      queryFn: () => {
        calls.queries++;
        return "query";
      },
    });
    const mutation = queryClient
      .getMutationCache()
      .build(queryClient, {
        mutationFn: async () => {
          calls.mutations++;
          return "mutation";
        },
      })
      .execute(undefined);
    await new Promise((resolve) => setTimeout(resolve, 500));
    const offline = { ...calls };
    onlineManager.setOnline(true);
    return { offline, results: await Promise.all([query, mutation]), calls };
  } finally {
    onlineManager.setOnline(previous);
  }
}
