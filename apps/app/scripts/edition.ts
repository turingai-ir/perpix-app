import { defaultClientConditions, type Plugin } from "vite-plus";

/** Source files that must not reach a build, as paths under `src/`. */
const NOT_IN_STUDIO =
  /^(?:pages\/(?:\(app\)\/(?:page|loader)\.|\(app\)\/generation\/|developers\/|api-landing\/|design-preview\/)|features\/(?:generation|dashboard|developers)\/|app\/edition\/web\/)/;
const NOT_IN_STORE =
  /^(?:pages\/(?:checkout|payment)\/|app\/edition\/sales\/direct|features\/(?:pricing\/components\/pricing\.tsx|pricing\/components\/checkout-page|wallet\/components\/wallet-charge-flow|payment\/components\/payment-result-page))/;

export type EditionEnv = Partial<
  Record<"VITE_APP_EDITION" | "VITE_APP_STORE", string>
>;

/** What this build contains; see docs/EDITIONS.md. A misspelt name stops the build. */
export function resolveEdition(env: EditionEnv) {
  const store = env.VITE_APP_STORE ?? "";
  const name = env.VITE_APP_EDITION || (store ? "studio" : "web");
  if (!["", "bazaar", "myket"].includes(store)) {
    throw new Error(`Unknown VITE_APP_STORE "${store}"`);
  }
  if (name !== "web" && name !== "studio") {
    throw new Error(`Unknown VITE_APP_EDITION "${name}"`);
  }
  if (store && name !== "studio") {
    throw new Error("A store build is always the studio edition");
  }
  const isStudio = name === "studio";
  return {
    conditions: [
      ...(isStudio ? ["perpix-studio"] : []),
      ...(store ? ["perpix-store"] : []),
      ...defaultClientConditions,
    ],
    forbidden: [
      ...(isStudio ? [NOT_IN_STUDIO] : []),
      ...(store ? [NOT_IN_STORE] : []),
    ],
  };
}

export const findForbidden = (moduleIds: string[], forbidden: RegExp[]) =>
  moduleIds.filter((id) => {
    const path = id.split("?")[0]?.split("/apps/app/src/")[1];
    return path && forbidden.some((pattern) => pattern.test(path));
  });

/** Stops a build that still holds a page its edition must not have: an unlisted route alone does not remove one. */
export function editionGuard(forbidden: RegExp[]): Plugin {
  return {
    name: "perpix-edition-guard",
    generateBundle(_options, bundle) {
      const ids = Object.values(bundle).flatMap((file) =>
        file.type === "chunk" ? Object.keys(file.modules) : [],
      );
      const found = findForbidden(ids, forbidden);
      if (found.length > 0) {
        this.error(`Not allowed in this edition:\n${found.join("\n")}`);
      }
    },
  };
}
