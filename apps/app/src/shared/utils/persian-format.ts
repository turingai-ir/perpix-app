const numbers = new Intl.NumberFormat("fa-IR");
const clock = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
});

/** A number written the way the app writes them, with Persian digits. */
export const formatCount = (value: number): string => numbers.format(value);

/** The time of day of a moment, in the device's own time zone. */
export const formatClock = (moment: string): string =>
  clock.format(new Date(moment));

/** The same text with its Latin digits written as Persian ones. */
export const toPersianDigits = (text: string): string =>
  text.replace(/\d/g, (digit) => String.fromCharCode(0x06f0 + Number(digit)));

/** How long something is, to the second, as players show it: `72.9` as `۱:۱۲`. */
export const formatLength = (seconds: number): string => {
  const whole = Math.floor(Math.max(0, seconds));
  const rest = String(whole % 60).padStart(2, "0");
  return toPersianDigits(`${Math.floor(whole / 60)}:${rest}`);
};
