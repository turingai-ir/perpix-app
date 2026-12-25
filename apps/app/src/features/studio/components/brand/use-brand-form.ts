import { useState } from "react";

import { DEFAULT_BRAND_COLORS } from "../../model/brand-colors";
import { readableOn } from "../../model/color";
import { LogoRejected, readLogo } from "../../model/logo-image";
import type { BrandKit } from "../../storage/brand-kit";

const emptyKit: BrandKit = { version: 1, colors: DEFAULT_BRAND_COLORS };

/** The kit as it is being filled in. Nothing is kept until it is saved. */
export function useBrandForm() {
  const [draft, setDraft] = useState<BrandKit>(emptyKit);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<LogoRejected["reason"] | null>(null);
  const [missing, setMissing] = useState(false);

  const patch = (next: Partial<BrandKit>) => {
    setMissing(false);
    setDraft((before) => ({ ...before, ...next }));
  };

  const pickLogo = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setProblem(null);
    try {
      const { logo, colors } = await readLogo(file);
      // The first logo brings its colours; a later one leaves the colours the user has.
      patch(!draft.logo && colors ? { logo, colors } : { logo });
    } catch (error) {
      setProblem(error instanceof LogoRejected ? error.reason : "broken");
    } finally {
      setBusy(false);
    }
  };

  const setColor = (name: "primary" | "accent", value: string) => {
    const colors = { ...draft.colors, [name]: value };
    patch({ colors: { ...colors, onPrimary: readableOn(colors.primary) } });
  };

  /** The kit to keep, or null when there is neither a logo nor a page name. */
  const finished = (): BrandKit | null => {
    const handle = draft.handle?.trim() || undefined;
    if (!handle && !draft.logo) {
      setMissing(true);
      return null;
    }
    return { ...draft, handle };
  };

  return {
    draft,
    busy,
    problem,
    missing,
    patch,
    pickLogo,
    setColor,
    finished,
    reset: (kit: BrandKit | null) => {
      setDraft(kit ?? emptyKit);
      setProblem(null);
      setMissing(false);
    },
  };
}
export type BrandForm = ReturnType<typeof useBrandForm>;
