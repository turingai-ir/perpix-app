import { queryClient } from "@/shared/lib/react-query";
import {
  dashboardTasksQueryOptions,
  modelsQueryOptions,
} from "@/features/dashboard/model/dashboard-queries";

/**
 * Prefetches dashboard models and recent tasks in parallel with the Dashboard
 * component chunk without blocking navigation.
 */
export function loader() {
  void queryClient.prefetchQuery(modelsQueryOptions());
  void queryClient.prefetchQuery(dashboardTasksQueryOptions());
  return null;
}
