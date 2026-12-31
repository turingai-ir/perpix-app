/** A voice is this much louder than the room, in decibels. */
const ABOVE_ROOM = 10;
/** Quieter than this is never a voice, however quiet the room is. */
const LEAST = -55;
/** Someone who stops speaking for this long has paused; the gaps between words are shorter. In seconds. */
const HANG = 0.6;
/** How fast the idea of the room's noise goes up to a louder sound, in decibels per second; down is at once. */
const RISE = 3;
const QUIET = -100;

/**
 * Tells from how loud the microphone is whether the user is speaking. It learns the noise of the room as it goes, so it
 * works next to a fan as in a quiet room.
 */
export class VoiceGate {
  private room: number | null = null;
  private lastVoice = Number.NEGATIVE_INFINITY;
  private lastTime: number | null = null;

  /** `level` in decibels (0 is the loudest there can be), `now` in seconds. */
  hear(level: number, now: number): boolean {
    const heard = Math.max(QUIET, level);
    const passed = this.lastTime === null ? 0 : now - this.lastTime;
    this.lastTime = now;
    // The first sound may already be the voice, so the room is not taken to be louder than a voice can be quiet.
    this.room ??= Math.min(heard, LEAST - ABOVE_ROOM);
    this.room = Math.min(heard, this.room + RISE * passed);
    if (heard > LEAST && heard > this.room + ABOVE_ROOM) this.lastVoice = now;
    return now - this.lastVoice <= HANG;
  }
}

/** How loud samples (from -1 to 1) are, in decibels below the loudest there can be. */
export const levelOf = (samples: Float32Array): number => {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return Math.max(
    QUIET,
    10 * Math.log10(sum / Math.max(1, samples.length) + 1e-10),
  );
};
