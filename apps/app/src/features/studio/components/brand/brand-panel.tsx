import { useState } from "react";

import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import {
  applyBrand,
  hasBrandObjects,
  type BrandChoices,
} from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";
import type { CanvasSize } from "../../objects/base";
import { dropBrand, keepBrand } from "../../services/settings-sync";
import { ResponsivePanel } from "../responsive-panel";
import { BrandFooter } from "./brand-footer";
import { BrandFields } from "./brand-form";
import { BrandSummary } from "./brand-summary";
import { captionBandsOf } from "./caption-bands";
import { useBrand } from "./use-brand";
import { useBrandForm } from "./use-brand-form";

interface BrandPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canvas: CanvasSize;
  objects: DesignDocument["objects"];
  /** Makes one edit of the design: one step of the history. */
  onEdit: (recipe: (draft: DesignDocument) => void) => void;
}

const ALL: BrandChoices = { logo: true, handle: true, captions: true };

/** "My brand": set up once, then put on a design with one tap. */
export function BrandPanel({
  open,
  onOpenChange,
  canvas,
  objects,
  onEdit,
}: BrandPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const { kit, setKit } = useBrand(open);
  const form = useBrandForm();
  const [editing, setEditing] = useState(false);
  const [choices, setChoices] = useState(ALL);
  const captions = objects.some((object) => object.kind === "caption");
  const filling = kit === null || editing;

  const change = (next: boolean) => {
    if (!next) {
      setEditing(false);
      form.reset(null);
    }
    onOpenChange(next);
  };

  const save = async () => {
    const next = form.finished();
    if (!next) return;
    if (!(await keepBrand(next))) toast.warning(key("visitOnly"));
    setKit(next);
    setEditing(false);
  };

  const apply = () => {
    if (!kit) return;
    const wanted =
      (choices.logo && kit.logo) ||
      (choices.handle && kit.handle) ||
      (choices.captions && captions);
    if (!wanted) {
      toast.info(key("nothing"));
      return;
    }
    const again = hasBrandObjects({ objects });
    onEdit(
      applyBrand({
        kit,
        choices,
        canvas,
        logoName: key("logoName"),
        captionBands: captionBandsOf(objects),
      }),
    );
    toast.success(key(again ? "updated" : "applied"));
    change(false);
  };

  const forget = async () => {
    await dropBrand();
    form.reset(null);
    setEditing(false);
    setKit(null);
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={change}
      detent="tall"
      title={key("title")}
      closeLabel={t("features.studio.close")}
      footer={
        // Nothing to press while the kit is being read.
        kit === undefined && !editing ? undefined : (
          <BrandFooter
            filling={filling}
            saved={Boolean(kit)}
            onSave={() => void save()}
            onRemove={() => void forget()}
            onEdit={() => {
              form.reset(kit ?? null);
              setEditing(true);
            }}
            onApply={apply}
          />
        )
      }
    >
      {filling ? <BrandFields form={form} /> : null}
      {!filling && kit ? (
        <BrandSummary
          kit={kit}
          choices={choices}
          onChoices={setChoices}
          captions={captions}
        />
      ) : null}
    </ResponsivePanel>
  );
}
