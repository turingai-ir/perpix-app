import { useState } from "react";

import { Button } from "@perpix/ui/components/button";

import { useAppTranslate } from "@/shared/hooks";
import { EMOJI_CHOICES } from "./emoji-choices";

interface EmojiPickerProps {
  value: string | undefined;
  onPick: (emoji: string | undefined) => void;
}

/** A button that opens one scrolling row of emojis for the word; in the flow, so it covers nothing. */
export function EmojiPicker({ value, onPick }: EmojiPickerProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-group">
      <div className="flex gap-group">
        <Button
          variant={value ? "tinted" : "outline"}
          size="sm"
          className="flex-1"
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
      {open ? (
        <fieldset
          aria-label={t("features.studio.caption.emoji.title")}
          className="flex min-w-0 gap-1 overflow-x-auto border-0 p-0"
        >
          {EMOJI_CHOICES.map((emoji) => (
            <Button
              key={emoji}
              variant={emoji === value ? "tinted" : "plain"}
              size="icon"
              className="shrink-0 text-title-2"
              aria-pressed={emoji === value}
              onClick={() => onPick(emoji === value ? undefined : emoji)}
            >
              {emoji}
            </Button>
          ))}
        </fieldset>
      ) : null}
    </div>
  );
}
