import { z } from "zod";

import { localStore } from "./local-store";

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const LOGO_POSITIONS = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;
export type LogoPosition = (typeof LOGO_POSITIONS)[number];

/** The shop's look, kept on the account with a copy on this device. What is put on a design is copied into it. */
const brandSchema = z.object({
  version: z.literal(1),
  shopName: z.string().max(60).optional(),
  handle: z.string().max(60).optional(),
  logo: z
    .object({
      src: z
        .string()
        .max(200_000)
        .regex(/^data:image\/(png|webp);base64,/),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  logoPosition: z.enum(LOGO_POSITIONS).optional(),
  logoScale: z.number().min(0.6).max(1.6).optional(),
  logoOpacity: z.number().min(0.3).max(1).optional(),
  colors: z.object({ primary: color, onPrimary: color, accent: color }),
  fontFamily: z.string().max(100).optional(),
  /** How a buyer orders; none means by direct message. */
  order: z
    .object({
      channel: z.enum(["dm", "whatsapp", "bale", "rubika", "phone"]),
      contact: z.string().max(40).optional(),
    })
    .optional(),
  ctaText: z.string().max(60).optional(),
  delivery: z.string().max(60).optional(),
  defaults: z
    .object({
      includeLogo: z.boolean().optional(),
      includeOrder: z.boolean().optional(),
      applyCaptions: z.boolean().optional(),
    })
    .optional(),
});
export type BrandKit = z.infer<typeof brandSchema>;
export type OrderChannel = NonNullable<BrandKit["order"]>["channel"];

/** A kit the device would not keep (no room, private mode) lasts for the visit. */
let visit: BrandKit | null = null;

export const forgetBrand = (): void => {
  visit = null;
};

/** The kit in `value`, or null when it is not one. */
export const parseBrand = (value: unknown): BrandKit | null => {
  const parsed = brandSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

/** Never throws: a kit that cannot be read, or is not one, is no kit. */
export async function loadBrand(): Promise<BrandKit | null> {
  if (visit) return visit;
  try {
    return parseBrand(await localStore.getGlobal("brand"));
  } catch {
    return null;
  }
}

/** False when the device would not keep it; it is then kept until the page is closed. */
export async function saveBrand(kit: BrandKit): Promise<boolean> {
  try {
    await localStore.putGlobal("brand", kit);
    visit = null;
    return true;
  } catch {
    visit = kit;
    return false;
  }
}

export async function removeBrand(): Promise<void> {
  forgetBrand();
  await localStore.removeGlobal("brand").catch(() => undefined);
}
