import { useState } from "react";

import type { DesignDocument } from "../../model/document";
import { priceCardOf, type Product } from "../../model/brand-apply";
import { DEFAULT_BRAND_COLORS } from "../../model/brand-colors";
import { readableOn } from "../../model/color";
import { LogoRejected, readLogo } from "../../model/logo-image";
import { formatPrice, parsePrice } from "../../model/price";
import type { BrandKit, OrderChannel } from "../../storage/brand-kit";

const emptyKit: BrandKit = { version: 1, colors: DEFAULT_BRAND_COLORS };

export type ReadyError = "price" | "old" | "handle" | "contact";

export const channelOf = (kit: BrandKit): OrderChannel =>
  kit.order?.channel ?? "dm";

/** What a buyer is still missing to order: the page for a direct message, else the number or name. */
const shopProblem = (kit: BrandKit): ReadyError | null => {
  if (channelOf(kit) === "dm") return kit.handle?.trim() ? null : "handle";
  return kit.order?.contact?.trim() ? null : "contact";
};

const written = (price: number | undefined) =>
  price === undefined ? "" : formatPrice(price);

const productOf = (objects: DesignDocument["objects"]) => {
  const card = priceCardOf(objects);
  return {
    title: card?.title ?? "",
    price: written(card?.price),
    oldPrice: written(card?.oldPrice),
  };
};

/**
 * The sheet's fields: this video's product, read from the design, and the shop, read from the account. Each
 * opening starts from what is saved, and what the user typed is never written over.
 */
export function useReadyForm(
  open: boolean,
  kit: BrandKit | null | undefined,
  objects: DesignDocument["objects"],
) {
  const [loaded, setLoaded] = useState<BrandKit | null | undefined>(undefined);
  const [touched, setTouched] = useState(false);
  const [draft, setDraft] = useState<BrandKit>(emptyKit);
  const [product, setProduct] = useState(() => productOf(objects));
  const [error, setError] = useState<ReadyError | null>(null);
  const [editingShop, setEditingShop] = useState(false);
  const [busy, setBusy] = useState(false);
  const [logoProblem, setLogoProblem] = useState<LogoRejected["reason"] | null>(
    null,
  );

  if (open && kit !== undefined && kit !== loaded && !touched) {
    setLoaded(kit);
    setDraft(kit ?? emptyKit);
    setProduct(productOf(objects));
    setEditingShop(!kit || shopProblem(kit) !== null);
    setError(null);
    setLogoProblem(null);
  }
  if (!open && loaded !== undefined) {
    setLoaded(undefined);
    setTouched(false);
  }

  const patch = (next: Partial<BrandKit>) => {
    setTouched(true);
    setError(null);
    setDraft((before) => ({ ...before, ...next }));
  };

  const price = parsePrice(product.price);
  const oldPrice = parsePrice(product.oldPrice);
  const said: Product = {
    title: product.title.trim() || undefined,
    price: Number.isNaN(price) ? undefined : price,
    oldPrice: oldPrice > price ? oldPrice : undefined,
  };

  const problem = (): ReadyError | null => {
    if (product.price.trim() && Number.isNaN(price)) return "price";
    if (product.oldPrice.trim() && !(oldPrice > price)) return "old";
    return shopProblem(draft);
  };

  /** The shop to keep, or null when a field is at fault; it is then marked. */
  const finished = (): BrandKit | null => {
    const found = problem();
    setError(found);
    if (found === "handle" || found === "contact") setEditingShop(true);
    if (found) return null;
    const channel = channelOf(draft);
    const contact = draft.order?.contact?.trim() || undefined;
    return {
      ...draft,
      handle: draft.handle?.trim() || undefined,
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

  return {
    draft,
    product,
    /** What the fields say about the product so far. */
    said,
    error,
    editingShop,
    busy,
    logoProblem,
    patch,
    pickLogo,
    finished,
    editShop: () => setEditingShop(true),
    setProduct: (next: Partial<typeof product>) => {
      setTouched(true);
      setError(null);
      setProduct((before) => ({ ...before, ...next }));
    },
    setColor: (name: "primary" | "accent", value: string) => {
      const colors = { ...draft.colors, [name]: value };
      patch({ colors: { ...colors, onPrimary: readableOn(colors.primary) } });
    },
    forget: () => {
      setDraft(emptyKit);
      setEditingShop(true);
      setTouched(false);
    },
  };
}
export type ReadyForm = ReturnType<typeof useReadyForm>;
