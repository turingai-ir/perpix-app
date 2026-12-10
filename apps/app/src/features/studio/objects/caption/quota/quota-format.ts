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
