import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import {
  applyReady,
  hasOwnLook,
  hasReadyObjects,
  type ReadyPlan,
} from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";
import type { CanvasSize } from "../../objects/base";
import { dropBrand, keepBrand } from "../../services/settings-sync";
import type { BrandKit } from "../../storage/brand-kit";
import { ResponsivePanel } from "../responsive-panel";
import { captionBandsOf } from "./caption-bands";
import { ProductFields } from "./product-fields";
import { ReadyPreview } from "./ready-preview";
import { ShopSection } from "./shop-section";
import { useBrand } from "./use-brand";
import { channelOf, useReadyForm } from "./use-ready-form";

interface ReadyPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canvas: CanvasSize;
  document: DesignDocument;
  /** The moment the editor shows, in seconds. */
  at: number;
  /** Makes one edit of the design: one step of the history. */
  onEdit: (recipe: (draft: DesignDocument) => void) => void;
}

/** "Ready to sell": this video's price and how to order, put on it with one tap. */
export function ReadyPanel({
  open,
  onOpenChange,
  canvas,
  document,
  at,
  onEdit,
}: ReadyPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const { kit, setKit } = useBrand(open);
  const form = useReadyForm(open, kit, document.objects);
  const [captionsOn, setCaptionsOn] = useState(true);
  const hasCaptions = document.objects.some(
    (object) => object.kind === "caption",
  );
  const choosable = hasCaptions && hasOwnLook(form.draft);

  const planFor = (shop: BrandKit): ReadyPlan => ({
    kit: shop,
    product: form.said,
    words: {
      unit: t("features.studio.card.unit"),
      offLabel: t("features.studio.card.off"),
      order: key(`orderLine.${channelOf(shop)}`),
    },
    canvas,
    logoName: key("logoName"),
    captionBands: captionBandsOf(document.objects),
    captions: choosable && captionsOn,
  });

  const apply = async () => {
    const shop = form.finished();
    if (!shop) return;
    const again = hasReadyObjects(document);
    onEdit(applyReady(planFor(shop)));
    onOpenChange(false);
    setKit(shop);
    if (!(await keepBrand(shop))) toast.warning(key("visitOnly"));
    else toast.success(key(again ? "updated" : "applied"));
  };

  const forget = async () => {
    await dropBrand();
    form.forget();
    setKit(null);
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="tall"
      title={key("title")}
      closeLabel={t("features.studio.close")}
      footer={
        // Nothing to press while the shop is being read.
        kit === undefined ? undefined : (
          <Button variant="tinted" shape="pill" onClick={() => void apply()}>
            {key("apply")}
          </Button>
        )
      }
    >
      {open && kit !== undefined ? (
        <div className="flex flex-col gap-block">
          <ReadyPreview
            document={document}
            plan={planFor(form.draft)}
            canvas={canvas}
            at={at}
          />
          <ProductFields form={form} />
          <ShopSection
            form={form}
            saved={Boolean(kit)}
            onRemove={() => void forget()}
            captions={choosable ? captionsOn : null}
            onCaptions={setCaptionsOn}
          />
        </div>
      ) : null}
    </ResponsivePanel>
  );
}
