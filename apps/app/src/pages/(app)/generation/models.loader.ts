import { queryClient } from "@/shared/lib/react-query";
import { modelsQueryOptions } from "@/features/dashboard/model/dashboard-queries";

/** Ensures the AI model registry is warm in cache when entering generation routes. */
export function loader() {
  void queryClient.query(modelsQueryOptions()).catch(() => undefined);
  return null;
}
