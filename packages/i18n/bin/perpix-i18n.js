#!/usr/bin/env node
// Usage: perpix-i18n compile [--project <path>] [--outdir <path>]
import { parseArgs } from "node:util";

import { compile } from "@inlang/paraglide-js";

import { resolveCompileOptions } from "../src/config.js";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { project: { type: "string" }, outdir: { type: "string" } },
});

if (positionals[0] !== "compile") {
  console.error(
    "Usage: perpix-i18n compile [--project <path>] [--outdir <path>]",
  );
  process.exit(1);
}

await compile(resolveCompileOptions(values));
