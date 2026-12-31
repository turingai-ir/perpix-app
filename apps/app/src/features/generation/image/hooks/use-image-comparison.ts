import { startTransition, useState } from "react";

import type { ImageComparisonItem } from "../components/image-comparison.types";

const MAX_COMPARED = 4;

/** The pictures picked to be looked at side by side. */
export function useImageComparison() {
  const [items, setItems] = useState<ImageComparisonItem[]>([]);

  const toggle = (item: ImageComparisonItem) => {
    startTransition(() => {
      setItems((current) => {
        if (current.some(({ fileId }) => fileId === item.fileId)) {
          return current.filter(({ fileId }) => fileId !== item.fileId);
        }
        if (current.length >= MAX_COMPARED) return current;
        return [...current, item];
      });
    });
  };

  return {
    items,
    ids: new Set(items.map(({ fileId }) => fileId)) as ReadonlySet<string>,
    isFull: items.length >= MAX_COMPARED,
    toggle,
    remove: (fileId: string) =>
      setItems((current) => current.filter((item) => item.fileId !== fileId)),
    clear: () => setItems([]),
  };
}

export type ImageComparisonState = ReturnType<typeof useImageComparison>;
