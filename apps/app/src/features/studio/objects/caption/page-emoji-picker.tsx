import { useState } from "react";

import { captionDirection, type CaptionWord } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";

import { EmojiPicker } from "./emoji-picker";

interface PageEmojiPickerProps {
  words: readonly CaptionWord[];
  onPick: (place: number, emoji: string | undefined) => void;
}

/** The emoji of one word of the page on screen: pick the word when there are several, then the emoji. */
export function PageEmojiPicker({ words, onPick }: PageEmojiPickerProps) {
  const [picked, setPicked] = useState(() =>
    Math.max(
      0,
      words.findIndex((word) => word.emoji),
    ),
  );
  const place = Math.min(picked, words.length - 1);
  return (
    <div className="flex min-w-0 flex-col gap-group">
      {words.length > 1 ? (
        <div
          // The words run their own way, not the interface's.
          dir={captionDirection(words.map((word) => word.text))}
          className="flex gap-1 overflow-x-auto"
        >
          {words.map((word, index) => (
            <Button
              key={index}
              size="sm"
              className="shrink-0"
              variant="outline"
              aria-pressed={index === place}
              onClick={() => setPicked(index)}
            >
              <bdi>{word.text}</bdi>
              {word.emoji ? <span>{word.emoji}</span> : null}
            </Button>
          ))}
        </div>
      ) : null}
      <EmojiPicker
        value={words[place]?.emoji}
        onPick={(emoji) => onPick(place, emoji)}
      />
    </div>
  );
}
