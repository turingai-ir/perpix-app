import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_MEDIUM,
  WebMOutputFormat,
  getFirstEncodableVideoCodec,
} from "mediabunny";

/** How many frames are encoded to measure: enough to tell a hardware encoder from a software one, quickly. */
const FRAMES = 12;
const PROBE_FPS = 30;

/**
 * How many frames a second this device encodes at `width` by `height`, measured by encoding a few frames as an
 * export does (H.264 first, then the browser's other codecs); 0 where it cannot encode them.
 */
export async function measureEncodingSpeed(
  width: number,
  height: number,
): Promise<number> {
  try {
    for (const [format, codecs] of [
      [() => new Mp4OutputFormat(), ["avc"]],
      [() => new WebMOutputFormat(), ["vp9", "vp8"]],
    ] as const) {
      const codec = await getFirstEncodableVideoCodec([...codecs], {
        width,
        height,
      });
      if (!codec) continue;
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext("2d", { alpha: false });
      if (!context) continue;
      const output = new Output({
        format: format(),
        target: new BufferTarget(),
      });
      const source = new CanvasSource(canvas, {
        codec,
        bitrate: QUALITY_MEDIUM,
      });
      output.addVideoTrack(source, { frameRate: PROBE_FPS });
      await output.start();
      const start = performance.now();
      for (let index = 0; index < FRAMES; index++) {
        // Every frame is different, as a real one is, so nothing is skipped for being the same.
        context.fillStyle = index % 2 ? "#26364f" : "#142333";
        context.fillRect(0, 0, width, height);
        context.fillStyle = "#ffffff";
        context.fillRect(index * 17, height / 3, width / 3, height / 6);
        await source.add(index / PROBE_FPS, 1 / PROBE_FPS);
      }
      source.close();
      await output.finalize();
      return (FRAMES * 1000) / Math.max(1, performance.now() - start);
    }
  } catch {
    return 0;
  }
  return 0;
}
