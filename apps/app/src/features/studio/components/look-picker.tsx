import { useMemo } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { BrandColors } from "../model/brand-colors";
import { EMPTY_DOCUMENT, type DesignDocument } from "../model/document";
import { LOOK_IDS, textLook, type LookId } from "../model/look";
import { createTextObject } from "../objects/text/text-model";
import { PaintPreview } from "./brand/paint-preview";

const SWATCH = { width: 240, height: 150 };

/** A word in the look, over colours that show what glass and letters alone do. */
const swatchOf = (
  id: LookId,
  word: string,
  brand: BrandColors | undefined,
): DesignDocument => ({
  ...EMPTY_DOCUMENT,
  duration: 1,
  background: { kind: "gradient", from: "#0f766e", to: "#f97316", angle: 115 },
  objects: [
    {
      ...createTextObject(word, SWATCH, { start: 0, duration: 1 }),
      ...textLook(id, brand),
      id,
      x: SWATCH.width / 2,
      y: SWATCH.height / 2,
      width: 150,
      height: 70,
      fontSize: 50,
    },
  ],
});

interface LookPickerProps {
  value: LookId | null | undefined;
  /** The shop's colours, for its own look. */
  brand: BrandColors | undefined;
  onPick: (id: LookId) => void;
}

/** The ready-made looks, each drawn by the painters the video is drawn with. */
export function LookPicker({ value, brand, onPick }: LookPickerProps) {
  const { t } = useAppTranslate();
  const word = t("features.studio.looks.sample");
  const swatches = useMemo(
    () => LOOK_IDS.map((id) => ({ id, document: swatchOf(id, word, brand) })),
    [word, brand],
  );

  return (
    <div
      role="group"
      aria-label={t("features.studio.looks.title")}
      className="grid grid-cols-3 gap-2 sm:grid-cols-4"
    >
      {swatches.map(({ id, document }) => (
        <Button
          key={id}
          variant="subtle"
          shape="rounded"
          aria-pressed={value === id}
          className="h-auto min-w-0 flex-col gap-1 overflow-hidden p-1.5 whitespace-normal pointer-coarse:h-auto pointer-coarse:px-1.5"
          onClick={() => onPick(id)}
        >
          <PaintPreview
            document={document}
            size={SWATCH}
            pixels={240}
            label=""
            className="aspect-8/5 w-full rounded-control"
          />
          <span className="max-w-full truncate text-caption leading-tight">
            {t(`features.studio.looks.${id}`)}
          </span>
        </Button>
      ))}
    </div>
  );
}
