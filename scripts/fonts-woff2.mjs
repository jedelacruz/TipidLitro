#!/usr/bin/env node
// Second half of `npm run fonts`: compresses build/fonts/*.ttf (made by scripts/build-fonts.py)
// into public/fonts/*.woff2 for the website. Uses wawoff2 (WebAssembly, no native build).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import wawoff2 from 'wawoff2';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'build/fonts');
const OUT = join(ROOT, 'public/fonts');
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(SRC).filter((x) => x.endsWith('.ttf'))) {
  const woff2 = await wawoff2.compress(readFileSync(join(SRC, f)));
  const name = f.replace(/\.ttf$/, '.woff2');
  writeFileSync(join(OUT, name), woff2);
  console.log(`${name.padEnd(32)} ${Math.round(woff2.length / 1024)} KB`);
}
