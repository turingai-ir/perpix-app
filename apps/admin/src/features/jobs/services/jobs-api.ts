import { apiClient, type components } from "@/services/api";
import type { JobState } from "../model/jobs";

export type BackgroundJob = components["schemas"]["BackgroundJob"];
export type BackgroundJobCount = components["schemas"]["BackgroundJobCount"];

export const PAGE_SIZE = 25;

export interface JobFilters {
  state?: JobState;
  kind?: string;
  ref?: string;
}

export async function fetchJobs(filters: JobFilters, before?: number) {
  const { data } = await apiClient.GET("/api/admin/v1/jobs", {
    params: { query: { ...filters, before, limit: PAGE_SIZE } },
  });
  if (!data) throw new Error("No jobs in the answer");
  // The client types arrays of an answer as mapped objects, so they are named again here.
  return (data.jobs ?? []) as readonly BackgroundJob[];
}

export async function fetchJobCounts() {
  const { data } = await apiClient.GET("/api/admin/v1/jobs/counts");
  if (!data) throw new Error("No counts in the answer");
  return (data.counts ?? []) as readonly BackgroundJobCount[];
}

export async function retryJob(id: number) {
  await apiClient.POST("/api/admin/v1/jobs/{id}/retry", {
    params: { path: { id } },
  });
}

export async function cancelJob(id: number) {
  await apiClient.POST("/api/admin/v1/jobs/{id}/cancel", {
    params: { path: { id } },
  });
}
