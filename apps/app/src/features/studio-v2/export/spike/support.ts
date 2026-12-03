import { TIERS, bitrateFor, codecCandidates } from "../tiers";
import type { Tier, TierId } from "../types";
import type { EncodeJob } from "./spike-api";

const HARDWARE: HardwareAcceleration[] = ["prefer-hardware", "no-preference"];

/** A 16:9 frame with the tier's pixels: 3840×2160 for 4K. */
export const tierFrame = (tier: Tier) => {
  const width = Math.round(Math.sqrt((tier.pixels * 16) / 9));
  return { width, height: Math.round(tier.pixels / width) };
};

export const tierById = (id: TierId): Tier =>
  TIERS.find((tier) => tier.id === id) ?? TIERS[0];

const isSupported = (config: VideoEncoderConfig) =>
  VideoEncoder.isConfigSupported(config).then(
    (result) => result.supported === true,
    () => false,
  );

const describeError = (error: unknown) =>
  error instanceof Error ? error.message : String(error);

/** Experiment 1: what each tier and codec is said to be supported with, by WebCodecs and by Media Capabilities. */
export async function probeSupport() {
  const rows: Record<string, unknown>[] = [];
  for (const tier of TIERS) {
    const { width, height } = tierFrame(tier);
    for (const codec of codecCandidates(tier, width, height)) {
      const bitrate = bitrateFor(codec.family, width, height, tier.fps);
      const config = {
        codec: codec.string,
        width,
        height,
        bitrate,
        framerate: tier.fps,
      };
      const [hardware, software] = await Promise.all(
        HARDWARE.map((hardwareAcceleration) =>
          isSupported({ ...config, hardwareAcceleration }),
        ),
      );
      const media = await navigator.mediaCapabilities
        .encodingInfo({
          type: "record",
          video: {
            contentType: `video/${codec.container};codecs="${codec.string}"`,
            width,
            height,
            bitrate,
            framerate: tier.fps,
          },
        })
        .then(
          ({ supported, smooth, powerEfficient }) => ({
            supported,
            smooth,
            powerEfficient,
          }),
          describeError,
        );
      rows.push({
        tier: tier.id,
        codec: codec.string,
        hardware,
        software,
        media,
      });
    }
  }
  return rows;
}

/** The first codec of `tier` that the device takes, with hardware if it can; null if it takes none. */
export async function bestJob(
  id: TierId,
  frames: number,
  keepPackets = false,
): Promise<EncodeJob | null> {
  const tier = tierById(id);
  const { width, height } = tierFrame(tier);
  for (const hardware of HARDWARE) {
    for (const codec of codecCandidates(tier, width, height)) {
      const bitrate = bitrateFor(codec.family, width, height, tier.fps);
      const config = {
        codec: codec.string,
        width,
        height,
        bitrate,
        framerate: tier.fps,
        hardwareAcceleration: hardware,
      };
      if (await isSupported(config))
        return {
          width,
          height,
          fps: tier.fps,
          frames,
          codec: codec.string,
          bitrate,
          hardware,
          keepPackets,
        };
    }
  }
  return null;
}
