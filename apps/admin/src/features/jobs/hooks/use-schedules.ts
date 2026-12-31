import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/hooks";
import {
  fetchSchedules,
  resetSchedule,
  runScheduledJob,
  setSchedule,
  type SchedulePlan,
} from "../services/schedules-api";

const schedulesKey = ["admin", "job-schedules"] as const;

export function useSchedules() {
  return useQuery({ queryKey: schedulesKey, queryFn: fetchSchedules });
}

/** The layout already shows why a request was refused. */
export function useScheduleActions() {
  const { t } = useAppTranslate();
  const queryClient = useQueryClient();
  const onSettled = () =>
    queryClient.invalidateQueries({ queryKey: schedulesKey });
  const save = useMutation({
    mutationFn: ({ kind, plan }: { kind: string; plan: SchedulePlan }) =>
      setSchedule(kind, plan),
    retry: false,
    onSuccess: () => toast.success(t("backgroundJobs.schedules.saved")),
    onSettled,
  });
  const reset = useMutation({
    mutationFn: resetSchedule,
    retry: false,
    onSuccess: () => toast.success(t("backgroundJobs.schedules.wasReset")),
    onSettled,
  });
  const run = useMutation({
    mutationFn: runScheduledJob,
    retry: false,
    onSuccess: () => {
      toast.success(t("backgroundJobs.schedules.queued"));
      void queryClient.invalidateQueries({ queryKey: ["admin", "jobs"] });
    },
  });
  return { save, reset, run };
}
