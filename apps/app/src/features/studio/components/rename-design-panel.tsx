import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { useAppTranslate } from "@/shared/hooks";
import { DESIGN_TITLE_MAX_LENGTH, type DesignSummary } from "../model/design";
import { ResponsivePanel } from "./responsive-panel";

interface RenameDesignPanelProps {
  design: DesignSummary | null;
  onCancel: () => void;
  onConfirm: (design: DesignSummary, title: string) => void;
}

/** Gives a video in the list another name. */
export function RenameDesignPanel({
  design,
  onCancel,
  onConfirm,
}: RenameDesignPanelProps) {
  const { t } = useAppTranslate();
  const [title, setTitle] = useState("");
  const [shown, setShown] = useState(design);
  if (design !== shown) {
    setShown(design);
    if (design) setTitle(design.title);
  }

  const trimmed = title.trim();
  const save = () => {
    if (!design || !trimmed) return;
    if (trimmed === design.title) onCancel();
    else onConfirm(design, trimmed);
  };

  return (
    <ResponsivePanel
      open={design !== null}
      onOpenChange={(open) => !open && onCancel()}
      title={t("features.studio.rename.heading")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="tinted" disabled={!trimmed} onClick={save}>
          {t("features.studio.rename.save")}
        </Button>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <Input
          label={t("features.studio.create.titleLabel")}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={DESIGN_TITLE_MAX_LENGTH}
          enterKeyHint="done"
          autoComplete="off"
          clearable
          onClear={() => setTitle("")}
          clearLabel={t("features.studio.create.clearTitle")}
        />
      </form>
    </ResponsivePanel>
  );
}
