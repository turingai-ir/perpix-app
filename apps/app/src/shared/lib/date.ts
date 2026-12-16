type DateInput = string | number | Date;

const JALALI_LOCALE = "fa-IR-u-ca-persian";

const jalaliDateFmt = new Intl.DateTimeFormat(JALALI_LOCALE, {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFmt = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function toDate(value: DateInput): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatJalaliDate(value: DateInput): string {
  const date = toDate(value);
  return date ? jalaliDateFmt.format(date) : "";
}

export function formatTime(value: DateInput): string {
  const date = toDate(value);
  return date ? timeFmt.format(date) : "";
}

export function formatJalaliDateTime(
  value: DateInput,
  separator = " ",
): string {
  const date = toDate(value);
  if (!date) return "";
  return `${jalaliDateFmt.format(date)}${separator}${timeFmt.format(date)}`;
}
