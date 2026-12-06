import type { ComponentType, ReactNode } from "react";
import { PlusIcon, TrashIcon, type IconProps } from "@phosphor-icons/react";

import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
} from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { ToolCategory } from "../model/tool-categories";

interface DockTool {
  kind: string;
  /** The message key of its label. */
  labelKey: string;
  Icon: ComponentType<IconProps>;
  onSelect: () => void;
}

export interface DockCategory extends ToolCategory {
  tools: readonly DockTool[];
  /** A category that is one action (the background) runs it at once instead of listing tools. */
  onSelect?: () => void;
}

interface DesignDockProps {
  categories: readonly DockCategory[];
  /** The selected object: its own controls (if its kind has any) and how to remove it. Null when none is. */
  selection: {
    properties?: ReactNode;
    /** Tools of the clip (cut, copy) while the timeline is open, before the object's own. */
    clipTools?: ReactNode;
    /** More controls after the properties, e.g. the timing nudges while the timeline is open. */
    extra?: ReactNode;
    onDelete: () => void;
    /** Lets go of the object, so the tools to add are shown again. */
    onDeselect: () => void;
  } | null;
}

/**
 * The one bar at the bottom of the editor. It is always a single row of the same height, so the canvas above it
 * never changes size: it shows the tool categories, then the tools of one, and while an object is selected it
 * shows that object's options instead.
 */
export function DesignDock({ categories, selection }: DesignDockProps) {
  const { t } = useAppTranslate();

  if (selection) {
    return (
      <Toolbar aria-label={t("features.studioV2.editor.selection")}>
        <ToolbarButton
          onClick={selection.onDeselect}
          aria-label={t("features.studioV2.dock.add")}
        >
          <PlusIcon aria-hidden />
        </ToolbarButton>
        {/* What the object can do (a video's caption first) comes first: on a phone the bar scrolls, and what is last is out of sight. */}
        {selection.properties ? (
          <>
            <ToolbarSeparator />
            {selection.properties}
          </>
        ) : null}
        {selection.clipTools}
        {selection.extra ? (
          <>
            <ToolbarSeparator />
            {selection.extra}
          </>
        ) : null}
        <ToolbarSeparator />
        <ToolbarButton
          variant="destructive"
          onClick={selection.onDelete}
          aria-label={t("features.studioV2.editor.delete")}
        >
          <TrashIcon aria-hidden />
        </ToolbarButton>
      </Toolbar>
    );
  }

  return (
    <Toolbar aria-label={t("features.studioV2.editor.tools")}>
      {/* The tools to add are in the bar itself: nothing is opened first. */}
      {categories
        .flatMap(({ id, labelKey, Icon, onSelect, tools }) =>
          onSelect
            ? [{ key: id, labelKey, Icon, onSelect }]
            : tools.map(({ kind, ...tool }) => ({ key: kind, ...tool })),
        )
        .map(({ key, labelKey, Icon, onSelect }) => (
          <ToolbarButton
            key={key}
            size="default"
            // Icon over its label, as in a tab bar: four tools fit across a phone.
            className="h-auto flex-col gap-0.5 px-1.5 py-1.5 text-caption"
            onClick={onSelect}
          >
            <Icon aria-hidden />
            <span>{t(labelKey)}</span>
          </ToolbarButton>
        ))}
    </Toolbar>
  );
}
