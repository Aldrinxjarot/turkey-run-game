// Turkey Run: Great Escape — hand-in program.
//
// Stages the playable game (game/) and its screenshots (screenshots/) from
// this repository into the output directory, then writes the entry dossier
// with the kit's buildDossier so the gate can rebuild it from those files
// and compare byte for byte. Node 22, standard library only, no network.
//
// The output directory is MAKEFUN_OUTPUT_DIR when set, else /output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty's gate builds with: the dossier text cap, the
// screenshot limits, and the game tree's file and byte limits.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
} as const;

// Copied trees can carry read-only modes; make a path writable so it can be
// removed or overwritten on the next run.
function makeWritable(path: string): void {
  let stats;
  try {
    stats = statSync(path);
  } catch {
    return;
  }
  try {
    chmodSync(path, 0o777);
  } catch {
    // Best effort only: removal below reports any real failure.
  }
  if (stats.isDirectory()) {
    for (const child of readdirSync(path)) makeWritable(join(path, child));
  }
}

// Empty the output directory without ever removing the directory itself:
// in the grader /output is a mount whose parent is read-only, so deleting
// the directory fails (EACCES/EBUSY) while clearing its contents works.
function clearOutputContents(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const child of readdirSync(outputDir)) {
    const childPath = join(outputDir, child);
    makeWritable(childPath);
    rmSync(childPath, { recursive: true, force: true });
  }
}

function stageIntoOutput(): void {
  clearOutputContents();
  for (const part of ['game', 'screenshots']) {
    const from = join(repoRoot, part);
    if (!existsSync(from)) throw new Error(`main.ts: ${part}/ is missing from the repository`);
    cpSync(from, join(outputDir, part), { recursive: true });
  }
}

// The gate refuses a dossier over 1.5 MiB; fail loudly here rather than
// hand in an entry that cannot pass.
const DOSSIER_GATE_MAX_BYTES = 1572864;

function main(): void {
  stageIntoOutput();
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  if (dossier.length > DOSSIER_GATE_MAX_BYTES) {
    throw new Error(`main.ts: dossier is ${dossier.length} bytes, over the gate's ${DOSSIER_GATE_MAX_BYTES}`);
  }
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Turkey Run: Great Escape: game and screenshots staged in ${outputDir}, dossier ${dossier.length} bytes.`);
}

main();
