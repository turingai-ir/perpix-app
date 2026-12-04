import { AudioBufferSink } from "mediabunny";

import { openVideo } from "./video-probe";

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
    for (const clip of clips) {
      if (clip.start + clip.duration <= time || clip.volume === 0) continue;
      void this.schedule(context, clip, time, generation).catch(() => {});
    }
  }

  /** The design's time by the sound's clock while it plays, so picture and sound do not drift apart. */
  time(): number | null {
    if (!this.context || this.context.state !== "running") return null;
    if (!this.active) return null;
    return this.context.currentTime - this.base;
  }

  private async schedule(
    context: AudioContext,
    clip: AudioClip,
    time: number,
    generation: number,
  ) {
    const input = openVideo(clip.file);
    try {
      const track = await input.getPrimaryAudioTrack();
      if (!track || generation !== this.generation) return;
      const gain = context.createGain();
      gain.gain.value = clip.volume;
      gain.connect(context.destination);
      const from = clip.offset + Math.max(0, time - clip.start);
      const to = clip.offset + clip.duration;
      const sink = new AudioBufferSink(track);
      for await (const { buffer, timestamp } of sink.buffers(from, to)) {
        if (generation !== this.generation) break;
        const at = this.base + clip.start + (timestamp - clip.offset);
        const skip = Math.max(0, from - timestamp, context.currentTime - at);
        const length = Math.min(buffer.duration, to - timestamp) - skip;
        if (length > 0) {
          const node = context.createBufferSource();
          node.buffer = buffer;
          node.connect(gain);
          node.start(Math.max(at, context.currentTime), skip, length);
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
      input.dispose();
    }
  }

  stop() {
    // A scheduling loop that is still decoding sees the new generation and ends.
    this.generation++;
    this.active = false;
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
