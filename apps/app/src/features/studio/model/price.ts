const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** A price above this cannot be shown exactly and is surely a typing mistake. */
const MAX_PRICE = 1e13;

/**
 * What the user typed as a price, in Persian, Arabic or Latin digits, with or without grouping marks. NaN when it
 * is not a positive whole number.
 */
export const parsePrice = (value: string): number => {
  const latin = value
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)))
    // Spaces, the direction marks a phone keyboard adds, and the grouping commas of both scripts.
    .replace(/[\s\u200c-\u200f,،٬]/g, "");
  // A dot groups thousands for some ("120.000"); anywhere else it would be a fraction.
  const plain = /^\d{1,3}(\.\d{3})+$/.test(latin)
    ? latin.replaceAll(".", "")
    : latin;
  if (!/^\d+$/.test(plain)) return Number.NaN;
  const price = Number(plain);
  return price > 0 && price <= MAX_PRICE ? price : Number.NaN;
};

/** "۱۲۰٬۰۰۰" */
export const formatPrice = (price: number): string =>
  price.toLocaleString("fa-IR");

/** How many percent cheaper `price` is than `oldPrice`, rounded down; null when that is under one. */
export const percentOff = (oldPrice: number, price: number): number | null => {
  if (!(oldPrice > price)) return null;
  const percent = Math.floor(((oldPrice - price) * 100) / oldPrice);
  return percent >= 1 ? percent : null;
};
