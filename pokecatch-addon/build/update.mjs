// Daily refresh: copies the community guide's latest data and the gem tier list into this repo,
// regenerates the Markdown copies and rebuilds every file the add-on downloads.
//   SRC=/path/to/eeeeeeeedison/pokecatch-online-guide node pokecatch-addon/build/update.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ADDON = path.resolve(HERE, '..');
const GUIDE = path.resolve(HERE, '../../pokecatch-online-guide');
const SRC = path.resolve(process.env.SRC || process.argv[2] || '');
if (!fs.existsSync(path.join(SRC, 'docs/.vitepress/data'))) throw new Error(`SRC is not a clone of pokecatch-online-guide: ${SRC}`);
const env = { ...process.env, SRC };
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', env, ...opts });

// 1. raw data: every file this repo keeps, from wherever the guide stores it now
const RAW = path.join(GUIDE, 'raw-data');
const homes = ['docs/.vitepress/data', 'docs/public/data'].map((d) => path.join(SRC, d));
for (const f of fs.readdirSync(RAW).filter((f) => f.endsWith('.json'))) {
  const from = homes.map((h) => path.join(h, f)).find((p) => fs.existsSync(p));
  if (from) fs.copyFileSync(from, path.join(RAW, f));
  else console.warn('not in the guide any more:', f);
}

// 2. Markdown copy of the guide
run('node', [path.join(GUIDE, 'scripts/pages.mjs'), GUIDE]);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pcg-'));
run('node', [path.join(GUIDE, 'scripts/legendary-challenges.mjs'), SRC, tmp]);
// its README was edited by hand in this repo; keep it
for (const f of fs.readdirSync(tmp).filter((f) => f.endsWith('.md') && f !== 'README.md')) fs.copyFileSync(path.join(tmp, f), path.join(GUIDE, 'guide/legendary-challenges', f));
fs.rmSync(tmp, { recursive: true, force: true });

// 3. gem tier list from its community site (kept as it is if the site does not answer)
run('node', [path.resolve(HERE, '../../gemmes-tierlist/build.mjs'), '--fetch']);

// 3b. game data for the Rank 5 advice (nukoahgnay/pokecatch-sim, MIT): replaced only by a valid, different file
{
  const file = path.resolve(HERE, '../../autres-guides/brut/pokecatch-sim_game-data.json');
  const tmpFile = path.join(os.tmpdir(), `pcs-${process.pid}.json`);
  try {
    execFileSync('curl', ['-fsSL', '--max-time', '120', '-o', tmpFile, 'https://raw.githubusercontent.com/nukoahgnay/pokecatch-sim/main/src/game-data.json']);
    const g = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
    if (!g.pokedex || !g.bosses?.length || !g.underground?.THEMES) throw new Error('unexpected content');
    const next = fs.readFileSync(tmpFile, 'utf8');
    if (next !== fs.readFileSync(file, 'utf8')) { fs.writeFileSync(file, next); console.log('game data updated:', g.meta?.version, g.meta?.build); }
  } catch (e) { console.warn('game data kept as it is:', e.message); }
  fs.rmSync(tmpFile, { force: true });
}

// 4. add-on data; the sprite sheet only when the list of Pokémon changed
const pokeKeys = () => { try { return Object.keys(JSON.parse(fs.readFileSync(path.join(ADDON, 'dist/data.json'), 'utf8')).poke).join(); } catch { return ''; } };
const before = pokeKeys();
run('node', [path.join(HERE, 'build-data.mjs')]);
if (pokeKeys() !== before || !fs.existsSync(path.join(ADDON, 'dist/sprites.png'))) run('python3', [path.join(HERE, 'sprites.py'), SRC]);
run('node', [path.join(HERE, 'build.mjs')]);
