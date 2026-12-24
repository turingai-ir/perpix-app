import { useState } from "react";

import { extractLocalAudio } from "../../services/local-audio";
import { useFileManager } from "@/features/file-manager";
import { resolveMedia } from "../../services/video-media";
import type { VideoObject } from "../video/video-model";
import type { SpokenWord } from "./caption-model";
import { sourceKey } from "./known-words";
import { transcribeFile, type SpeechLanguage } from "./transcribe";
import { captionWordOf } from "./transcripts/transcript";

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

/** The server deletes a sound a day after it was sent; well before that it is sent again. */
const SENT_SOUND_LIFETIME_MS = 20 * 3_600_000;

/** The sound already sent for a file, so a panel closed and opened again does not send it, and pay for it, twice. */
const sentSound = new Map<
  string,
  { uuid: string; shiftMs: number; sentAt: number }
>();

/**
 * The words spoken in a video, in the video's own time. A gallery video is already on the server. For one from
 * the device only its sound is made into a small audio file here and sent; the picture never leaves the device.
 */
export function useVideoWords(designId: string) {
  const [stage, setStage] = useState<WordsStage>("idle");
  const { requestUpload } = useFileManager(`studio-v2:${designId}`, {
    allowedFileTypes: ["audio/mpeg"],
    destination: "studio",
  });

  const fileOf = async (video: VideoObject, signal: AbortSignal) => {
    if (video.source.kind === "gallery") {
      return { uuid: video.source.fileId, shiftMs: 0 };
    }
    const sent = sentSound.get(`${designId}:${sourceKey(video)}`);
    if (sent && Date.now() - sent.sentAt < SENT_SOUND_LIFETIME_MS) return sent;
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
    const result = {
      uuid,
      shiftMs: encoded.audioStartMs,
      sentAt: Date.now(),
    };
    sentSound.set(`${designId}:${sourceKey(video)}`, result);
    return result;
  };

  const run = async (
    video: VideoObject,
    language: SpeechLanguage,
    latinWords: boolean,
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
        signal,
        // A transcript an operator is checking takes longer; say so instead of looking stuck.
        (current) => setStage(current.in_review ? "reviewing" : "transcribing"),
      );
      return words.map((word) => captionWordOf(word, file.shiftMs));
    } finally {
      setStage("idle");
    }
  };

  return { run, stage };
}
