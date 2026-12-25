import { useRef, useState } from "react";

import {
  nextPartNumber,
  type PartInfo,
  type Take,
  type TakeShot,
} from "./take-model";
import {
  purgeTakes,
  removePart,
  saveChunk,
  saveRecord,
  type TakeRecord,
} from "./take-store";

/** One part being recorded: given what is recorded as it comes, and closed with the whole of it. */
export interface OpenPart {
  chunk: (blob: Blob) => void;
  end: (blob: Blob, duration: number, to: number) => void;
}

const recordOf = (take: Take, open: TakeRecord["open"]): TakeRecord => ({
  ...take,
  parts: take.parts.map(({ n, duration, from, to }): PartInfo => ({
    n,
    duration,
    from,
    to,
  })),
  open,
});

/**
 * The take, for as long as the recorder is there, and a copy of it on the device as it grows. When the device will not
 * keep it, `saved` says so and it is held in memory alone.
 */
export function useTake() {
  const [take, setTake] = useState<Take | null>(null);
  const [saved, setSaved] = useState(true);
  const current = useRef<Take | null>(null);

  const put = (next: Take | null) => {
    current.current = next;
    setTake(next);
  };
  const note = (writing: Promise<boolean>) =>
    void writing.then((kept) => {
      if (!kept) setSaved(false);
    });

  const begin = (shot: TakeShot, from: number): OpenPart => {
    let now = current.current;
    // A take that was already used makes way for the next one.
    if (!now || now.used || now.parts.length === 0) {
      note(purgeTakes());
      setSaved(true);
      now = {
        ...shot,
        id: crypto.randomUUID(),
        at: Date.now(),
        used: false,
        parts: [],
      };
      put(now);
    }
    const { id } = now;
    const n = nextPartNumber(now.parts);
    let index = 0;
    note(saveRecord(recordOf(now, { n, from })));
    return {
      chunk: (blob) => note(saveChunk(id, n, index++, blob)),
      end: (blob, duration, to) => {
        const held = current.current;
        if (held?.id !== id) return;
        const part = { n, duration, from, to, blob };
        const next = { ...held, parts: [...held.parts, part] };
        put(next);
        note(saveRecord(recordOf(next, null)));
      },
    };
  };

  const dropLast = () => {
    const held = current.current;
    const last = held?.parts.at(-1);
    if (!held || !last) return;
    const next = { ...held, parts: held.parts.slice(0, -1) };
    if (next.parts.length === 0) return discard();
    put(next);
    note(saveRecord(recordOf(next, null)));
    note(removePart(held.id, last.n));
  };

  const discard = () => {
    put(null);
    setSaved(true);
    void purgeTakes();
  };

  const markUsed = () => {
    const held = current.current;
    if (!held) return;
    const next = { ...held, used: true, at: Date.now() };
    void saveRecord(recordOf(next, null));
    // Not shown any more, but still on the device.
    put(null);
  };

  /** Takes up a take that was read back from the device. */
  const restore = (found: Take) => {
    const next = { ...found, used: false };
    put(next);
    note(saveRecord(recordOf(next, null)));
  };

  return { take, saved, begin, dropLast, discard, markUsed, restore };
}

export type TakeControls = ReturnType<typeof useTake>;
