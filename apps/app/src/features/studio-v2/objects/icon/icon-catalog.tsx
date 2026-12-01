import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { IconProps } from "@phosphor-icons/react";

/** The viewBox side of every Phosphor icon. */
export const ICON_VIEWBOX = 256;

type PhosphorIcon = ComponentType<IconProps>;

/** Every Phosphor icon, by the name it is exported under (`HeartIcon`). */
export interface IconCatalog {
  /** All names, in alphabetical order. */
  names: readonly string[];
  get: (name: string) => PhosphorIcon | undefined;
}

let loading: Promise<IconCatalog> | undefined;
let loaded: IconCatalog | undefined;

/**
 * Loads all of Phosphor. It is well over a thousand icons, so it is a chunk of its own that is fetched when an
 * editor opens, not part of the app's main bundle.
 */
export const loadIconCatalog = (): Promise<IconCatalog> => {
  loading ??= import("@phosphor-icons/react").then((module) => {
    const icons = new Map<string, PhosphorIcon>();
    for (const [name, value] of Object.entries(module)) {
      // `IconContext` and `IconBase` are not icons; every icon is `<Name>Icon`.
      if (name.endsWith("Icon") && name !== "IconBase" && value) {
        icons.set(name, value as PhosphorIcon);
      }
    }
    loaded = {
      names: [...icons.keys()].sort(),
      get: (name) => icons.get(name),
    };
    return loaded;
  });
  return loading;
};

/**
 * The catalog, once it has been loaded. The editor loads it before it opens, so drawing an icon can rely on it
 * instead of waiting.
 */
export const loadedIconCatalog = (): IconCatalog => {
  if (!loaded) throw new Error("The icon catalog is not loaded yet");
  return loaded;
};

/** `ArrowsClockwiseIcon` as the words a person would search for: "arrows clockwise". */
export const iconWords = (name: string): string =>
  name
    .replace(/Icon$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase();

const pathCache = new Map<string, string>();

/**
 * The outline of an icon as one SVG path in a 256 viewBox, so the canvas draws it as a vector that stays sharp
 * at any size and takes any colour. Phosphor draws its icons from paths; they are read off the rendered icon
 * once and kept.
 */
export const iconPath = (catalog: IconCatalog, name: string): string => {
  const cached = pathCache.get(name);
  if (cached !== undefined) return cached;
  const Icon = catalog.get(name);
  if (!Icon) return "";
  const markup = renderToStaticMarkup(<Icon weight="fill" />);
  const path = [...markup.matchAll(/<path[^>]*\sd="([^"]+)"/g)]
    .map((match) => match[1])
    .join(" ");
  pathCache.set(name, path);
  return path;
};
