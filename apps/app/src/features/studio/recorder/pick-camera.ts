/** One back or front camera as far as it says what it is. */
export interface Lens {
  deviceId: string;
  label: string;
  torch: boolean;
  continuousFocus: boolean;
}

export const isBackLens = ({ label }: { label: string }): boolean =>
  /back|rear|environment/i.test(label);

/** Android names its cameras "camera N, facing back"; the main one comes first. */
const numberOf = (label: string): number => {
  const found = /camera\s*2?\s+(\d+)\s*,/i.exec(label);
  return found ? Number(found[1]) : Number.POSITIVE_INFINITY;
};

const score = (lens: Lens): number =>
  (lens.torch ? 2 : 0) + (lens.continuousFocus ? 1 : 0);

/**
 * The main back camera of a phone that has several: a browser asked for "environment" may give a secondary lens that
 * cannot focus and has no torch. Null when nothing tells them apart, and then the browser's own choice is left alone.
 */
export function pickBackCamera(lenses: readonly Lens[]): string | null {
  const [best] = lenses
    .filter(isBackLens)
    .sort(
      (a, b) => score(b) - score(a) || numberOf(a.label) - numberOf(b.label),
    );
  if (!best) return null;
  const told = score(best) > 0 || Number.isFinite(numberOf(best.label));
  return told ? best.deviceId : null;
}
