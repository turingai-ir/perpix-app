export interface DeviceFacts {
  cores?: number;
  /** `navigator.deviceMemory`, in GB. Safari does not have it. */
  memoryGb?: number;
}

export interface EngineTier {
  /** The longest side the editor decodes a video at to start with. */
  maxSide: number;
  /** How many videos keep a decoder at once. */
  maxDecoders: number;
}

// The numbers are guesses until the benchmark has run on real phones (docs/studio-playback/refactor.md, R0).
const LOW: EngineTier = { maxSide: 854, maxDecoders: 2 };
const MID: EngineTier = { maxSide: 1280, maxDecoders: 3 };
const HIGH: EngineTier = { maxSide: 1600, maxDecoders: 4 };

/** Where decoding starts for a device. The frame governor takes it lower from there if frames come late. */
export function pickTier({ cores, memoryGb }: DeviceFacts): EngineTier {
  if (
    (memoryGb !== undefined && memoryGb <= 2) ||
    (cores !== undefined && cores <= 4)
  ) {
    return LOW;
  }
  if (
    cores !== undefined &&
    cores >= 8 &&
    memoryGb !== undefined &&
    memoryGb >= 8
  ) {
    return HIGH;
  }
  return MID;
}
