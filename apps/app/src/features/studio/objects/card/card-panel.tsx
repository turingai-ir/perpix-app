import { useMemo } from "react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { PaintPreview } from "../../components/brand/paint-preview";
import { useBrand } from "../../components/brand/use-brand";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { DesignDocument } from "../../model/document";
import { cardLook } from "../../model/look";
import { CardFields } from "./card-form";
import { cardSize, type CardObject } from "./card-model";
import { useCardForm } from "./use-card-form";

export type CardDraft = Pick<
  CardObject,
  | "variant"
  | "title"
  | "price"
  | "oldPrice"
  | "text"
  | "note"
  | "unit"
  | "offLabel"
> &
  Partial<
    Pick<CardObject, "fill" | "ink" | "accent" | "fontFamily" | "look" | "fx">
  >;

interface CardPanelProps {
  onOpenChange: (open: boolean) => void;
  /** The card being changed; none for a new one. */
  initial?: CardObject;
  /** Total video duration in seconds, used for the quick "whole video" chip when adding. */
  total?: number;
  /** `seconds` is how long a new card stays. */
  onConfirm: (draft: CardDraft, seconds: number) => void;
}

/** Unified product tag / card dialog: product name, price, discount, look and duration. */
export function CardPanel({
  onOpenChange,
  initial,
  total,
  onConfirm,
}: CardPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.card.${name}`);
  const { kit } = useBrand(true);
  const form = useCardForm(
    initial,
    { unit: key("unit"), offLabel: key("off") },
    total,
  );

  // A new card is in the brand's font; a changed one keeps its own unless the brand's look is picked.
  let colors: Partial<CardDraft> = {};
  if (form.look) {
    colors = cardLook(form.look, kit?.colors);
    if (!initial || form.look === "mine") {
      colors = { ...colors, fontFamily: kit?.fontFamily };
    }
  }
  const draft: CardDraft = { ...form.content, ...colors };

  const shown = JSON.stringify([draft, initial]);
  const preview = useMemo(() => {
    const [content] = JSON.parse(shown) as [CardDraft];
    // Before a price is typed the card shows a zero, so its shape is seen.
    const filled = {
      ...content,
      price: content.price ?? 0,
      text:
        content.variant === "handle"
          ? content.text || "@yourshop"
          : content.text,
    };
    const size = cardSize(filled, 1);
    const card: CardObject = {
      ...cardLook("mine"),
      ...(initial && {
        fill: initial.fill,
        ink: initial.ink,
        accent: initial.accent,
        fontFamily: initial.fontFamily,
        look: initial.look,
        fx: initial.fx,
      }),
      ...filled,
      ...size,
      id: "preview",
      kind: "card",
      x: size.width / 2,
      y: size.height / 2,
      rotation: 0,
      start: 0,
      duration: 1,
      opacity: 1,
      animation: {},
    };
    const document: DesignDocument = {
      fps: 30,
      duration: 1,
      background: {
        kind: "gradient",
        from: "#334155",
        to: "#94a3b8",
        angle: 160,
      },
      objects: [card],
    };
    return { document, size };
  }, [shown, initial]);

  return (
    <ResponsivePanel
      open
      onOpenChange={onOpenChange}
      size="lg"
      detent="tall"
      title={key(initial ? "editTitle" : "title")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button
          variant="tinted"
          shape="pill"
          disabled={kit === undefined}
          onClick={() => {
            if (!form.check()) return;
            onConfirm(draft, form.length);
            onOpenChange(false);
          }}
        >
          {key(initial ? "save" : "add")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <div className="flex items-center justify-center rounded-card border border-border/60 bg-night/30 p-3">
          <PaintPreview
            document={preview.document}
            size={preview.size}
            label={key("preview")}
            className="mx-auto max-h-48 w-auto max-w-full rounded-control"
          />
        </div>
        <CardFields
          form={form}
          adding={!initial}
          total={total}
          brand={kit?.colors}
        />
        <Typography variant="footnote" tone="muted">
          {key("brandHint")}
        </Typography>
      </div>
    </ResponsivePanel>
  );
}
