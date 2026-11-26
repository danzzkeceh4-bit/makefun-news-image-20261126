// news-image-20261126 — entry runner.
//
// This program produces the bounty output: it takes the finished front-page
// image (entry.png, sitting next to this file) and places a copy of it in the
// directory the grader reads from. The directory comes from the
// MAKEFUN_OUTPUT_DIR environment variable; when that is not set the program
// falls back to the container's conventional /output location.
//
// Node 22, standard library only — no dependencies to install.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Where this source file lives on disk; entry.png sits alongside it.
const here = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(here, 'entry.png');

// The output directory: honour the environment, otherwise /output.
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const destination = join(outputDir, 'entry.png');

// Fail loudly and early if the source image is missing instead of
// silently producing an empty output directory.
if (!existsSync(sourceImage)) {
  console.error(`error: source image not found: ${sourceImage}`);
  process.exit(1);
}

const sourceSize = statSync(sourceImage).size;

// The gate only accepts a PNG or JPEG; refuse early if the file is neither
// (a corrupt or wrong-format image would otherwise fail silently downstream).
const magic = readFileSync(sourceImage).subarray(0, 4);
const isPng = magic[0] === 0x89 && magic[1] === 0x50 && magic[2] === 0x4e && magic[3] === 0x47;
const isJpeg = magic[0] === 0xff && magic[1] === 0xd8 && magic[2] === 0xff;
if (!isPng && !isJpeg) {
  console.error(`error: ${sourceImage} is not a PNG or JPEG image`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourceImage, destination);

// Confirm the copy landed intact: same size as the source.
const copiedSize = statSync(destination).size;
if (copiedSize !== sourceSize) {
  console.error(`error: copied file size ${copiedSize} != source size ${sourceSize}`);
  process.exit(1);
}

console.log(`copied ${sourceImage} (${sourceSize} bytes) -> ${destination}`);
