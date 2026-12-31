import { TagIcon } from "@animateicons/react/lucide";

import type { ObjectDefinition } from "../base";
import { formatPrice } from "../../model/price";
import { CardAddPanel } from "./card-add-panel";
import { MIN_CARD_SIZE, cardObjectSchema, type CardObject } from "./card-model";
import { cardPainter } from "./card-painter";

export const cardObjectDefinition: ObjectDefinition<CardObject> = {
  kind: "card",
  schema: cardObjectSchema,
  transform: { rotate: true, keepRatio: true, minSize: MIN_CARD_SIZE },
  load: cardPainter.load,
  describe: (card) =>
    card.title?.trim() ||
    card.text ||
    (card.price === undefined
      ? card.unit
      : `${formatPrice(card.price)} ${card.unit}`),
  add: {
    category: "elements",
    labelKey: "features.studio.card.tool",
    Icon: TagIcon,
    Panel: CardAddPanel,
  },
};
