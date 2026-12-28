import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { dropBrand, keepBrand } from "../../services/settings-sync";
import { ResponsivePanel } from "../responsive-panel";
import { ShopSection } from "./shop-section";
import { useBrand } from "./use-brand";
import { useReadyForm } from "./use-ready-form";

interface BrandSettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Account-synced brand kit editor opened from Studio settings (without needing an open video). */
export function BrandSettingsPanel({
  open,
  onOpenChange,
}: BrandSettingsPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.brand.${name}`);
  const { kit, setKit } = useBrand(open);
  const form = useReadyForm(open, kit, []);

  const save = async () => {
    const next = form.finished();
    if (!next) return;
    setKit(next);
    const kept = await keepBrand(next);
    if (!kept) toast.warning(key("visitOnly"));
    onOpenChange(false);
  };

  const remove = async () => {
    setKit(null);
    await dropBrand();
    onOpenChange(false);
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="tall"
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
        <ShopSection
          form={form}
          saved={Boolean(kit)}
          onRemove={() => void remove()}
          captions={null}
          onCaptions={() => {}}
        />
        <Typography variant="footnote" tone="muted">
          {key("note")}
        </Typography>
      </div>
    </ResponsivePanel>
  );
}
