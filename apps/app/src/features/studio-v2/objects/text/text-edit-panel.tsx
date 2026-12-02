import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { Textarea } from "@perpix/ui/components/textarea";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";

interface TextEditPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  initial: string;
  /** The label of the button that applies the text. */
  confirmLabel: string;
  onConfirm: (text: string) => void;
}

/** Where a text is typed, for a new one and for one being changed. */
export function TextEditPanel({
  open,
  onOpenChange,
  title,
  initial,
  confirmLabel,
  onConfirm,
}: TextEditPanelProps) {
  const { t } = useAppTranslate();
  const [text, setText] = useState(initial);
  const ready = text.trim().length > 0;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      closeLabel={t("features.studioV2.close")}
      footer={
        <>
          <Button variant="subtle" onClick={() => onOpenChange(false)}>
            {t("features.studioV2.close")}
          </Button>
          <Button
            disabled={!ready}
            onClick={() => {
              onConfirm(text);
              onOpenChange(false);
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <Textarea
        dir="auto"
        aria-label={t("features.studioV2.editor.textLabel")}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </ResponsivePanel>
  );
}
