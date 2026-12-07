// TIDELAMP — make.fun entry program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ into the output directory and
// writes /output/dossier.json with the vendored make.fun library.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output directory itself is never removed: on the grader it is a mount
// point, so only the entries inside it are cleared (old copies are made
// writable first, because a copied file can arrive read-only).

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function makeWritableDeep(path) {
  let st;
  try {
    st = statSync(path);
  } catch {
    return;
  }
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) makeWritableDeep(join(path, name));
  }
  try {
    chmodSync(path, 0o755);
  } catch {
    // Best effort: a file that cannot be chmodded is still removed below
    // if the platform allows it.
  }
}

function clearInside(dir) {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    makeWritableDeep(path);
    rmSync(path, { recursive: true, force: true });
  }
}

function copyTree(src, dest) {
  if (!existsSync(src)) return;
  cpSync(src, dest, { recursive: true });
}

clearInside(outDir);
copyTree(join(here, 'game'), join(outDir, 'game'));
copyTree(join(here, 'screenshots'), join(outDir, 'screenshots'));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`TIDELAMP: wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
    if (err.limit) console.error(`main.ts: limit: ${err.limit}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
