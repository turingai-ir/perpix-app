import { REELS_SAFE, type CaptionTemplate } from "@perpix/caption-renderer";

import { BASE_DEFAULTS, type CanvasSize } from "../objects/base";
import {
  cardSize,
  createCardObject,
  withContent,
  type CardContent,
  type CardObject,
} from "../objects/card/card-model";
import type { ImageObject } from "../objects/image/image-model";
import type { BrandKit, LogoPosition } from "../storage/brand-kit";
import { DEFAULT_BRAND_COLORS } from "./brand-colors";
import type { DesignDocument } from "./document";
import { cardLook } from "./look";

/** A stretch down the canvas that captions take, in canvas pixels. */
export interface Band {
  top: number;
  bottom: number;
}

/** What is said about the product of one video. */
export interface Product {
  title?: string;
  price?: number;
  oldPrice?: number;
}

export interface ReadyWords {
  unit: string;
  offLabel: string;
  /** What a buyer does to order, for the shop's channel. */
  order: string;
}

export interface ReadyPlan {
  kit: BrandKit;
  /** Optional product card update. When omitted, existing price/discount cards are left untouched. */
  product?: Product;
  words: ReadyWords;
  canvas: CanvasSize;
  /** What the logo is called on the timeline. */
  logoName: string;
  /** Where the captions stand, so the order strip is not put over them. */
  captionBands: readonly Band[];
  /** Whether the captions take the shop's colour and font. */
  captions: boolean;
  /** Whether to place the logo when one is set (defaults to true). */
  includeLogo?: boolean;
  /** Whether to place the order strip (defaults to true). */
  includeOrder?: boolean;
  /** When true, recomputes logo coordinates and size from kit settings instead of keeping prior position. */
  repositionLogo?: boolean;
}

/** Whether the shop picked a colour or a font of its own. */
export const hasOwnLook = (kit: BrandKit) =>
  kit.fontFamily !== undefined ||
  kit.colors.primary !== DEFAULT_BRAND_COLORS.primary ||
  kit.colors.accent !== DEFAULT_BRAND_COLORS.accent;

/** The caption with the brand's accent on the word said and the key words, and its font; all else stays. */
export const withBrand = (
  template: CaptionTemplate,
  kit: Pick<BrandKit, "colors" | "fontFamily">,
): CaptionTemplate => {
  const color = kit.colors.accent;
  const family = kit.fontFamily ?? template.base.font.family;
  return {
    ...template,
    base: { ...template.base, font: { ...template.base.font, family } },
    states: {
      ...template.states,
      active: { ...template.states.active, color },
    },
    roles: { ...template.roles, key: { ...template.roles.key, color } },
  };
};

type Role = "logo" | "order" | "price";
type Placed = ImageObject | CardObject;

const isPlaced = (
  object: DesignDocument["objects"][number],
): object is Placed => object.kind === "image" || object.kind === "card";

/** The card that says this video's price: the one put before, else one added by hand. */
export const priceCardOf = (
  objects: DesignDocument["objects"],
): CardObject | undefined => {
  const cards = objects.filter(
    (object): object is CardObject =>
      object.kind === "card" &&
      (object.variant === "price" || object.variant === "discount"),
  );
  return cards.find((card) => card.role === "price") ?? cards[0];
};

/** Whether the design already has what an earlier "apply" put on it. */
export const hasReadyObjects = (document: Pick<DesignDocument, "objects">) =>
  document.objects.some((object) => isPlaced(object) && Boolean(object.role));

/** The margins kept clear: the apps' own buttons on a portrait frame, a small edge on the others. */
const marginsOf = ({ width, height }: CanvasSize) => {
  const portrait = height > width;
  return {
    left: width * (portrait ? REELS_SAFE.side : 0.04),
    right: width * (portrait ? REELS_SAFE.side : 0.04),
    top: height * (portrait ? REELS_SAFE.top : 0.04),
    bottom: height * (portrait ? REELS_SAFE.bottom : 0.04),
  };
};

