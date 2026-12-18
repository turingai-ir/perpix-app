import type { CaptionTemplate } from "@perpix/caption-renderer";

const HEX = /^#[0-9a-f]{6}$/i;
const SHORT_HEX = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;

/** A colour a native colour input accepts (`#rrggbb`); anything else, such as `rgba(...)`, falls back to `fallback`. */
export function toHexColor(value: string, fallback = "#ffffff"): string {
  if (HEX.test(value)) return value.toLowerCase();
  const short = SHORT_HEX.exec(value);
  if (short)
    return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  return fallback;
}

/** Plain text colour: a gradient would hide it, so picking a colour turns the gradient off. */
export const withTextColor = (
  template: CaptionTemplate,
  color: string,
): CaptionTemplate => ({
  ...template,
  base: {
    ...template.base,
    fill: {
      ...template.base.fill,
      color,
      gradient: { ...template.base.fill.gradient, enabled: false },
    },
  },
});

export const withStrokeColor = (
  template: CaptionTemplate,
  color: string,
): CaptionTemplate => ({
  ...template,
  base: { ...template.base, stroke: { ...template.base.stroke, color } },
});

export const withStrokeWidth = (
  template: CaptionTemplate,
  width: number,
): CaptionTemplate => ({
  ...template,
  base: {
    ...template.base,
    stroke: { ...template.base.stroke, width: Math.max(0, width) },
  },
});

export const withShadow = (
  template: CaptionTemplate,
  enabled: boolean,
): CaptionTemplate => ({
  ...template,
  base: { ...template.base, shadow: { ...template.base.shadow, enabled } },
});

export const withActiveColor = (
  template: CaptionTemplate,
  color: string,
): CaptionTemplate => ({
  ...template,
  states: {
    ...template.states,
    active: { ...template.states.active, color },
  },
});

export const withPreviousColor = (
  template: CaptionTemplate,
  color: string,
): CaptionTemplate => ({
  ...template,
  states: {
    ...template.states,
    previous: { ...template.states.previous, color },
  },
});

export const withKeyScale = (
  template: CaptionTemplate,
  scale: number,
): CaptionTemplate => ({
  ...template,
  roles: {
    ...template.roles,
    key: {
      ...template.roles.key,
      scale: Math.min(1.6, Math.max(1, Math.round(scale * 100) / 100)),
    },
  },
});
