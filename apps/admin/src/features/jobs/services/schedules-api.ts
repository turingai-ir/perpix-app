import { apiClient, type components } from "@/services/api";

export type JobSchedule = components["schemas"]["JobSchedule"];

export interface SchedulePlan {
  enabled: boolean;
  every_seconds: number;
  at_seconds: number;
}

export async function fetchSchedules() {
  const { data } = await apiClient.GET("/api/admin/v1/job-schedules");
  if (!data) throw new Error("No schedules in the answer");
  return (data.schedules ?? []) as readonly JobSchedule[];
}

export async function setSchedule(kind: string, plan: SchedulePlan) {
  await apiClient.PUT("/api/admin/v1/job-schedules/{kind}", {
    params: { path: { kind } },
    body: plan,
  });
}

export async function resetSchedule(kind: string) {
  await apiClient.DELETE("/api/admin/v1/job-schedules/{kind}", {
    params: { path: { kind } },
  });
}

export async function runScheduledJob(kind: string) {
  await apiClient.POST("/api/admin/v1/job-schedules/{kind}/run", {
    params: { path: { kind } },
  });
}
