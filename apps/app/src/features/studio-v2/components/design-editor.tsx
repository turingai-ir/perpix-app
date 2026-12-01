import { useEffect, useState, type ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { useDesignAutosave } from "../hooks/use-design-autosave";
import type { Design } from "../model/design";
import {
  newIconItem,
  parseDocument,
  type DesignDocument,
  type IconItem,
} from "../model/document";
import type { IconCatalog } from "../model/icon-catalog";
import { DesignCanvas } from "./design-canvas";
import { DesignToolbar } from "./design-toolbar";
import { IconPickerPanel } from "./icon-picker-panel";
import { SaveStatus } from "./save-status";
import { StudioV2Screen } from "./studio-v2-screen";

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, which sits beside the save status. */
  back: ReactNode;
  catalog: IconCatalog;
}

/**
 * The editor of one design. The document lives here while it is edited; every change is handed to the autosave,
 * which sends it to the server once the user pauses.
 */
export function DesignEditor({ design, back, catalog }: DesignEditorProps) {
  const { t } = useAppTranslate();
  const [document, setDocument] = useState(() =>
    parseDocument(design.document),
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const autosave = useDesignAutosave({
    uuid: design.uuid,
    revision: design.revision,
  });

  const { change } = autosave;
  const update = (
    edit: (items: DesignDocument["items"]) => DesignDocument["items"],
  ) => {
    const next = { items: edit(document.items) };
    setDocument(next);
    change(next);
  };

  const selected = document.items.find((item) => item.id === selectedId);

  const addIcon = (icon: string) => {
    const item = newIconItem(icon, design);
    update((items) => [...items, item]);
    setSelectedId(item.id);
  };
  const changeItem = (item: IconItem) =>
    update((items) => items.map((it) => (it.id === item.id ? item : it)));
  const removeSelected = () => {
    if (!selectedId) return;
    update((items) => items.filter((item) => item.id !== selectedId));
    setSelectedId(null);
  };

  // Delete removes the selected icon, unless the user is typing somewhere.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      removeSelected();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, document]);

  return (
    <StudioV2Screen
      title={design.title}
      action={
        <>
          <SaveStatus status={autosave.status} onRetry={autosave.retry} />
          {back}
        </>
      }
      footer={
        <DesignToolbar
          onAddIcon={() => setPickerOpen(true)}
          color={selected?.color ?? null}
          onColorChange={(color) =>
            selected && changeItem({ ...selected, color })
          }
          onDelete={removeSelected}
        />
      }
      fill
      footerTall={selected !== undefined}
    >
      <DesignCanvas
        width={design.width}
        height={design.height}
        items={document.items}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onItemChange={changeItem}
        label={t("features.studioV2.editor.canvas")}
        catalog={catalog}
      />
      <IconPickerPanel
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        catalog={catalog}
        onPick={addIcon}
      />
    </StudioV2Screen>
  );
}
