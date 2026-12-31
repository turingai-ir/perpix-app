import { useState } from "react";

import { formatPrice, parsePrice } from "../../model/price";
import { parseSide } from "../../model/design-sizes";
import type { LookId } from "../../model/look";
import type { CardContent, CardObject } from "./card-model";

const DEFAULT_SECONDS = 4;
const MAX_SECONDS = 60;

interface Words {
  unit: string;
  offLabel: string;
}

type CardError = "price" | "old" | "text" | "seconds";

const written = (price: number | undefined) =>
  price === undefined ? "" : formatPrice(price);

/** What is typed into a card's form, the card content it makes, and what is wrong with it. */
export function useCardForm(
  initial: CardObject | undefined,
  words: Words,
  maxSeconds = MAX_SECONDS,
) {
  const [variant, setVariant] = useState(initial?.variant ?? "price");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [price, setPrice] = useState(written(initial?.price));
  const [oldPrice, setOldPrice] = useState(written(initial?.oldPrice));
  const [text, setText] = useState(initial?.text ?? "");
  const [note, setNote] = useState(initial?.note ?? "");
  // Null leaves a card being changed in the colours it has.
  const [look, setLook] = useState<LookId | null>(initial ? null : "mine");
  const [seconds, setSeconds] = useState(formatPrice(DEFAULT_SECONDS));
  const [error, setError] = useState<CardError | null>(null);

  const now = parsePrice(price);
  const before = parsePrice(oldPrice);
  const priced = variant === "price" || variant === "discount";
  const content: CardContent = {
    variant,
    title: variant === "handle" ? undefined : title.trim() || undefined,
    price: priced && !Number.isNaN(now) ? now : undefined,
    oldPrice:
      variant === "discount" && !Number.isNaN(before) ? before : undefined,
    text: priced ? undefined : text.trim(),
    note: variant === "order" ? note.trim() || undefined : undefined,
    ...words,
  };

  const problem = (): CardError | null => {
    if (variant === "handle") return text.trim() ? null : "text";
    if (variant === "order") return title.trim() ? null : "text";
    if (Number.isNaN(now)) return "price";
    if (variant === "discount" && !(before > now)) return "old";
    if (initial) return null;
    const length = parseSide(seconds);
    return length >= 1 && length <= Math.max(MAX_SECONDS, Math.ceil(maxSeconds))
      ? null
      : "seconds";
  };

  /** True when the card can be made; else the field at fault is marked. */
  const check = (): boolean => {
    const found = problem();
    setError(found);
    return found === null;
  };

  const typed = (set: (value: string) => void) => (value: string) => {
    setError(null);
    set(value);
  };

  return {
    variant,
    setVariant: (next: CardContent["variant"]) => {
      setError(null);
      setVariant(next);
    },
    title,
    setTitle: typed(setTitle),
    price,
    setPrice: typed(setPrice),
    oldPrice,
    setOldPrice: typed(setOldPrice),
    text,
    setText: typed(setText),
    note,
    setNote: typed(setNote),
    look,
    setLook,
    seconds,
    setSeconds: typed(setSeconds),
    length: parseSide(seconds),
    content,
    error,
    check,
  };
}
export type CardForm = ReturnType<typeof useCardForm>;
