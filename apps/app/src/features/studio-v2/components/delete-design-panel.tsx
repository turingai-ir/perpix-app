import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { DesignSummary } from "../model/design";
import { ResponsivePanel } from "./responsive-panel";

interface DeleteDesignPanelProps {
  design: DesignSummary | null;
  onCancel: () => void;
  onConfirm: (design: DesignSummary) => void;
}

/** Asks once more before a design is removed for good. */
export function DeleteDesignPanel({
  design,
  onCancel,
  onConfirm,
}: DeleteDesignPanelProps) {
  const { t } = useAppTranslate();

  return (
    <ResponsivePanel
      open={design !== null}
      onOpenChange={(open) => !open && onCancel()}
      title={t("features.studioV2.delete.heading", {
        title: design?.title ?? "",
      })}
      description={t("features.studioV2.delete.warning")}
      closeLabel={t("features.studioV2.close")}
      footer={
        <>
          <Button
            variant="destructive"
            onClick={() => design && onConfirm(design)}
          >
            {t("features.studioV2.delete.confirm")}
          </Button>
          <Button variant="plain" onClick={onCancel}>
            {t("features.studioV2.delete.cancel")}
          </Button>
        </>
      }
    />
  );
}
