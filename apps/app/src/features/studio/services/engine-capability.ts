import { pickTier, type EngineTier } from "../model/engine-tier";

/** The tier of the device this page runs on. */
export function deviceTier(): EngineTier {
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  return pickTier({ cores: navigator.hardwareConcurrency, memoryGb: memory });
}
