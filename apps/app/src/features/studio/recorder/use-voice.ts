import { useEffect, useRef, type RefObject } from "react";

import { VoiceGate, levelOf } from "./voice-gate";

const LISTEN_MS = 50;
/** What the meter shows as empty, in decibels; 0 fills it. */
const METER_FROM = -60;

/**
 * Listens to the microphone of a stream: draws how loud it is on `meter` and tells whether someone is speaking. Where
 * the sound cannot be listened to, someone always is, so the text goes on by itself.
 */
export function useVoice(
  stream: MediaStream | null,
  meter: RefObject<HTMLElement | null>,
) {
  const speaking = useRef(true);
  const context = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return;
    const made = new AudioContext();
    context.current = made;
    const source = made.createMediaStreamSource(stream);
    const analyser = made.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    const gate = new VoiceGate();
    const timer = setInterval(() => {
      if (made.state !== "running") {
        speaking.current = true;
        return;
      }
      analyser.getFloatTimeDomainData(samples);
      const level = levelOf(samples);
      speaking.current = gate.hear(level, performance.now() / 1000);
      const filled = Math.min(1, Math.max(0, 1 - level / METER_FROM));
      if (meter.current) meter.current.style.transform = `scaleY(${filled})`;
    }, LISTEN_MS);
    return () => {
      clearInterval(timer);
      source.disconnect();
      context.current = null;
      speaking.current = true;
      void made.close();
    };
  }, [stream, meter]);

  return {
    isSpeaking: () => speaking.current,
    /** A page may only listen after a tap; call this from one. */
    wake: () => void context.current?.resume().catch(() => {}),
  };
}
