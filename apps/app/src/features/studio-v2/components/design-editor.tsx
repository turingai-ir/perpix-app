import { useState, type ReactNode } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { useDeleteKey } from "../hooks/use-delete-key";
import { TOOL_CATEGORIES } from "../model/tool-categories";
import { useDesignDocument } from "../hooks/use-design-document";
import type { Design } from "../model/design";
import {
  ALL_DEFINITIONS,
  definitionOf,
  type DesignObject,
} from "../objects/registry";
import { DesignCanvas } from "./design-canvas";
import { DesignDock, type DockCategory } from "./design-dock";
import { SaveStatus } from "./save-status";
import { StudioV2Screen } from "./studio-v2-screen";

interface DesignEditorProps {
  design: Design;
  /** The link back to the list, which sits beside the save status. */
  back: ReactNode;
}

/**
 * The editor of one design: the canvas, the toolbar and the save status, put together. It knows objects only
 * through their definitions, so it does not change when a new kind of object is added.
 */
export function DesignEditor({ design, back }: DesignEditorProps) {
  const { t } = useAppTranslate();
  const { document, status, retry, add, replace, remove } =
    useDesignDocument(design);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const selected = document.objects.find((object) => object.id === selectedId);
  const Properties = selected ? definitionOf(selected).Properties : undefined;

  const create = (object: DesignObject) => {
    add(object);
    setSelectedId(object.id);
  };
  const removeSelected = () => {
    if (!selected) return;
    remove(selected.id);
    setSelectedId(null);
  };
  useDeleteKey(removeSelected);

  const categories: DockCategory[] = TOOL_CATEGORIES.map((category) => ({
    ...category,
    tools: ALL_DEFINITIONS.filter(
      ({ add: tool }) => tool.category === category.id,
    ).map(({ kind, add: tool }) => ({
      kind,
      labelKey: tool.labelKey,
      Icon: tool.Icon,
      onSelect: () => setAdding(kind),
    })),
  }));

  return (
    <StudioV2Screen
      title={design.title}
      action={
        <>
          <SaveStatus status={status} onRetry={retry} />
          {back}
        </>
      }
      footer={
        <DesignDock
          categories={categories}
          selection={
            selected
              ? {
                  onDelete: removeSelected,
                  properties: Properties ? (
                    <Properties
                      object={selected}
                      onChange={(patch) => replace({ ...selected, ...patch })}
                    />
                  ) : undefined,
                }
              : null
          }
        />
      }
      fill
    >
      <DesignCanvas
        width={design.width}
        height={design.height}
        objects={document.objects}
        selected={selected}
        onSelect={setSelectedId}
        onObjectChange={replace}
        label={t("features.studioV2.editor.canvas")}
      />
      {ALL_DEFINITIONS.map(({ kind, add: { Panel } }) => (
        <Panel
          key={kind}
          open={adding === kind}
          onOpenChange={(open) => setAdding(open ? kind : null)}
          canvas={design}
          onCreate={create}
        />
      ))}
    </StudioV2Screen>
  );
}
