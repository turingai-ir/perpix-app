import { useState } from "react";
import { Trash2Icon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { dropBrand, keepBrand } from "../../services/settings-sync";
import { ResponsivePanel } from "../responsive-panel";
import { BrandPreviewCard } from "./brand-preview-card";
import { LookFields } from "./look-fields";
import { RemoveBrandDialog } from "./remove-brand-dialog";
import { ShopFields } from "./shop-fields";
import { useBrand } from "./use-brand";
import { useReadyForm } from "./use-ready-form";

interface BrandSettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Account-synced brand kit editor with live preview and all look & shop controls directly visible. */
export function BrandSettingsPanel({
  open,
  onOpenChange,
}: BrandSettingsPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const { kit, setKit } = useBrand(open);
  const form = useReadyForm(open, kit);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const save = async () => {
    const next = form.finished();
    if (!next) return;
    setKit(next);
    const kept = await keepBrand(next);
    if (!kept) toast.warning(key("visitOnly"));
    else toast.success(key("saved"));
    onOpenChange(false);
  };

  const remove = async () => {
    setConfirmRemove(false);
    setKit(null);
    await dropBrand();
    form.forget();
    onOpenChange(false);
  };

  return (
    <>
      <ResponsivePanel
        open={open}
        onOpenChange={onOpenChange}
        detent="tall"
        size="lg"
        title={key("title")}
        description={key("note")}
        closeLabel={t("features.studio.close")}
        footer={
          <Button
            variant="tinted"
            shape="pill"
            disabled={kit === undefined || form.busy}
            onClick={() => void save()}
          >
            {t("features.studio.card.save")}
          </Button>
        }
      >
        <div className="flex flex-col gap-block">
          <BrandPreviewCard kit={form.draft} />
          <LookFields form={form} />
          <ShopFields form={form} />
          {kit ? (
            <Button
              variant="plain"
              shape="pill"
              className="self-center text-destructive"
              onClick={() => setConfirmRemove(true)}
            >
              <Trash2Icon aria-hidden />
              {key("remove")}
            </Button>
          ) : null}
        </div>
      </ResponsivePanel>
      <RemoveBrandDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        onConfirm={() => void remove()}
      />
    </>
  );
}
