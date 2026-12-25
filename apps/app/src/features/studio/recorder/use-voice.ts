import { useEffect, useRef, useState, type RefObject } from "react";

import { VoiceGate, levelOf } from "./voice-gate";

const LISTEN_MS = 50;
/** What the meter shows as empty, in decibels; 0 fills it. */
const METER_FROM = -60;
/** Below this nothing is heard at all, as from a muted or broken microphone. */
const SILENT_BELOW = -55;
const SILENT_AFTER = 3;

/**
 * Listens to the microphone of a stream: draws how loud it is on `meter`, tells whether someone is speaking, and
 * whether a recording has heard nothing for a while. Where the sound cannot be listened to, someone always is, so the
 * text goes on by itself.
 */
export function useVoice(
  stream: MediaStream | null,
  meter: RefObject<HTMLElement | null>,
  recording: boolean,
) {
  const speaking = useRef(true);
  const context = useRef<AudioContext | null>(null);
  const listening = useRef(recording);
  const [silent, setSilent] = useState(false);
  useEffect(() => {
    listening.current = recording;
  }, [recording]);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return;
    const made = new AudioContext();
    context.current = made;
    void made.resume().catch(() => {});
    const source = made.createMediaStreamSource(stream);
    const analyser = made.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const gate = new VoiceGate();
    let heardAt = performance.now() / 1000;
    const timer = setInterval(() => {
      if (made.state !== "running") {
        speaking.current = true;
        return;
      }
      analyser.getFloatTimeDomainData(samples);
      const level = levelOf(samples);
      const now = performance.now() / 1000;
      speaking.current = gate.hear(level, now);
      if (level > SILENT_BELOW || !listening.current) heardAt = now;
      setSilent(now - heardAt > SILENT_AFTER);
      const filled = Math.min(1, Math.max(0, 1 - level / METER_FROM));
      if (meter.current) meter.current.style.transform = `scaleX(${filled})`;
    }, LISTEN_MS);
    return () => {
      clearInterval(timer);
      source.disconnect();
      context.current = null;
      speaking.current = true;
      setSilent(false);
      void made.close();
    };
  }, [stream, meter]);

  return {
    silent: recording && silent,
    isSpeaking: () => speaking.current,
    /** A page may only listen after a tap; call this from one. */
    wake: () => void context.current?.resume().catch(() => {}),
  };
}
