/**
 * The pictures of a design, decoded and ready for painters, which cannot wait. It has no React and no page-only
 * calls, so the editor and the export worker both use it. A data address is decoded by hand: the page's content
 * policy does not let `fetch` read one.
 */
const MAX_KEPT = 12;
const ready = new Map<string, ImageBitmap>();
const loading = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let epoch = 0;

/** Moves on whenever a picture becomes drawable: what was drawn before it must be drawn again. */
export const imageEpoch = (): number => epoch;

export const subscribeImages = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const blobOfDataUrl = (src: string): Blob => {
  const comma = src.indexOf(",");
  const type = src.slice(5, src.indexOf(";"));
  const binary = atob(src.slice(comma + 1));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new Blob([bytes], { type });
};

const keep = (src: string, bitmap: ImageBitmap) => {
  ready.set(src, bitmap);
  for (const [old, stale] of ready) {
    if (ready.size <= MAX_KEPT) break;
    stale.close();
    ready.delete(old);
    loading.delete(old);
  }
  epoch += 1;
  listeners.forEach((listener) => listener());
};

/** Decodes a picture once; one that cannot be decoded stays a placeholder. */
export const loadImage = (src: string): Promise<void> => {
  let pending = loading.get(src);
  if (!pending) {
    pending = Promise.resolve()
      .then(() => createImageBitmap(blobOfDataUrl(src)))
      .then((bitmap) => keep(src, bitmap))
      .catch(() => undefined);
    loading.set(src, pending);
  }
  return pending;
};

/** The picture if it is decoded; else null, and its decoding is started. */
export const imageOf = (src: string): ImageBitmap | null => {
  const bitmap = ready.get(src);
  if (bitmap) return bitmap;
  void loadImage(src);
  return null;
};

/** Makes every picture among `objects` drawable, for a worker that paints right away. */
export async function registerImages(
  objects: readonly { kind: string; src?: unknown }[],
): Promise<void> {
  await Promise.all(
    objects.map((object) =>
      object.kind === "image" && typeof object.src === "string"
        ? loadImage(object.src)
        : undefined,
    ),
  );
}
