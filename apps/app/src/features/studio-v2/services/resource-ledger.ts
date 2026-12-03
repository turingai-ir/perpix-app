export type LedgerKind =
  | "worker"
  | "object-url"
  | "bitmap"
  | "video-frame"
  | "audio-context"
  | "opfs-handle"
  | "web-lock";

interface Ledger {
  /** Notes a resource as held; the function it returns notes it as let go, and may be called more than once. */
  open: (kind: LedgerKind) => () => void;
  counts: () => Record<LedgerKind, number>;
}

const KINDS: readonly LedgerKind[] = [
  "worker",
  "object-url",
  "bitmap",
  "video-frame",
  "audio-context",
  "opfs-handle",
  "web-lock",
];

const nothing = () => {};

const noop: Ledger = {
  open: () => nothing,
  counts: () =>
    Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<LedgerKind, number>,
};

function counting(): Ledger {
  const held = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<
    LedgerKind,
    number
  >;
  return {
    open: (kind) => {
      held[kind] += 1;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        held[kind] -= 1;
      };
    },
    counts: () => ({ ...held }),
  };
}

/**
 * Counts what must be let go of: workers, object URLs, bitmaps and the like. Only development counts, and the
 * leak test reads it through `window.__studioLedger`; in production it does nothing. A new kind of resource is
 * opened here when it is made and released when it is let go.
 */
export const ledger: Ledger = import.meta.env.DEV ? counting() : noop;

if (import.meta.env.DEV && typeof window !== "undefined") {
  (window as unknown as { __studioLedger: Ledger }).__studioLedger = ledger;
}
