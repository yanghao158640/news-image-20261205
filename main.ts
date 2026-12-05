// Entry program for the news-image-20261205 poster.
//
// The job is small: take entry.png (which sits next to this file) and
// deliver a copy into the output directory the runner specifies. After
// the copy lands, a few sanity checks look the image over. Those checks
// only ever warn — a complaint must never keep the poster from shipping.

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const entryDir = import.meta.dirname ?? process.cwd();
const posterSource = join(entryDir, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const posterTarget = join(outputDir, "entry.png");

mkdirSync(outputDir, { recursive: true });
copyFileSync(posterSource, posterTarget);
console.log(`poster delivered to ${posterTarget}`);

// ---------------------------------------------------------------------
// Sanity checks. Everything below reports problems as warnings; the
// delivered copy above is already in place either way.

const SIDE_LIMIT = 1024;
const BYTE_LIMIT = 1024 * 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function warn(message: string): void {
  console.warn(`warning: ${message}`);
}

function checkPoster(): void {
  const data = readFileSync(posterTarget);

  const magicOk = PNG_MAGIC.every((expected, i) => data[i] === expected);
  if (!magicOk) {
    warn("entry.png does not begin with the PNG signature");
  }

  // The IHDR chunk comes first in a PNG: width and height sit at byte
  // offsets 16 and 20, each a big-endian 32-bit integer.
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width > SIDE_LIMIT || height > SIDE_LIMIT) {
    warn(`poster measures ${width}x${height}; limit is ${SIDE_LIMIT}px a side`);
  }

  const byteCount = statSync(posterTarget).size;
  if (byteCount > BYTE_LIMIT) {
    warn(`poster weighs ${byteCount} bytes; limit is ${BYTE_LIMIT}`);
  }

  console.log(`self-check: ${width}x${height}, ${byteCount} bytes`);
}

try {
  checkPoster();
} catch (err) {
  warn(`self-check could not finish: ${(err as Error).message}`);
}
