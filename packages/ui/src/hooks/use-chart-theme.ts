import { useEffect, useState, type RefObject } from "react";
import { useDirection } from "@base-ui/react/direction-provider";

export interface ChartThemeTokens {
  palette: [string, string, string, string, string];
  foreground: string;
  mutedForeground: string;
  border: string;
  card: string;
  popover: string;
  popoverForeground: string;
  fontFamily: string;
  isRtl: boolean;
  reducedMotion: boolean;
}

const DEFAULT_THEME: ChartThemeTokens = {
  palette: [
    "oklch(0.5435 0.2248 307.3128)",
    "oklch(0.6757 0.1475 237.589)",
    "oklch(0.6358 0.2659 330.2744)",
    "oklch(0.62 0.17 145)",
    "oklch(0.75 0.16 75)",
  ],
  foreground: "oklch(0.2 0.01 285)",
  mutedForeground: "oklch(0.48 0.01 285)",
  border: "oklch(0.86 0.01 285)",
  card: "oklch(1 0 0)",
  popover: "oklch(1 0 0)",
  popoverForeground: "oklch(0.2 0.01 285)",
  fontFamily: '"Dastkhat", system-ui, sans-serif',
  isRtl: true,
  reducedMotion: false,
};

function resolveCssColor(
  host: HTMLElement,
  tokenName: string,
  fallback: string,
): string {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return fallback;
  }
  const probe = document.createElement("span");
  probe.style.color = `var(${tokenName})`;
  probe.style.display = "none";
  host.appendChild(probe);
  const resolved = window.getComputedStyle(probe).color;
  probe.remove();
  return resolved || fallback;
}

/**
 * Applies an alpha channel to a resolved CSS color string (`rgb(...)` or `oklch(...)`).
 */
export function withChartAlpha(color: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  const rgbMatch = color.match(/^rgba?\(([^)]+)\)$/);
  if (rgbMatch) {
    const parts = rgbMatch[1].split(/[\s,/]+/).filter(Boolean);
    if (parts.length >= 3) {
      return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${clamped})`;
    }
  }
  const oklchMatch = color.match(/^oklch\(([^/)]+)(?:\s*\/\s*[^)]+)?\)$/);
  if (oklchMatch) {
    return `oklch(${oklchMatch[1].trim()} / ${clamped})`;
  }
  return color;
}

/**
 * Synchronously resolves RTL direction and reactively tracks CSS design tokens
 * and reduced-motion preferences for Canvas-based Chart.js rendering.
 */
export function useChartTheme(
  containerRef: RefObject<HTMLElement | null>,
): ChartThemeTokens {
  const direction = useDirection();
  const isRtl =
    direction === "rtl" ||
    (direction == null &&
      typeof document !== "undefined" &&
      document.documentElement.dir === "rtl");

  const [tokens, setTokens] = useState<Omit<ChartThemeTokens, "isRtl">>(() => ({
    palette: DEFAULT_THEME.palette,
    foreground: DEFAULT_THEME.foreground,
    mutedForeground: DEFAULT_THEME.mutedForeground,
    border: DEFAULT_THEME.border,
    card: DEFAULT_THEME.card,
    popover: DEFAULT_THEME.popover,
    popoverForeground: DEFAULT_THEME.popoverForeground,
    fontFamily: DEFAULT_THEME.fontFamily,
    reducedMotion:
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  }));

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return;
    }

    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");

    const readTokens = () => {
      const host = containerRef.current ?? document.documentElement;
      const computed = window.getComputedStyle(host);
      const fontFamily =
        computed.fontFamily?.trim() || DEFAULT_THEME.fontFamily;

      setTokens({
        palette: [
          resolveCssColor(host, "--chart-1", DEFAULT_THEME.palette[0]),
          resolveCssColor(host, "--chart-2", DEFAULT_THEME.palette[1]),
          resolveCssColor(host, "--chart-3", DEFAULT_THEME.palette[2]),
          resolveCssColor(host, "--chart-4", DEFAULT_THEME.palette[3]),
          resolveCssColor(host, "--chart-5", DEFAULT_THEME.palette[4]),
        ],
        foreground: resolveCssColor(
          host,
          "--foreground",
          DEFAULT_THEME.foreground,
        ),
        mutedForeground: resolveCssColor(
          host,
          "--muted-foreground",
          DEFAULT_THEME.mutedForeground,
        ),
        border: resolveCssColor(host, "--border", DEFAULT_THEME.border),
        card: resolveCssColor(host, "--card", DEFAULT_THEME.card),
        popover: resolveCssColor(host, "--popover", DEFAULT_THEME.popover),
        popoverForeground: resolveCssColor(
          host,
          "--popover-foreground",
          DEFAULT_THEME.popoverForeground,
        ),
        fontFamily,
        reducedMotion: Boolean(media?.matches),
      });
    };

    readTokens();

    const observer = new MutationObserver(readTokens);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "dir", "data-theme", "style"],
    });

    if (
      containerRef.current &&
      containerRef.current !== document.documentElement
    ) {
      observer.observe(containerRef.current, {
        attributes: true,
        attributeFilter: ["class", "dir", "data-theme"],
      });
    }

    media?.addEventListener("change", readTokens);

    return () => {
      observer.disconnect();
      media?.removeEventListener("change", readTokens);
    };
  }, [containerRef]);

  return {
    ...tokens,
    isRtl,
  };
}
