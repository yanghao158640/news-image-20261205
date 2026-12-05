// news-image-20261205 entry: deliver the poster image to the output dir.
import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
console.log(`wrote ${dest}`);

// Gate self-check: warn (never fail) if the poster breaks the size limits.
const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

const bytes = statSync(src).size;
if (bytes > MAX_BYTES) {
  console.error(`warning: entry.png is ${bytes} bytes, over the ${MAX_BYTES} limit`);
}

const fd = openSync(src, "r");
const head = Buffer.alloc(24);
readSync(fd, head, 0, 24, 0);
closeSync(fd);

const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (PNG_SIG.every((b, i) => head[i] === b)) {
  const width = head.readUInt32BE(16);
  const height = head.readUInt32BE(20);
  if (width > MAX_SIDE || height > MAX_SIDE) {
    console.error(`warning: entry.png is ${width}x${height}, over ${MAX_SIDE}px a side`);
  }
} else {
  console.error("warning: entry.png does not start with a PNG signature");
}
