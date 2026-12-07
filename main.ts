// The Last Night of the Old Lighthouse — entry hand-in program (Node 22, stdlib only).
//
// The game is the static site in game/ (open game/index.html in desktop Chrome, fully
// offline). This program performs the hand-in: it mirrors game/ and screenshots/ into
// the output directory and writes dossier.json there with the vendored make.fun
// library — the exact summary the judges read. Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Mirror the scorer's caps locally so a bad entry fails here first, not at grading:
// at most 4 screenshots of 256 KiB, the game tree inside its file and byte budgets.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(target, { recursive: true });
cpSync(join(here, 'game'), join(target, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(target, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(target, caps);
  writeFileSync(join(target, 'dossier.json'), dossier);
  const size = typeof dossier === 'string' ? Buffer.byteLength(dossier) : dossier.length;
  const shotCount = existsSync(join(target, 'screenshots'))
    ? readdirSync(join(target, 'screenshots')).length
    : 0;
  console.log(`main.ts: dossier.json written (${size.toLocaleString('en-US')} bytes, ${shotCount} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
  console.error('main.ts: heaviest files under the output tree:');
  for (const line of heaviest(target, 8)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// heaviest lists the n largest files under root as "bytes path" lines, biggest
// first — a quick way to spot an oversize screenshot after a refusal.
function heaviest(root: string, n: number): string[] {
  const rows: { size: number; path: string }[] = [];
  const walk = (dir: string, rel: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const shown = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, shown);
      else if (entry.isFile()) rows.push({ size: statSync(full).size, path: shown });
    }
  };
  walk(root, '');
  rows.sort((a, b) => b.size - a.size);
  return rows.slice(0, n).map((r) => `${r.size.toLocaleString('en-US')} B  ${r.path}`);
}
