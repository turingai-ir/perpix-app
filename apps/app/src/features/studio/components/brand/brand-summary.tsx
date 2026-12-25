import { useMemo } from "react";

import { List, ListSwitch } from "@perpix/ui/components/list";
import { useAppTranslate } from "@/shared/hooks";
import { applyBrand, type BrandChoices } from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";
import type { BrandKit } from "../../storage/brand-kit";
import { PaintPreview } from "./paint-preview";

const FRAME = { width: 1080, height: 1920 };

interface BrandSummaryProps {
  kit: BrandKit;
  choices: BrandChoices;
  onChoices: (choices: BrandChoices) => void;
  /** Whether the design has captions to colour. */
  captions: boolean;
}

/** The saved kit on a tall frame, and what of it goes onto the design. */
export function BrandSummary({
  kit,
  choices,
  onChoices,
  captions,
}: BrandSummaryProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const logoName = key("logoName");
  const preview = useMemo(() => {
    const document: DesignDocument = {
      fps: 30,
      duration: 5,
      background: {
        kind: "gradient",
        from: "#334155",
        to: "#94a3b8",
        angle: 160,
      },
      objects: [],
    };
    applyBrand({
      kit,
      choices: { ...choices, captions: false },
      canvas: FRAME,
      logoName,
      captionBands: [],
    })(document);
    return document;
  }, [kit, choices, logoName]);

  const rows = [
    { name: "logo", label: "putLogo", shown: Boolean(kit.logo) },
    { name: "handle", label: "putHandle", shown: Boolean(kit.handle) },
    { name: "captions", label: "putCaptions", shown: captions },
  ] as const;

  return (
    <div className="flex flex-col gap-block">
      <PaintPreview
        document={preview}
        size={FRAME}
        label={key("preview")}
        className="mx-auto h-[min(36dvh,18rem)] w-auto rounded-card"
      />
      <List variant="subtle">
        {rows
          .filter((row) => row.shown)
          .map(({ name, label }) => (
            <ListSwitch
              key={name}
              checked={choices[name]}
              onCheckedChange={(checked) =>
                onChoices({ ...choices, [name]: checked })
              }
            >
              {key(label)}
            </ListSwitch>
          ))}
      </List>
    </div>
  );
}
