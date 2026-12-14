import { getTranscript, requestTranscript } from "./transcripts/transcripts";
import {
  SPEECH_LANGUAGES,
  TRANSCRIPT_POLL_MS,
  type Transcript,
} from "./transcripts/transcript";

export type SpeechLanguage = (typeof SPEECH_LANGUAGES)[number];

/** A transcript that never finishes is given up on after this long. */
const GIVE_UP_MS = 10 * 60_000;

export class TranscriptFailedError extends Error {}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });

/** Asks for the words spoken in a file and waits until they are ready. */
export async function transcribeFile(
  fileUuid: string,
  language: SpeechLanguage,
  latinWords: boolean,
  signal: AbortSignal,
  onUpdate?: (transcript: Transcript) => void,
): Promise<Transcript> {
  const deadline = Date.now() + GIVE_UP_MS;
  let transcript = await requestTranscript({
    file_uuid: fileUuid,
    language,
    latin_words: latinWords,
    // Ignored by the server; the generated contract still asks for it.
    smart_terms: false,
  });
  while (transcript.status === "PROCESSING") {
    onUpdate?.(transcript);
    if (Date.now() > deadline) throw new TranscriptFailedError("timeout");
    await sleep(TRANSCRIPT_POLL_MS, signal);
    transcript = await getTranscript(transcript.uuid, signal);
  }
  if (transcript.status === "FAILED") {
    throw new TranscriptFailedError(transcript.failure_message ?? "");
  }
  return transcript;
}
