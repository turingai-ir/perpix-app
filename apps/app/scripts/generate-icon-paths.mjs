// Reads the outline of every Phosphor icon (fill weight) into one JSON of `name -> SVG path`, which the studio
// editor draws on a canvas. The editor then needs none of Phosphor's 1,500 React components at run time.
//
//   pnpm scripts:generate-icon-paths
//
// Run it again only when @phosphor-icons/react is upgraded.
import { writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Phosphor from "@phosphor-icons/react";

const OUTPUT = new URL(
  "../src/features/studio-v2/objects/icon/icon-paths.json",
  import.meta.url,
);

const paths = {};
for (const [exportName, Icon] of Object.entries(Phosphor)) {
  // Every icon is exported as `<Name>Icon`; `IconBase` and `IconContext` are not icons.
  if (!exportName.endsWith("Icon") || exportName === "IconBase" || !Icon)
    continue;
  const markup = renderToStaticMarkup(createElement(Icon, { weight: "fill" }));
  const outline = [...markup.matchAll(/<path[^>]*\sd="([^"]+)"/g)]
    .map((match) => match[1])
    .join(" ");
  if (outline) paths[exportName.slice(0, -"Icon".length)] = outline;
}

const sorted = Object.fromEntries(
  Object.entries(paths).sort(([a], [b]) => a.localeCompare(b)),
);
await writeFile(OUTPUT, JSON.stringify(sorted));
console.log(`Wrote ${Object.keys(sorted).length} icons to ${OUTPUT.pathname}`);
