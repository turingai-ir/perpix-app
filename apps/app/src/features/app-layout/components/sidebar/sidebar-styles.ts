/* Shared Tailwind class strings for the sidebar. */

/** Translucent Liquid Glass surface of the desktop sidebar. */
export const SIDEBAR_SHELL_CLASS = [
  "glass isolate overflow-hidden",
  "bg-[radial-gradient(ellipse_at_88%_-6%,var(--ambient-brand),transparent_48%),radial-gradient(ellipse_at_-24%_58%,var(--ambient-media),transparent_54%)]",
].join(" ");

/** Press feedback for glass sidebar controls; specular highlight on real pointers. */
export const GLASS_PRESS_CLASS =
  "transition-[background-color,border-color,color,transform,box-shadow] duration-(--duration-press) ease-(--ease-spring) hover-capable:hover:bg-foreground/8 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:active:scale-100";
