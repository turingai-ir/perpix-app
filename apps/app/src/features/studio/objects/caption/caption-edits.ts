import type { CaptionWord } from "@perpix/caption-renderer";

/** A caption's words, and as they were made when the user has changed them since. */
interface Edited {
  words: CaptionWord[];
  original?: CaptionWord[];
}

/** The words after an edit; the ones from before the first edit are kept, so there is always a way back. */
export const editedWords = (
  caption: Edited,
  words: CaptionWord[],
): Required<Edited> => ({
  words,
  original: caption.original ?? caption.words,
});

export const canRestore = ({ words, original }: Edited): boolean =>
  original !== undefined && JSON.stringify(words) !== JSON.stringify(original);

export const restoredWords = (caption: Edited): Edited => ({
  words: caption.original ?? caption.words,
  original: undefined,
});
