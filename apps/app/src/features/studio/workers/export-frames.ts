import type { MediaFile } from "../services/media-file";
import { CanvasSink, type WrappedCanvas } from "mediabunny";

import { behindOf } from "../model/behind-subject";
import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { maskToImage } from "@perpix/caption-renderer";

import { createSegmenter, type Segmenter } from "../matte/segmenter";
import { setVideoFrame } from "../objects/video/video-frames";
import { setVideoMatte } from "../objects/video/video-mattes";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import { FrameCursor } from "../services/frame-cursor";
import { openVideo } from "../services/media-input";

interface Track {
  video: VideoObject;
  sink: CanvasSink | null;
  cursor: FrameCursor<WrappedCanvas> | null;
  dispose: () => void;
}

/**
 * Puts each video's frame for a moment of the design where its painter finds it, before that moment is painted.
 * Frames are decoded at the video's own size; the painter scales them like any picture.
 */
export async function createFrameFeeder(
  document: DesignDocument,
  media: Readonly<Record<string, MediaFile>>,
  /** How much the design is scaled in the export: frames are decoded no bigger than they are shown. */
  scale: number,
) {
  const tracks: Track[] = [];
  // The videos some object is meant to stand behind; only they need their people found.
  const behind = new Set(
    document.objects.flatMap((o) =>
      behindOf(o) ? [behindOf(o)!.videoId] : [],
    ),
  );
  const segmenter: Segmenter | null =
    behind.size > 0 ? await createSegmenter() : null;
  for (const object of document.objects) {
    if (object.kind !== "video") continue;
    const file = media[object.mediaId];
    if (!file) continue;
    const input = openVideo(file);
    const track = await input.getPrimaryVideoTrack();
    // A 4K phone video shown a third of the frame wide needs no 4K canvases: on a phone, three of them in the
    // pool are a hundred megabytes.
    const shown = Math.max(object.width, object.height) * scale;
    const fit = track
      ? Math.min(1, shown / Math.max(track.displayWidth, track.displayHeight))
      : 1;
    tracks.push({
      video: object,
      // Three in the pool: the frame in use, the next one, and one being decoded.
      sink: track
        ? new CanvasSink(track, {
            width: Math.max(2, Math.ceil(track.displayWidth * fit)),
            height: Math.max(2, Math.ceil(track.displayHeight * fit)),
            fit: "fill",
            poolSize: 3,
          })
        : null,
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
          setVideoMatte(video.id, null);
          continue;
        }
        track.cursor ??= new FrameCursor(
          sink.canvases(mediaTimeAt(video, time)),
        );
        const frame = await track.cursor.at(mediaTimeAt(video, time));
        setVideoFrame(video.id, frame);
        if (segmenter && behind.has(video.id) && frame) {
          // The frame is a canvas from the decoder's pool, which segmenter accepts as it is.
          const mask = segmenter.segment(frame as OffscreenCanvas);
          setVideoMatte(video.id, maskToImage(mask));
        }
      }
    },
    dispose: () => {
      segmenter?.close();
      for (const track of tracks) {
        setVideoMatte(track.video.id, null);
        track.cursor?.close();
        track.dispose();
        setVideoFrame(track.video.id, null);
      }
    },
  };
}
