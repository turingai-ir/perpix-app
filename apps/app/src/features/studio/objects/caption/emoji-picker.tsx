import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { EMOJI_CATEGORIES } from "./emoji-choices";

interface EmojiPickerProps {
  value: string | undefined;
  onPick: (emoji: string | undefined) => void;
  /** Optional controlled open state so a parent toolbar can place the trigger inline. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When true, only renders the expandable emoji grid (parent renders the trigger). */
  stripOnly?: boolean;
}

/**
 * Categorized, fixed-height emoji grid so a full emoji library stays compact and never breaks
 * the sheet/dialog layout.
 */
export function EmojiStrip({
  value,
  onPick,
}: {
  value: string | undefined;
  onPick: (emoji: string | undefined) => void;
}) {
  const { t } = useAppTranslate();
  const [activeId, setActiveId] = useState<string>(
    () =>
      EMOJI_CATEGORIES.find((cat) =>
        value ? cat.emojis.includes(value) : false,
      )?.id ?? EMOJI_CATEGORIES[0]!.id,
  );
  const current =
    EMOJI_CATEGORIES.find((cat) => cat.id === activeId) ?? EMOJI_CATEGORIES[0]!;

  return (
    <div className="flex flex-col gap-1.5 rounded-control border border-foreground/10 bg-foreground/[0.03] p-2">
      <div
        role="tablist"
        aria-label={t("features.studio.caption.emoji.title")}
        className="flex items-center justify-between gap-0.5 overflow-x-auto border-b border-foreground/8 pb-1.5"
      >
        {EMOJI_CATEGORIES.map((category) => {
          const selected = category.id === current.id;
          return (
            <Button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={category.label}
              title={category.label}
              variant="ghost"
              size="icon-xs"
              shape="pill"
              className={cn("shrink-0 text-base", selected && "selected-state")}
              onClick={() => setActiveId(category.id)}
            >
              {category.icon}
            </Button>
          );
        })}
      </div>
      <fieldset
        aria-label={current.label}
        className="grid max-h-36 grid-cols-7 gap-1 overflow-y-auto border-0 p-0 sm:grid-cols-8"
      >
        {current.emojis.map((emoji) => (
          <Button
            key={emoji}
            type="button"
            variant="plain"
            size="icon-sm"
            className="w-full text-title-3"
            aria-pressed={emoji === value}
            onClick={() => onPick(emoji === value ? undefined : emoji)}
          >
            {emoji}
          </Button>
        ))}
      </fieldset>
    </div>
  );
}

/** A button that opens a categorized emoji grid for the word; in the flow, so it covers nothing. */
export function EmojiPicker({
  value,
  onPick,
  open: controlledOpen,
  onOpenChange,
  stripOnly = false,
}: EmojiPickerProps) {
  const { t } = useAppTranslate();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;

  if (stripOnly) {
    return open ? <EmojiStrip value={value} onPick={onPick} /> : null;
  }

  return (
    <div className="flex flex-col gap-group">
      <div className="flex gap-group">
        <Button
          variant="outline"
          size="sm"
          className={cn("flex-1", value && "selected-state")}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {t("features.studio.caption.emoji.title")}
          {value ? <span>{value}</span> : null}
        </Button>
        {value ? (
          <Button variant="ghost" size="sm" onClick={() => onPick(undefined)}>
            {t("features.studio.caption.emoji.remove")}
          </Button>
        ) : null}
      </div>
      {open ? <EmojiStrip value={value} onPick={onPick} /> : null}
    </div>
  );
}
