import { CanvasSink, type WrappedCanvas } from "mediabunny";

import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { setVideoFrame } from "../objects/video/video-frames";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { openVideo } from "../services/video-probe";

type Frames = AsyncGenerator<WrappedCanvas, void, unknown>;

/** One video's frames in order, from the start of its clip: an export only ever moves forward. */
class FrameCursor {
  private current: WrappedCanvas | null = null;
  private next: WrappedCanvas | null = null;
  private done = false;

  constructor(private readonly frames: Frames) {}

  /** The frame shown at `time`, seconds into the video: the last one that started by then. */
  async at(time: number): Promise<CanvasImageSource | null> {
    while (!this.done) {
      if (!this.next) {
        const result = await this.frames.next();
        if (result.done) {
          this.done = true;
          break;
        }
        this.next = result.value;
      }
      if (this.next.timestamp > time) break;
      this.current = this.next;
      this.next = null;
    }
    return (this.current ?? this.next)?.canvas ?? null;
  }

  close() {
    void this.frames.return();
  }
}

interface Track {
  video: VideoObject;
  sink: CanvasSink | null;
  cursor: FrameCursor | null;
  dispose: () => void;
}

/**
 * Puts each video's frame for a moment of the design where its painter finds it, before that moment is painted.
 * Frames are decoded at the video's own size; the painter scales them like any picture.
 */
export async function createFrameFeeder(
  document: DesignDocument,
  media: Readonly<Record<string, Blob>>,
) {
  const tracks: Track[] = [];
  for (const object of document.objects) {
    if (object.kind !== "video") continue;
    const file = media[object.mediaId];
    if (!file) continue;
    const input = openVideo(file);
    const track = await input.getPrimaryVideoTrack();
    tracks.push({
      video: object,
      // Three in the pool: the frame in use, the next one, and one being decoded.
      sink: track ? new CanvasSink(track, { poolSize: 3 }) : null,
      cursor: null,
      dispose: () => input.dispose(),
    });
  }

  return {
    prepare: async (time: number) => {
      for (const track of tracks) {
        const { video, sink } = track;
        if (!sink || !isVisibleAt(video, time, document.duration)) {
          setVideoFrame(video.id, null);
          continue;
        }
        track.cursor ??= new FrameCursor(sink.canvases(mediaTimeAt(video, time)));
        setVideoFrame(video.id, await track.cursor.at(mediaTimeAt(video, time)));
      }
    },
    dispose: () => {
      for (const track of tracks) {
        track.cursor?.close();
        track.dispose();
        setVideoFrame(track.video.id, null);
      }
    },
  };
}
