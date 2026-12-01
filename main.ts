// Lentera Langit — entrypoint (Node 22, standard library only).
//
// Menyalin game/ dan screenshots/ dari repo ini ke /output (atau
// MAKEFUN_OUTPUT_DIR di luar grader) lalu menulis /output/dossier.json
// dengan buildDossier dari vendor/makefun-game.ts.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// buildDossier menolak entri yang melanggar batas (terlalu banyak file,
// screenshot kebesaran, dsb): program ini mencetak penolakannya dan
// keluar dengan kode 1 supaya bisa diperbaiki sebelum submit.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas yang dipakai scorer: teks dossier max 160 KiB, max 4 screenshot
// @ 256 KiB, game/ max 993 entri dan 48 MiB, path max 1000 byte.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Hitung file di bawah sebuah direktori (rekursif), untuk laporan ringkas.
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(full).size;
      }
    }
  }
  return { files, bytes };
}

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), {
      recursive: true,
    });
  }
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier ditolak: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: dossier ditulis ke ${join(outDir, 'dossier.json')}`);
  const gameTree = countTree(join(outDir, 'game'));
  const shotTree = countTree(join(outDir, 'screenshots'));
  console.log(
    `main.ts: game/ ${gameTree.files} file, ${gameTree.bytes} byte; ` +
      `screenshots/ ${shotTree.files} file, ${shotTree.bytes} byte`,
  );
}

handIn();
