import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  FILE_MANAGER_ALLOWED_CONTENT_TYPES,
  useFilesPreviews,
  useInfiniteUserFiles,
} from "@/features/file-manager";
import {
  dashboardTasksQueryOptions,
  modelsQueryOptions,
} from "../model/dashboard-queries";
import type {
  SchemaAiRegistryModelSummary,
  SchemaAiTaskResponse,
  SchemaFileManagerUserFilesResponse,
} from "@/shared/api";

export function useDashboardContent(allowedModelNames: readonly string[]) {
  const tasksState = useQuery(dashboardTasksQueryOptions());
  const modelsState = useQuery(modelsQueryOptions());
  const filesState = useInfiniteUserFiles({
    contentTypes: FILE_MANAGER_ALLOWED_CONTENT_TYPES,
    limit: 6,
  }).getUserFilesState;
  const firstFilesPage = filesState.data?.pages[0] as unknown as
    | SchemaFileManagerUserFilesResponse
    | undefined;
  const files = useMemo(() => firstFilesPage?.files ?? [], [firstFilesPage]);
  const fileUuids = useMemo(
    () => files.flatMap((file) => (file.uuid ? [file.uuid] : [])),
    [files],
  );
  const previewsState = useFilesPreviews(
    fileUuids,
    !filesState.isError,
  ).getFilesPreviewsState;
  const tasksResponse = tasksState.data as unknown as
    | { items: readonly SchemaAiTaskResponse[] }
    | undefined;
  const tasks = useMemo(
    () => Array.from(tasksResponse?.items ?? []),
    [tasksResponse],
  );
  const models = useMemo(
    () =>
      Array.from(
        (modelsState.data as unknown as readonly SchemaAiRegistryModelSummary[]) ??
          [],
      ),
    [modelsState.data],
  );
  const allowedSet = useMemo(
    () => new Set(allowedModelNames),
    [allowedModelNames],
  );

  const lockedModelNames = useMemo(() => {
    if (!allowedSet.size) return new Set<string>();
    return new Set(
      models
        .filter((model) => !allowedSet.has(model.name))
        .map((model) => model.name),
    );
  }, [allowedSet, models]);

  const featuredModels = useMemo(() => {
    const usage = new Map<string, number>();
    tasks.forEach((task) =>
      task.messages.forEach((message) => {
        if (message.ai_model_uuid) {
          usage.set(
            message.ai_model_uuid,
            (usage.get(message.ai_model_uuid) ?? 0) + 1,
          );
        }
      }),
    );
    const byUsage = [...models].sort(
      (first, second) =>
        (usage.get(second.uuid) ?? 0) - (usage.get(first.uuid) ?? 0),
    );
    if (!allowedSet.size) return byUsage.slice(0, 4);

    const unlocked = byUsage.filter((m) => allowedSet.has(m.name));
    const locked = byUsage.filter((m) => !allowedSet.has(m.name));
    // Show unlocked models first, plus up to 2 locked Pro models so free users see what Pro unlocks.
    const pickedLocked = locked.slice(0, 2);
    const pickedUnlocked = unlocked.slice(0, 4 - pickedLocked.length);
    return [...pickedUnlocked, ...pickedLocked].slice(0, 4);
  }, [allowedSet, models, tasks]);

  return {
    featuredModels,
    lockedModelNames,
    files,
    filesState,
    modelsState,
    previewsState,
    tasks,
    tasksState,
  };
}
