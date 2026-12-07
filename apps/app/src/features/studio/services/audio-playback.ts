import { AudioClock } from "../model/audio-clock";
import { audioPieces } from "./audio-buffers";

/** A stretch of a video's sound on the design's time. */
export interface AudioClip {
  file: Blob;
  /** When the clip starts and how long it runs, in design seconds. */
  start: number;
  duration: number;
  /** Where in the video the clip starts, in seconds. */
  offset: number;
  volume: number;
}

/** How far ahead of the clock sound is decoded and queued. Little, so a phone keeps little in memory. */
const AHEAD = 1.5;
const WAIT = 100;
/** How long the picture waits for the sound to start running before it goes on without it. */
const START_GRACE_MS = 1500;

interface AudioSession {
  type: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * The sound of the videos while the design plays, through one `AudioContext`. All the clips are mixed by Web
 * Audio, because iOS lets only one `<video>` or `<audio>` element play sound at a time. On iOS the context must
 * be started in the tap that plays the design, and the ring/silent switch mutes Web Audio unless the page says
 * it is playing media; both are done in `start`.
 */
export class AudioPlayback {
  private context: AudioContext | null = null;
  private base = 0;
  private generation = 0;
  private nodes = new Set<AudioScheduledSourceNode>();
  private wasRunning = false;
  private active = false;
  private clock: AudioClock | null = null;

  private onInterrupted: (() => void) | null = null;

  /** `handler` is called when the system takes the sound away (a call, another app): the design should pause. */
  whenInterrupted(handler: (() => void) | null) {
    this.onInterrupted = handler;
  }

  private ensureContext(): AudioContext {
    if (this.context) return this.context;
    const session = (navigator as Navigator & { audioSession?: AudioSession })
      .audioSession;
    if (session) session.type = "playback";
    const context = new AudioContext({ latencyHint: "playback" });
    context.addEventListener("statechange", () => {
      if (context.state === "running") this.wasRunning = true;
      else if (this.wasRunning && this.active) this.onInterrupted?.();
    });
    this.context = context;
    return context;
  }

  /** Must be called in the same task as the user's tap on play, or iOS keeps the sound off. */
  start(clips: readonly AudioClip[], time: number) {
    this.stop();
    if (clips.length === 0) return;
    const context = this.ensureContext();
    void context.resume().catch(() => {});
    const generation = ++this.generation;
    this.active = true;
    this.base = context.currentTime - time;
    this.clock = new AudioClock({
      startTime: time,
      graceMs: START_GRACE_MS,
      contextTime: () => context.currentTime,
      isRunning: () => context.state === "running",
      wallTime: () => performance.now(),
    });
    for (const clip of clips) {
      if (clip.start + clip.duration <= time || clip.volume === 0) continue;
      void this.schedule(context, clip, time, generation).catch(() => {});
    }
  }

  /** The design's time by the sound's clock while it plays, so picture and sound do not drift apart. */
  time(): number | null {
    if (!this.active || !this.clock) return null;
    const time = this.clock.read();
    // The sound never started: it must not begin later, out of step with the picture that went on without it.
    if (this.clock.gaveUp) this.stop();
    return time;
  }

  private async schedule(
    context: AudioContext,
    clip: AudioClip,
    time: number,
    generation: number,
  ) {
    const gain = context.createGain();
    gain.gain.value = clip.volume;
    gain.connect(context.destination);
    const from = clip.offset + Math.max(0, time - clip.start);
    const to = clip.offset + clip.duration;
    const pieces = audioPieces(clip.file, context, from, to);
    try {
      for await (const { buffer, timestamp, offset } of pieces) {
        if (generation !== this.generation) break;
        // `offset` into the buffer is `timestamp` in the video, which is this moment on the sound's clock.
        const at = this.base + clip.start + (timestamp - clip.offset);
        const skip = Math.max(0, from - timestamp, context.currentTime - at);
        const length =
          Math.min(buffer.duration - offset, to - timestamp) - skip;
        if (length > 0) {
          const node = context.createBufferSource();
          node.buffer = buffer;
          node.connect(gain);
          node.start(Math.max(at, context.currentTime), offset + skip, length);
          this.nodes.add(node);
          node.onended = () => this.nodes.delete(node);
        }
        while (
          generation === this.generation &&
          at - context.currentTime > AHEAD
        ) {
          await sleep(WAIT);
        }
      }
    } finally {
      await pieces.return();
    }
  }

  stop() {
    // A scheduling loop that is still decoding sees the new generation and ends.
    this.generation++;
    this.active = false;
    this.clock = null;
    for (const node of this.nodes) {
      try {
        node.stop();
      } catch {
        // A node that has not started yet cannot be stopped twice; it is dropped all the same.
      }
    }
    this.nodes.clear();
  }

  dispose() {
    this.stop();
    this.onInterrupted = null;
    void this.context?.close().catch(() => {});
    this.context = null;
  }
}
