/* Shared Tailwind class strings for the sidebar. */

/** Translucent Liquid Glass surface shared by the desktop aside and mobile sheet. */
export const SIDEBAR_SHELL_CLASS = [
  "glass isolate overflow-hidden border-glass-edge-light bg-sidebar/32",
  "bg-[radial-gradient(ellipse_at_88%_-6%,var(--ambient-brand),transparent_48%),radial-gradient(ellipse_at_-24%_58%,var(--ambient-media),transparent_54%)]",
  "shadow-[inset_1px_0_0_var(--glass-highlight),inset_0_1px_0_var(--glass-highlight),var(--glass-shadow)]",
  "not-supports-[backdrop-filter:blur(1px)]:bg-sidebar/95",
].join(" ");

/** Press feedback for glass sidebar controls; specular highlight on real pointers. */
export const GLASS_PRESS_CLASS =
  "transition-[background-color,border-color,color,transform,box-shadow] duration-(--duration-press) ease-(--ease-spring) hover-capable:hover:bg-foreground/8 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:active:scale-100";
