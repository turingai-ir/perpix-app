import type { SpeechLanguage } from "./transcribe";

/** How the user asked for a video's words. */
export interface SpeechOptions {
  language: SpeechLanguage;
  latinWords: boolean;
}

export const DEFAULT_SPEECH: SpeechOptions = {
  language: "auto",
  latinWords: false,
};

/**
 * Captions asked for while a design was being made, waiting for its editor to open. Only in memory, and taken
 * once: every request uses up the user's quota, so a reload or a step back must never ask again.
 */
const waiting = new Map<string, SpeechOptions>();

export const requestCaptions = (designId: string, options: SpeechOptions) =>
  void waiting.set(designId, options);

export const waitingRequest = (designId: string): SpeechOptions | undefined =>
  waiting.get(designId);

/** Forgets the request; says whether there was one. */
export const takeRequest = (designId: string): boolean =>
  waiting.delete(designId);
