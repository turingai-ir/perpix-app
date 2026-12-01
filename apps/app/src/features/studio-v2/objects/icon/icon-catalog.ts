import iconPathsUrl from "./icon-paths.json?url";

/** The viewBox side of every Phosphor icon. */
export const ICON_VIEWBOX = 256;

/** Every Phosphor icon, by its name without the `Icon` suffix (`Heart`), as the outline it is drawn from. */
export interface IconCatalog {
  /** All names, in alphabetical order. */
  names: readonly string[];
  /** The icon's outline as an SVG path in a 256 viewBox. */
  path: (name: string) => string | undefined;
}

let loading: Promise<IconCatalog> | undefined;
let loaded: IconCatalog | undefined;

/**
 * Loads the outlines. They are plain data (about 160 KB compressed) in a file of their own, fetched when an
 * editor opens and cached after: no component per icon has to be evaluated just to be drawn on a canvas.
 */
export const loadIconCatalog = (): Promise<IconCatalog> => {
  loading ??= fetch(iconPathsUrl)
    .then((response) => {
      if (!response.ok)
        throw new Error(`Icons failed to load: ${response.status}`);
      return response.json() as Promise<Record<string, string>>;
    })
    .then((paths) => {
      loaded = {
        names: Object.keys(paths),
        path: (name) => paths[name],
      };
      return loaded;
    })
    .catch((error: unknown) => {
      // A failure is not kept, so opening the editor again tries again.
      loading = undefined;
      throw error;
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

/** `ArrowsClockwise` as the words a person would search for: "arrows clockwise". */
export const iconWords = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();

const path2dCache = new Map<string, Path2D>();

/** An icon as a native `Path2D`, which the browser parses and draws itself. Kept once made. */
export const iconPath2D = (
  catalog: IconCatalog,
  name: string,
): Path2D | undefined => {
  const cached = path2dCache.get(name);
  if (cached) return cached;
  const data = catalog.path(name);
  if (!data) return undefined;
  const path = new Path2D(data);
  path2dCache.set(name, path);
  return path;
};
