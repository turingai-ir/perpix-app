export type I18nCompileOptions = { project?: string; outdir?: string };

export declare const I18N_DEFAULTS: Readonly<{
  project: string;
  outdir: string;
  strategy: readonly ["localStorage", "baseLocale"];
  emitTsDeclarations: true;
}>;

export declare const resolveCompileOptions: (options?: I18nCompileOptions) => {
  project: string;
  outdir: string;
  strategy: ("localStorage" | "baseLocale")[];
  emitTsDeclarations: true;
};
