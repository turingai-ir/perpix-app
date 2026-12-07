import { ALL_FORMATS, BlobSource, Input, VideoSampleSink } from "mediabunny";

export type DecodeStats = {
  frames: number;
  totalMs: number;
  fps: number;
  p50: number;
  p95: number;
  maxGap: number;
};

export const decodeAll = async (
  file: Blob,
  maxFrames: number,
): Promise<DecodeStats> => {
  const input = new Input({
    source: new BlobSource(file),
    formats: ALL_FORMATS,
  });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error("no video track");
  const sink = new VideoSampleSink(track);
  const gaps: number[] = [];
  let last = performance.now();
  const start = last;
  let frames = 0;
  for await (const sample of sink.samples()) {
    const now = performance.now();
    gaps.push(now - last);
    last = now;
    sample.close();
    if (++frames >= maxFrames) break;
  }
  const totalMs = performance.now() - start;
  gaps.sort((a, b) => a - b);
  const q = (p: number) =>
    gaps[Math.min(gaps.length - 1, Math.floor(gaps.length * p))] ?? 0;
  input.dispose();
  return {
    frames,
    totalMs,
    fps: (frames / totalMs) * 1000,
    p50: q(0.5),
    p95: q(0.95),
    maxGap: gaps[gaps.length - 1] ?? 0,
  };
};

type Msg =
  | { kind: "decode"; file: Blob; maxFrames: number }
  | { kind: "gl" }
  | { kind: "persian"; text: string; font: string };

self.onmessage = async (e: MessageEvent<Msg>) => {
  const m = e.data;
  try {
    if (m.kind === "decode") {
      self.postMessage({
        ok: true,
        result: await decodeAll(m.file, m.maxFrames),
      });
    } else if (m.kind === "gl") {
      const c = new OffscreenCanvas(8, 8);
      self.postMessage({
        ok: true,
        result: { webgl2InWorker: !!c.getContext("webgl2") },
      });
    } else {
      const c = new OffscreenCanvas(600, 120);
      const g = c.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, 600, 120);
      g.fillStyle = "#000";
      g.font = m.font;
      g.direction = "rtl";
      g.textAlign = "right";
      g.fillText(m.text, 580, 80);
      const bmp = c.transferToImageBitmap();
      self.postMessage({ ok: true, result: bmp }, [bmp]);
    }
  } catch (err) {
    self.postMessage({ ok: false, error: String(err) });
  }
};
