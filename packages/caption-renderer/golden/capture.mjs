// Usage: node golden/capture.mjs [--check]   (run from packages/caption-renderer)
// Renders every reference template at fixed times in system Chrome and writes or checks PNGs.
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../../..");
const requireFrom = (dir) => createRequire(path.join(dir, "package.json"));
const { build } = createRequire(
  path.join(
    root,
    "node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/package.json",
  ),
)("esbuild");
const { chromium, webkit } = createRequire(
  path.join(
    root,
    "node_modules/.pnpm/playwright-core@1.65.1/node_modules/playwright-core/package.json",
  ),
)("playwright-core");

const TIMES = [600, 1500, 2700, 4600];
const check = process.argv.includes("--check");
// `--commands` writes the drawing commands (JSON) of each frame, the fixtures a native executor is tested with.
const commandsOnly = process.argv.includes("--commands");
// Pixels may differ by this much per channel (of 255); `GOLDEN_TOLERANCE=0` asks for the exact picture.
const tolerance = Number(process.env.GOLDEN_TOLERANCE ?? 8);

const bundle = await build({
  entryPoints: [path.join(here, "entry.ts")],
  bundle: true,
  write: false,
  format: "iife",
  target: "es2022",
});
const script = bundle.outputFiles[0].text;
const font = (
  await readFile(
    path.join(root, "packages/ui/src/fonts/dastkhat/Dastkhat-Variable.woff2"),
  )
).toString("base64");

// `--browser=webkit` renders in WebKit and uses the frames in `golden/webkit`; the default is Chromium.
const engine =
  process.argv.find((a) => a.startsWith("--browser="))?.split("=")[1] ??
  "chromium";
// Each engine draws text and edges a little differently, so each is checked against its own frames.
const outDir = path.join(here, engine);
const browser =
  engine === "webkit"
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
      });
const page = await browser.newPage();
await page.setContent("<!doctype html><body></body>");
await page.addScriptTag({ content: script });
await page.evaluate((b64) => window.goldenFont(b64), font);
await mkdir(outDir, { recursive: true });

let failures = 0;
const diffs = new Map();
const names = await page.evaluate(() => window.goldenNames());
for (const name of names) {
  for (const time of TIMES) {
    if (commandsOnly) {
      const json = await page.evaluate(
        ([n, t]) => window.goldenCommands(n, t),
        [name, time],
      );
      const dir = path.join(here, "commands");
      await mkdir(dir, { recursive: true });
      await writeFile(
        path.join(dir, `${name}-${time}.json`),
        JSON.stringify(JSON.parse(json), null, 1),
      );
      continue;
    }
    const url = await page.evaluate(
      ([n, t]) => window.goldenFrame(n, t),
      [name, time],
    );
    const file = path.join(outDir, `${name}-${time}.png`);
    if (!check) {
      await writeFile(file, Buffer.from(url.split(",")[1], "base64"));
      continue;
    }
    const expected = `data:image/png;base64,${(await readFile(file)).toString("base64")}`;
    const different = await page.evaluate(
      ([a, b, t]) => window.goldenDiff(a, b, t),
      [expected, url, tolerance],
    );
    if (different > 0) {
      failures++;
      console.log(`DIFF ${name}@${time}: ${different}px`);
      diffs.set(name, (diffs.get(name) ?? 0) + different);
    }
  }
}
await browser.close();
console.log(
  check
    ? failures
      ? `${failures} frames differ`
      : "all frames match"
    : `wrote ${names.length * TIMES.length} ${commandsOnly ? "command lists" : "frames"}`,
);
process.exit(failures ? 1 : 0);
