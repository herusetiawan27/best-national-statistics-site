// Indonesia in Numbers — dossier builder for the make.fun entry.
//
// Node 22, standard library only. It takes the site in app/ and the real
// renders in screenshots/ (both beside this file) and hands them in as a
// dossier: it copies both trees into the output directory and writes
// output/dossier.json with the vendored make.fun frontend library.
//
// The vendored library is the scorer's own copy: dossier.json must be byte
// for byte what buildDossier writes, so this file never edits the dossier
// after writing it — it only validates the inputs first and refuses to hand
// in an entry the scorer would refuse.
//
// Usage (outside the grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// makefun anchor 35a1f64ffa8c593c288fda1e1d360b81aebde532 round 34313237

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// --- paths -----------------------------------------------------------------
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

// --- validation ------------------------------------------------------------
// The scorer's caps, checked here first so a bad hand-in fails loudly and
// locally instead of silently at scoring time.
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 262144; // 256 KiB
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16777216; // 16 MiB
const TEXT_MAX_BYTES = 163840;

function fail(message) {
  throw new Error(`dossier build refused: ${message}`);
}

function countTree(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

if (!existsSync(appDir)) fail('app/ is missing — the site must live in app/');
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');
if (!existsSync(shotsDir)) fail('screenshots/ is missing');

const shots = readdirSync(shotsDir)
  .filter((name) => /\.(png|jpe?g)$/i.test(name))
  .sort();
if (shots.length < 3) fail(`need at least 3 screenshots, found ${shots.length}`);
if (shots.length > MAX_SCREENSHOTS) {
  fail(`too many screenshots: ${shots.length} (max ${MAX_SCREENSHOTS})`);
}
for (const name of shots) {
  const size = statSync(join(shotsDir, name)).size;
  if (size > MAX_SCREENSHOT_BYTES) {
    fail(`screenshot ${name} is ${size} bytes (max ${MAX_SCREENSHOT_BYTES})`);
  }
}

const appStats = countTree(appDir);
if (appStats.files > MAX_APP_FILES) fail(`app/ has ${appStats.files} files (max ${MAX_APP_FILES})`);
if (appStats.bytes > MAX_APP_BYTES) fail(`app/ is ${appStats.bytes} bytes (max ${MAX_APP_BYTES})`);

// --- copy + dossier --------------------------------------------------------
mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: TEXT_MAX_BYTES,
    screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
    app_max_files: MAX_APP_FILES,
    app_max_bytes: MAX_APP_BYTES,
  }),
);

// Post-write check: the dossier must list exactly the screenshots we
// handed in, first by name as the cover (cover index 0). If the library
// ever disagreed with the files on disk, fail here rather than shipping a
// mismatched dossier.
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
const listedShots = (dossier.images ?? []).map((img) => img.name).filter(Boolean);
if (listedShots.length !== shots.length) {
  fail(`dossier lists ${listedShots.length} screenshots but ${shots.length} were copied`);
}
if (dossier.cover !== 0 || listedShots[0] !== shots[0]) {
  fail(`cover mismatch: dossier cover is index ${dossier.cover} (${listedShots[0]}), expected ${shots[0]}`);
}

console.log(`dossier built: ${shots.length} screenshots (${shots.join(', ')}), ` +
  `${appStats.files} app files (${appStats.bytes} bytes) -> ${join(out, 'dossier.json')} ` +
  `(${statSync(join(out, 'dossier.json')).size} bytes)`);
