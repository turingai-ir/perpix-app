import { z } from "zod";

import { localStore } from "./local-store";

const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** The shop's look, kept on this device only and wiped on sign-out. What is put on a design is copied into it. */
const brandSchema = z.object({
  version: z.literal(1),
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
  colors: z.object({ primary: color, onPrimary: color, accent: color }),
  fontFamily: z.string().max(100).optional(),
});
export type BrandKit = z.infer<typeof brandSchema>;

/** A kit the device would not keep (no room, private mode) lasts for the visit. */
let visit: BrandKit | null = null;

export const forgetBrand = (): void => {
  visit = null;
};

/** Never throws: a kit that cannot be read, or is not one, is no kit. */
export async function loadBrand(): Promise<BrandKit | null> {
  if (visit) return visit;
  try {
    const parsed = brandSchema.safeParse(await localStore.getGlobal("brand"));
    return parsed.success ? parsed.data : null;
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
