import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/hooks";
import {
  cancelJob,
  fetchJobCounts,
  fetchJobs,
  PAGE_SIZE,
  retryJob,
  type JobFilters,
} from "../services/jobs-api";

const jobsKey = ["admin", "jobs"] as const;
const refreshEvery = 15_000;

export function useJobs(filters: JobFilters) {
  return useInfiniteQuery({
    queryKey: [...jobsKey, "list", filters],
    queryFn: ({ pageParam }) => fetchJobs(filters, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (page) =>
      page.length === PAGE_SIZE ? page[page.length - 1].id : undefined,
    refetchInterval: refreshEvery,
  });
}

export function useJobCounts() {
  return useQuery({
    queryKey: [...jobsKey, "counts"],
    queryFn: fetchJobCounts,
    refetchInterval: refreshEvery,
  });
}

/** The layout already shows why a request was refused; the list is read again either way. */
export function useJobActions() {
  const { t } = useAppTranslate();
  const queryClient = useQueryClient();
  const onSettled = () => queryClient.invalidateQueries({ queryKey: jobsKey });
  const retry = useMutation({
    mutationFn: retryJob,
    retry: false,
    onSuccess: () => toast.success(t("backgroundJobs.retried")),
    onSettled,
  });
  const cancel = useMutation({
    mutationFn: cancelJob,
    retry: false,
    onSuccess: () => toast.success(t("backgroundJobs.cancelled")),
    onSettled,
  });
  return { retry, cancel };
}
