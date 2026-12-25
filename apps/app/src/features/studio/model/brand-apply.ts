import { REELS_SAFE, type CaptionTemplate } from "@perpix/caption-renderer";

import { BASE_DEFAULTS, type CanvasSize } from "../objects/base";
import { cardSize, type CardObject } from "../objects/card/card-model";
import type { ImageObject } from "../objects/image/image-model";
import type { BrandKit } from "../storage/brand-kit";
import type { DesignDocument } from "./document";

/** A stretch down the canvas that captions take, in canvas pixels. */
export interface Band {
  top: number;
  bottom: number;
}

export interface BrandChoices {
  logo: boolean;
  handle: boolean;
  captions: boolean;
}

export interface BrandPlan {
  kit: BrandKit;
  choices: BrandChoices;
  canvas: CanvasSize;
  /** What the logo is called on the timeline. */
  logoName: string;
  /** Where the captions stand, so the page's name is not put over them. */
  captionBands: readonly Band[];
}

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

/** The margins kept clear: the apps' own buttons on a portrait frame, a small edge on the others. */
const marginsOf = ({ width, height }: CanvasSize) => {
  const portrait = height > width;
  return {
    left: width * (portrait ? REELS_SAFE.side : 0.04),
    right: width * (portrait ? REELS_SAFE.right : 0.04),
    top: height * (portrait ? REELS_SAFE.top : 0.04),
    bottom: height * (portrait ? REELS_SAFE.bottom : 0.04),
  };
};

const logoBox = (
  logo: NonNullable<BrandKit["logo"]>,
  canvas: CanvasSize,
  width = Math.min(canvas.width, canvas.height) * 0.18,
) => {
  // A tall logo is held to a share of the height; the ratio is always its own.
  const fitted = Math.min(
    width,
    (canvas.height * 0.12 * logo.width) / logo.height,
  );
  return { width: fitted, height: (fitted * logo.height) / logo.width };
};

const logoObject = (
  plan: BrandPlan,
  duration: number,
  before: ImageObject | undefined,
): ImageObject => {
  const { kit, canvas } = plan;
  const logo = kit.logo!;
  const box = logoBox(logo, canvas, before?.width);
  const margins = marginsOf(canvas);
  return {
    id: before?.id ?? crypto.randomUUID(),
    kind: "image",
    role: "logo",
    name: plan.logoName,
    src: logo.src,
    ...box,
    // Where the user moved it, it stays.
    x: before?.x ?? margins.left + box.width / 2,
    y: before?.y ?? margins.top + box.height / 2,
    rotation: before?.rotation ?? 0,
    ...BASE_DEFAULTS,
    start: 0,
    duration,
  };
};

const overlaps = (bands: readonly Band[], y: number, height: number) =>
  bands.some(
    (band) => band.top < y + height / 2 && band.bottom > y - height / 2,
  );

const handlePlace = (
  plan: BrandPlan,
  size: { width: number; height: number },
  logo: ImageObject | undefined,
) => {
  const { canvas, captionBands } = plan;
  const margins = marginsOf(canvas);
  const low = canvas.height - margins.bottom - size.height / 2;
  if (!overlaps(captionBands, low, size.height)) {
    return { x: canvas.width / 2, y: low };
  }
  // Captions are there: up beside the logo, at the other corner.
  return {
    x: canvas.width - margins.right - size.width / 2,
    y: logo?.y ?? margins.top + size.height / 2,
  };
};

const handleObject = (
  plan: BrandPlan,
  duration: number,
  before: CardObject | undefined,
  logo: ImageObject | undefined,
): CardObject => {
  const { kit, canvas } = plan;
  const content = {
    variant: "handle" as const,
    text: kit.handle!,
    unit: "",
    offLabel: "",
  };
  const unit = (Math.min(canvas.width, canvas.height) / 1080) * 0.85;
  const size = cardSize(content, unit);
  const place = before ?? handlePlace(plan, size, logo);
  return {
    id: before?.id ?? crypto.randomUUID(),
    kind: "card",
    role: "handle",
    ...content,
    fill: kit.colors.primary,
    ink: kit.colors.onPrimary,
    accent: kit.colors.accent,
    fontFamily: kit.fontFamily,
    ...size,
    x: place.x,
    y: place.y,
    rotation: before?.rotation ?? 0,
    ...BASE_DEFAULTS,
    start: 0,
    duration,
  };
};

/** Whether the design already has what an earlier "apply" put on it. */
export const hasBrandObjects = (document: Pick<DesignDocument, "objects">) =>
  document.objects.some(
    (object) =>
      (object.kind === "image" || object.kind === "card") &&
      Boolean(object.role),
  );

/**
 * Puts the brand on a design as one edit: what an earlier apply put there is replaced in its place, never
 * doubled, so applying twice gives the same design.
 */
export const applyBrand =
  (plan: BrandPlan) =>
  (draft: DesignDocument): void => {
    const { kit, choices } = plan;
    const put = <T extends ImageObject | CardObject>(
      role: "logo" | "handle",
      make: (before: T | undefined) => T,
    ) => {
      const at = draft.objects.findIndex(
        (object) =>
          (object.kind === "image" || object.kind === "card") &&
          object.role === role,
      );
      const object = make(at < 0 ? undefined : (draft.objects[at] as T));
      draft.objects = draft.objects.filter(
        (other) =>
          !(
            (other.kind === "image" || other.kind === "card") &&
            other.role === role
          ),
      );
      draft.objects.splice(at < 0 ? draft.objects.length : at, 0, object);
      return object;
    };
    let logo: ImageObject | undefined;
    if (choices.logo && kit.logo) {
      logo = put<ImageObject>("logo", (before) =>
        logoObject(plan, draft.duration, before),
      );
    }
    if (choices.handle && kit.handle) {
      put<CardObject>("handle", (before) =>
        handleObject(plan, draft.duration, before, logo),
      );
    }
    if (!choices.captions) return;
    for (const object of draft.objects) {
      if (object.kind === "caption") {
        object.template = withBrand(object.template, kit);
      }
    }
  };
