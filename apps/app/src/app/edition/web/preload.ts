import { APP_ROUTES_KEY } from "@/app/router/routes";
import {
  dashboardTasksQueryOptions,
  modelsQueryOptions,
} from "@/features/dashboard/model/dashboard-queries";
import { queryClient } from "@/shared/lib/react-query";

import type { EditionPreloads } from "../types";

const { app, generation } = APP_ROUTES_KEY;

const warmModels = () =>
  void queryClient.query(modelsQueryOptions()).catch(() => undefined);

export const editionPreloads: EditionPreloads = {
  routes: {
    [app.path]: () => {
      warmModels();
      void queryClient
        .query(dashboardTasksQueryOptions())
        .catch(() => undefined);
      return import("@/pages/(app)/page");
    },
    [generation.image.path]: () => {
      warmModels();
      return import("@/pages/(app)/generation/image/page");
    },
    [generation.video.path]: () => {
      warmModels();
      return import("@/pages/(app)/generation/video/page");
    },
  },
  idle: [generation.image.path, generation.video.path],
};
