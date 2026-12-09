import type { FC } from "react";

import { useFxScene } from "@/shared/fx/use-fx-scene";
import { auroraScene } from "@/shared/fx/scenes/aurora";
import { ambientScene } from "@/shared/fx/scenes/ambient";

/** Living layer behind the glass: drifting colour, motes, press ripples. Off in the lite tier. */
export const ShellFx: FC = () => {
  useFxScene(auroraScene);
  useFxScene(ambientScene);
  return null;
};
