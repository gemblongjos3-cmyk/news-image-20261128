// main.ts v2 — news-image-20261128 entry
// Reads entry.png beside this file, validates it as a well-formed JPEG by
// walking its marker segments, requires a 1024x1024 frame, and writes the
// bytes unchanged into the output directory.
//
// Usage: MAKEFUN_OUTPUT_DIR=<dir> node main.ts
// (defaults to /output when MAKEFUN_OUTPUT_DIR is not set)
// On success prints: entry.png: 1024x1024 jpeg, <bytes> bytes, sha256 <hex>

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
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

// Walk the marker segments after SOI. Markers are FF xx; most carry a
// 2-byte big-endian length that includes its own 2 bytes. RSTn (D0-D7),
// TEM (01), SOI (D8) and EOI (D9) are standalone and carry no length.
let pos = 2;
let width = -1;
let height = -1;
let sawSos = false;

while (pos < data.length) {
  if (data[pos] !== 0xff) {
    fail(`expected JPEG marker at offset ${pos}, found 0x${data[pos].toString(16)}`);
  }
  // Skip 0xFF fill bytes.
  let markerPos = pos;
  while (data[markerPos] === 0xff) {
    markerPos++;
    if (markerPos >= data.length) {
      fail("truncated JPEG: marker prefix runs past end of file");
    }
  }
  const marker = data[markerPos];
  if (marker === 0x00) {
    fail("unexpected stuffed 0xFF00 byte in JPEG header");
  }

  // Standalone markers carry no length field.
  if (
    marker === 0xd8 || // SOI
    marker === 0xd9 || // EOI
    marker === 0x01 || // TEM
    (marker >= 0xd0 && marker <= 0xd7) // RSTn
  ) {
    if (marker === 0xd9) {
      fail("unexpected EOI marker before SOS");
    }
    pos = markerPos + 1;
    continue;
  }

  // SOS: scan data follows; the header walk ends here.
  if (marker === 0xda) {
    sawSos = true;
    break;
  }

  // Every other marker carries a 2-byte big-endian segment length.
  if (markerPos + 3 > data.length) {
    fail(`truncated JPEG: segment 0xFF${marker.toString(16)} has no length field`);
  }
  const segLen = data.readUInt16BE(markerPos + 1);
  if (segLen < 2) {
    fail(`invalid segment length ${segLen} for marker 0xFF${marker.toString(16)}`);
  }
  const segStart = markerPos + 3; // first byte after the length field
  const segEnd = markerPos + 1 + segLen; // length counts its own 2 bytes
  if (segEnd > data.length) {
    fail(`truncated JPEG: segment 0xFF${marker.toString(16)} runs past end of file`);
  }

  // SOF0 (baseline) or SOF2 (progressive): frame dimensions live here.
  // Layout: precision (1 byte), height (2 bytes BE), width (2 bytes BE).
  if (marker === 0xc0 || marker === 0xc2) {
    if (segLen < 7) {
      fail(`SOF segment 0xFF${marker.toString(16)} too short for frame dimensions`);
    }
    height = data.readUInt16BE(segStart + 1);
    width = data.readUInt16BE(segStart + 3);
  } else if (
    (marker >= 0xc1 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
  ) {
    // Any other SOFn frame type is not the baseline/progressive frame we expect.
    fail(`unsupported SOF marker 0xFF${marker.toString(16)}`);
  }

  pos = segEnd;
}

if (!sawSos) {
  fail("JPEG header walk ended without reaching SOS (FF DA)");
}
if (width < 0 || height < 0) {
  fail("no SOF0/SOF2 frame segment found in JPEG header");
}
if (width !== 1024 || height !== 1024) {
  fail(`entry.png frame is ${width}x${height}, expected exactly 1024x1024`);
}

const sha256 = createHash("sha256").update(data).digest("hex");

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outPath = join(outDir, "entry.png");

try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, data);
} catch (err) {
  fail(`cannot write ${outPath}: ${(err as Error).message}`);
}

console.log(`entry.png: 1024x1024 jpeg, ${data.length} bytes, sha256 ${sha256}`);
