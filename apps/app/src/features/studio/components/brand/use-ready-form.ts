import { useState } from "react";

import {
  DEFAULT_BRAND_COLORS,
  type BrandColors,
} from "../../model/brand-colors";
import { readableOn } from "../../model/color";
import {
  extractColorsFromDataUrl,
  LogoRejected,
  readLogo,
} from "../../model/logo-image";
import type { BrandKit, OrderChannel } from "../../storage/brand-kit";

const emptyKit: BrandKit = { version: 1, colors: DEFAULT_BRAND_COLORS };

export type ReadyError = "handle" | "contact";

export const channelOf = (kit: BrandKit): OrderChannel =>
  kit.order?.channel ?? "dm";

/** What a buyer is still missing to order: the page for a direct message, else the number or name. */
export const shopProblem = (kit: BrandKit): ReadyError | null => {
  if (channelOf(kit) === "dm") return kit.handle?.trim() ? null : "handle";
  return kit.order?.contact?.trim() ? null : "contact";
};

/**
 * Shared form state for account Brand Settings and the Studio "My Brand" panel.
 * Strictly manages brand identity (logo, colors, font, shop & order info).
 */
export function useReadyForm(
  open: boolean,
  kit: BrandKit | null | undefined,
) {
  const [loaded, setLoaded] = useState<BrandKit | null | undefined>(undefined);
  const [touched, setTouched] = useState(false);
  const [draft, setDraft] = useState<BrandKit>(emptyKit);
  const [error, setError] = useState<ReadyError | null>(null);
  const [busy, setBusy] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [logoChanged, setLogoChanged] = useState(false);
  const [logoProblem, setLogoProblem] = useState<LogoRejected["reason"] | null>(
    null,
  );

  if (open && kit !== undefined && kit !== loaded && !touched) {
    setLoaded(kit);
    setDraft(kit ?? emptyKit);
    setError(null);
    setLogoProblem(null);
    setLogoChanged(false);
  }
  if (!open && loaded !== undefined) {
    setLoaded(undefined);
    setTouched(false);
    setLogoChanged(false);
  }

  const patch = (next: Partial<BrandKit>) => {
    setTouched(true);
    setError(null);
    if ("logoPosition" in next || "logoScale" in next || "logo" in next) {
      setLogoChanged(true);
    }
    setDraft((before) => ({ ...before, ...next }));
  };

  /** The shop to keep, or null when a required contact field is missing. */
  const finished = (): BrandKit | null => {
    const found = shopProblem(draft);
    setError(found);
    if (found) return null;
    const channel = channelOf(draft);
    const contact = draft.order?.contact?.trim() || undefined;
    return {
      ...draft,
      shopName: draft.shopName?.trim() || undefined,
      handle: draft.handle?.trim() || undefined,
      ctaText: draft.ctaText?.trim() || undefined,
      delivery: draft.delivery?.trim() || undefined,
      order: { channel, contact: channel === "dm" ? undefined : contact },
    };
  };

  const pickLogo = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setLogoProblem(null);
    try {
      const { logo, colors } = await readLogo(file);
      // The first logo brings its colours; a later one leaves the colours the user has.
      patch(!draft.logo && colors ? { logo, colors } : { logo });
    } catch (failure) {
      setLogoProblem(
        failure instanceof LogoRejected ? failure.reason : "broken",
      );
    } finally {
      setBusy(false);
    }
  };

  const extractLogoColors = async (): Promise<boolean> => {
    if (!draft.logo) return false;
    setExtracting(true);
    try {
      const colors = await extractColorsFromDataUrl(draft.logo.src);
      if (!colors) return false;
      patch({ colors });
      return true;
    } finally {
      setExtracting(false);
    }
  };

  const applyColors = (colors: BrandColors) => {
    patch({
      colors: { ...colors, onPrimary: readableOn(colors.primary) },
    });
  };

  return {
    draft,
    error,
    busy,
    extracting,
    logoChanged,
    logoProblem,
    patch,
    pickLogo,
    extractLogoColors,
    applyColors,
    finished,
    setColor: (name: "primary" | "accent", value: string) => {
      const colors = { ...draft.colors, [name]: value };
      patch({ colors: { ...colors, onPrimary: readableOn(colors.primary) } });
    },
    resetColors: () => patch({ colors: DEFAULT_BRAND_COLORS }),
    forget: () => {
      setDraft(emptyKit);
      setTouched(false);
      setLogoChanged(false);
    },
  };
}
export type ReadyForm = ReturnType<typeof useReadyForm>;
