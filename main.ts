// main.ts v1 — news-image-20261128 entry
// Reads entry.png beside this file, checks it is a JPEG (SOI ... EOI),
// and writes the bytes unchanged into the output directory.
//
// Usage: MAKEFUN_OUTPUT_DIR=<dir> node main.ts
// (defaults to /output when MAKEFUN_OUTPUT_DIR is not set)

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const here = dirname(fileURLToPath(import.meta.url));
const inputPath = join(here, "entry.png");

let data: Buffer;
try {
  data = readFileSync(inputPath);
} catch {
  fail(`cannot read ${inputPath}`);
}

if (data.length < 4) {
  fail("entry.png is too short to be a JPEG");
}
if (data[0] !== 0xff || data[1] !== 0xd8) {
  fail("entry.png does not start with JPEG SOI marker (FF D8)");
}
if (data[data.length - 2] !== 0xff || data[data.length - 1] !== 0xd9) {
  fail("entry.png does not end with JPEG EOI marker (FF D9)");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.png");

try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, data);
} catch (err) {
  fail(`cannot write ${outPath}: ${(err as Error).message}`);
}
