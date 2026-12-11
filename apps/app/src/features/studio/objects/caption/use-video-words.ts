import { useState } from "react";

import { extractLocalAudio } from "../../services/local-audio";
import { useFileManager } from "@/features/file-manager";
import { resolveMedia } from "../../services/video-media";
import type { VideoObject } from "../video/video-model";
import type { SpokenWord } from "./caption-model";
import { sourceKey } from "./known-words";
import { transcribeFile, type SpeechLanguage } from "./transcribe";

export type WordsStage =
  | "idle"
  | "extracting"
  | "uploading"
  | "transcribing"
  | "reviewing";

/** The audio could not be got from a video on this device; `reason` is the key under `studio.localVideo`. */
export class AudioUnavailable extends Error {
  constructor(readonly reason: string) {
    super(reason);
  }
}

/** The sound already sent for a file, so a panel closed and opened again does not send it, and pay for it, twice. */
const sentSound = new Map<string, { uuid: string; shiftMs: number }>();

/**
 * The words spoken in a video, in the video's own time. A gallery video is already on the server. For one from
 * the device only its sound is made into a small audio file here and sent; the picture never leaves the device.
 */
export function useVideoWords(designId: string) {
  const [stage, setStage] = useState<WordsStage>("idle");
  const { requestUpload } = useFileManager(`studio-v2:${designId}`, {
    allowedFileTypes: ["audio/mpeg"],
  });

  const fileOf = async (video: VideoObject, signal: AbortSignal) => {
    if (video.source.kind === "gallery") {
      return { uuid: video.source.fileId, shiftMs: 0 };
    }
    const sent = sentSound.get(`${designId}:${sourceKey(video)}`);
    if (sent) return sent;
    const blob = await resolveMedia(designId, video);
    if (!blob) throw new AudioUnavailable("missing");
    setStage("extracting");
    const encoded = await extractLocalAudio(
      new File([blob], video.source.name, { type: blob.type }),
    );
    if (!encoded.ok) throw new AudioUnavailable(encoded.reason);
    signal.throwIfAborted();
    setStage("uploading");
    const uuid = await requestUpload(
      new File([encoded.audio], `${crypto.randomUUID()}.mp3`, {
        type: "audio/mpeg",
      }),
    );
    // The sound starts where the video's own sound track does.
    const result = { uuid, shiftMs: encoded.audioStartMs };
    sentSound.set(`${designId}:${sourceKey(video)}`, result);
    return result;
  };

  const run = async (
    video: VideoObject,
    language: SpeechLanguage,
    latinWords: boolean,
    speakers: boolean,
    signal: AbortSignal,
  ): Promise<SpokenWord[]> => {
    try {
      const file = await fileOf(video, signal);
      signal.throwIfAborted();
      setStage("transcribing");
      const { words } = await transcribeFile(
        file.uuid,
        language,
        latinWords,
        speakers,
        signal,
        // A transcript an operator is checking takes longer; say so instead of looking stuck.
        (current) => setStage(current.in_review ? "reviewing" : "transcribing"),
      );
      return words.map((word) => ({
        text: word.text,
        startMs: word.start_ms + file.shiftMs,
        endMs: word.end_ms + file.shiftMs,
        ...(word.speaker === null ? {} : { speaker: word.speaker }),
      }));
    } finally {
      setStage("idle");
    }
  };

  return { run, stage };
}