const logoCenter = (
  position: LogoPosition,
  canvas: CanvasSize,
  width: number,
  height: number,
) => {
  const margins = marginsOf(canvas);
  const isRight = position === "top-right" || position === "bottom-right";
  const isBottom = position === "bottom-left" || position === "bottom-right";
  return {
    x: isRight
      ? canvas.width - margins.right - width / 2
      : margins.left + width / 2,
    y: isBottom
      ? canvas.height - margins.bottom - height / 2
      : margins.top + height / 2,
  };
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const logoObject = (
  plan: ReadyPlan,
  duration: number,
  before: ImageObject | undefined,
): ImageObject => {
  const { canvas } = plan;
  const logo = plan.kit.logo!;
  const scale = clamp(plan.kit.logoScale ?? 1, 0.6, 1.6);
  const baseWidth = Math.min(canvas.width, canvas.height) * 0.18 * scale;
  const keepSize = Boolean(before && !plan.repositionLogo);
  // A tall logo is held to a share of the height; the ratio is always its own.
  const width = Math.min(
    keepSize ? before!.width : baseWidth,
    (canvas.height * 0.12 * scale * logo.width) / logo.height,
  );
  const height = (width * logo.height) / logo.width;
  const position = plan.kit.logoPosition ?? "top-left";
  const target = logoCenter(position, canvas, width, height);
  return {
    id: before?.id ?? crypto.randomUUID(),
    kind: "image",
    role: "logo",
    name: plan.logoName,
    src: logo.src,
    width,
    height,
    // Where the user moved it, it stays unless placement/scale was explicitly changed.
    x: keepSize ? before!.x : target.x,
    y: keepSize ? before!.y : target.y,
    rotation: before?.rotation ?? 0,
    ...BASE_DEFAULTS,
    opacity: clamp(plan.kit.logoOpacity ?? 1, 0.3, 1),
    start: 0,
    duration,
  };
};

const overlaps = (bands: readonly Band[], y: number, height: number) =>
  bands.some(
    (band) => band.top < y + height / 2 && band.bottom > y - height / 2,
  );

const GAP = 0.02;

/** The shop's look, unless the user picked another for this card. */
const lookFor = (before: CardObject | undefined, kit: BrandKit) => {
  if (!before?.look || before.look === "mine") {
    return cardLook("mine", kit.colors);
  }
  const { look, fill, ink, accent, fx } = before;
  return { look, fill, ink, accent, fx };
};

const orderObject = (
  plan: ReadyPlan,
  duration: number,
  before: CardObject | undefined,
  logo: ImageObject | undefined,
): CardObject => {
  const { kit, canvas, words, captionBands } = plan;
  const contact = kit.order?.channel === "dm" ? "" : kit.order?.contact;
  const content: CardContent = {
    variant: "order",
    title: kit.ctaText?.trim() || words.order,
    text: [kit.shopName?.trim(), contact, kit.handle].filter(Boolean).join(" · "),
    note: kit.delivery,
    unit: words.unit,
    offLabel: words.offLabel,
  };
  const size = cardSize(
    content,
    (Math.min(canvas.width, canvas.height) / 1080) * 0.9,
  );
  const margins = marginsOf(canvas);
  const low = canvas.height - margins.bottom - size.height / 2;
  // Captions are low: up to the top, under a top logo.
  const logoIsTop = logo && logo.y < canvas.height / 2;
  const under = logoIsTop ? logo.y + logo.height / 2 + canvas.height * GAP : 0;
  const y = overlaps(captionBands, low, size.height)
    ? Math.max(margins.top, under) + size.height / 2
    : low;
  return {
    id: before?.id ?? crypto.randomUUID(),
    kind: "card",
    role: "order",
    ...content,
    ...lookFor(before, kit),
    fontFamily: kit.fontFamily,
    ...size,
    x: before?.x ?? canvas.width / 2,
    y: before?.y ?? y,
    rotation: before?.rotation ?? 0,
    ...BASE_DEFAULTS,
    start: 0,
    duration,
  };
};

const priceObject = (
  plan: ReadyPlan,
  duration: number,
  before: CardObject | undefined,
  strip: CardObject | undefined,
): CardObject => {
  const { kit, canvas, words } = plan;
  const product = plan.product!;
  const content: CardContent = {
    variant: product.oldPrice === undefined ? "price" : "discount",
    title: product.title,
    price: product.price,
    oldPrice: product.oldPrice,
    unit: words.unit,
    offLabel: words.offLabel,
  };
  const look = {
    ...lookFor(before, kit),
    fontFamily: kit.fontFamily,
  };
  const whole = { role: "price" as const, start: 0, duration };
  if (before) return { ...withContent(before, content), ...look, ...whole };
  const card = createCardObject(content, look, canvas, whole);
  if (!strip) return { ...card, ...whole };
  const gap = canvas.height * GAP;
  const stripBottom = strip.y + strip.height / 2;
  const covered =
    strip.y < canvas.height / 2 && card.y - card.height / 2 < stripBottom;
  return {
    ...card,
    ...whole,
    y: covered ? stripBottom + gap + card.height / 2 : card.y,
  };
};

/**
 * Makes a design ready to sell as one edit: the logo, how to order and the price. What an earlier apply put there
 * is replaced in its place, never doubled, so applying twice gives the same design.
 */
export const applyReady =
  (plan: ReadyPlan) =>
  (draft: DesignDocument): void => {
    /** Puts `object` where `before` is, or on top; with none, `before` is only taken off. */
    const put = (before: Placed | undefined, object: Placed | undefined) => {
      const at = before
        ? draft.objects.findIndex((other) => other.id === before.id)
        : -1;
      if (at >= 0) draft.objects.splice(at, 1);
      if (!object) return;
      draft.objects.splice(at < 0 ? draft.objects.length : at, 0, object);
    };
    const find = <T extends Placed>(role: Role | "handle") =>
      draft.objects.find(
        (object) => isPlaced(object) && object.role === role,
      ) as T | undefined;
    const { duration } = draft;

    const oldLogo = find<ImageObject>("logo");
    const wantLogo = plan.includeLogo !== false && Boolean(plan.kit.logo);
    const logo = wantLogo ? logoObject(plan, duration, oldLogo) : undefined;
    put(oldLogo, logo);

    // An earlier version put the page's name alone; the strip says it now.
    put(find("handle"), undefined);
    const oldStrip = find<CardObject>("order");
    const wantOrder = plan.includeOrder !== false;
    const strip = wantOrder
      ? orderObject(plan, duration, oldStrip, logo)
      : undefined;
    put(oldStrip, strip);

    if (plan.product !== undefined) {
      if (plan.product.price === undefined) {
        put(find("price"), undefined);
      } else {
        const oldPrice = priceCardOf(draft.objects);
        put(oldPrice, priceObject(plan, duration, oldPrice, strip));
      }
    }

    if (!plan.captions) return;
    for (const object of draft.objects) {
      if (object.kind === "caption") {
        object.template = withBrand(object.template, plan.kit);
      }
    }
  };
