import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const beside = dirname(fileURLToPath(import.meta.url));
// Resolve the destination once so copying and dossier generation use the same tree.
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const caps = { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };

function refusal(error: unknown) {
  if (error instanceof DossierError) {
    console.error(`Dossier refused: ${error.message}`);
    if (error.limit) console.error(`Refused limit: ${error.limit}`);
  } else console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}

try {
  // Output contains game/, screenshots/, and dossier.json at its root.
  mkdirSync(output, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(beside, folder), join(output, folder), { recursive: true });
  }
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('dossier bytes: ' + dossier.length);
  console.log(`Harbor Cup dossier written to ${join(output, 'dossier.json')}`);
} catch (error) { refusal(error); }
