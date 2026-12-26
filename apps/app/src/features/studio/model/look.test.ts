import { describe, expect, it } from "vite-plus/test";

import { cardObjectSchema, createCardObject } from "../objects/card/card-model";
import { createTextObject, textObjectSchema } from "../objects/text/text-model";
import { LOOK_IDS, NO_FILL, cardLook, fxSchema, textLook } from "./look";

const canvas = { width: 1080, height: 1920 };
const timing = { start: 0, duration: 4 };
const brand = { primary: "#112233", onPrimary: "#ffffff", accent: "#ffcc00" };

describe("looks", () => {
  it.each(LOOK_IDS)("%s is kept by a card and a text", (id) => {
    const card = createCardObject(
      { variant: "price", price: 5, unit: "تومان", offLabel: "تخفیف" },
      cardLook(id, brand),
      canvas,
      timing,
    );
    expect(cardObjectSchema.parse(card)).toMatchObject({ look: id });
    const text = {
      ...createTextObject("سلام", canvas, timing),
      ...textLook(id),
    };
    expect(textObjectSchema.parse(text)).toEqual(text);
    expect(fxSchema.safeParse(cardLook(id).fx ?? {}).success).toBe(true);
  });

  it("takes the shop's colours for its own look", () => {
    expect(cardLook("mine", brand)).toMatchObject({
      fill: "#112233",
      accent: "#ffcc00",
    });
  });

  it("gives letters alone no plate, and a shade to be read by", () => {
    expect(cardLook("neon").fill).toBe(NO_FILL);
    expect(textLook("plain")).toMatchObject({
      highlight: undefined,
      shadow: true,
    });
  });
});
