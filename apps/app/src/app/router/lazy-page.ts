import type { ComponentType } from "react";

import { loadRouteModule } from "./dynamic-import-recovery";

/** A route that loads its page on demand, keeping non-initial bundles lean. */
export const lazyPage =
  (load: () => Promise<{ default: ComponentType }>) => async () => ({
    // A chunk missing after a deployment reloads the page once (dynamic-import-recovery).
    Component: (await loadRouteModule(load)).default,
  });
