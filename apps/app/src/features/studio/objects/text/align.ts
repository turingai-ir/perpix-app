import type { TextObject } from "./text-model";

/** A side of the screen, whatever the language. */
export type Side = "left" | "center" | "right";

/**
 * The side a text's lines stand on. Older texts have only `align`, which counts from where the text starts
 * reading: its right for Persian.
 */
export const sideOf = (
  { align, alignSide }: Pick<TextObject, "align" | "alignSide">,
  rtl: boolean,
): Side => {
  if (alignSide) return alignSide;
  if (align === "center") return "center";
  return (align === "end") !== rtl ? "right" : "left";
};

/**
 * What to save for a side. `align` is written too, so a build that does not know `alignSide` shows the text in
 * the same place instead of dropping it.
 */
export const alignPatch = (
  side: Side,
  rtl: boolean,
): Pick<TextObject, "align" | "alignSide"> => {
  if (side === "center") return { align: "center", alignSide: side };
  return {
    align: (side === "right") === rtl ? "start" : "end",
    alignSide: side,
  };
};
