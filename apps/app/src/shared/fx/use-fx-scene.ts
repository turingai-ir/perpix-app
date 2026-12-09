import { useEffect } from "react";

import { mountFxScene, type FxSceneFactory } from "./engine";

/** Mounts a Pixi scene on the shared layer while the component lives. `factory` must be stable. */
export const useFxScene = (factory: FxSceneFactory, enabled = true): void => {
  useEffect(() => {
    if (!enabled) return;
    return mountFxScene(factory);
  }, [factory, enabled]);
};
