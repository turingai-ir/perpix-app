/**
 * One compile setup for every consumer, so the Vite plugin (dev/build) and the
 * CLI (typecheck/build) emit identical output. Paths are relative to the
 * consumer's package root: each app owns `project.inlang` and its messages.
 * Plain JS so the CLI runs on any Node without a TypeScript loader.
 */
export const I18N_DEFAULTS = Object.freeze({
  project: "./project.inlang",
  outdir: "./src/paraglide",
  strategy: ["localStorage", "baseLocale"],
  emitTsDeclarations: true,
});

/** @param {{ project?: string; outdir?: string }} [options] */
export const resolveCompileOptions = (options = {}) => ({
  ...I18N_DEFAULTS,
  strategy: [...I18N_DEFAULTS.strategy],
  ...options,
});
