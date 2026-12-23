// Builds the Firefox add-on: dist/extension/ (unpacked) and dist/pokecatch-elite-firefox.xpi.
//   src/                      the add-on's own files (page, scripts, icons)
//   vendor/pokecatch-sim/     battle engine (MIT), copied unchanged
//   ../autres-guides/brut/    game data from pokecatch-sim (refreshed daily by the repository's workflow)
//   ../pokecatch-addon/       French Pokémon names, sprite sheet, PokeAPI French move names
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const REPO = path.resolve(ROOT, '..');
const OUT = path.join(ROOT, 'dist', 'extension');
const XPI = path.join(ROOT, 'dist', 'pokecatch-elite-firefox.xpi');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
fs.cpSync(path.join(ROOT, 'src'), OUT, { recursive: true });
fs.copyFileSync(path.join(ROOT, 'vendor/pokecatch-sim/engine.js'), path.join(OUT, 'engine.js'));
fs.copyFileSync(path.join(ROOT, 'vendor/pokecatch-sim/LICENSE'), path.join(OUT, 'LICENSE-pokecatch-sim.txt'));

// game data
const gameFile = path.join(REPO, 'autres-guides/brut/pokecatch-sim_game-data.json');
const game = JSON.parse(fs.readFileSync(gameFile, 'utf8'));
fs.writeFileSync(path.join(OUT, 'data/game-data.json'), JSON.stringify(game));

// French names: Pokémon from the Safari add-on's data, moves from PokeAPI's French names
const addon = JSON.parse(fs.readFileSync(path.join(REPO, 'pokecatch-addon/dist/data.json'), 'utf8'));
const poke = {};
for (const [id, p] of Object.entries(addon.poke)) poke[id] = p[0];
const csv = (name) => fs.readFileSync(path.join(REPO, 'pokecatch-addon/build/fr', name + '.csv'), 'utf8').trim().split('\n').slice(1)
  .map((l) => l.split(','));
const rows = csv('move_names');
const enById = new Map(rows.filter((r) => r[1] === '9').map((r) => [r[0], r[2]]));
const frById = new Map(rows.filter((r) => r[1] === '5').map((r) => [r[0], r[2]]));
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const frByNorm = new Map([...enById].map(([id, en]) => [norm(en), frById.get(id)]).filter(([, fr]) => fr));
const TYPE_FR = addon.typeFr || {};
const MOVE_FIX = { 'vice-grip': 'Force Poigne' }; // PokeAPI spells it "Vise Grip"
const moves = {};
let missing = 0;
for (const key of Object.keys(game.moves)) {
  let fr = MOVE_FIX[key] || frByNorm.get(norm(key));
  if (!fr) {
    const m = /^(.*)-(\w+)$/.exec(key); // variants such as judgment-fairy
    const baseFr = m && frByNorm.get(norm(m[1]));
    fr = baseFr && TYPE_FR[m[2]] ? `${baseFr} (${TYPE_FR[m[2]]})` : null;
  }
  if (!fr) { missing++; fr = key.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '); }
  moves[key] = fr;
}
fs.writeFileSync(path.join(OUT, 'data/fr.json'), JSON.stringify({ poke, moves, types: TYPE_FR }));
fs.copyFileSync(path.join(REPO, 'pokecatch-addon/dist/sprite-sheet.json'), path.join(OUT, 'data/sprites.json'));

// .xpi = zip of the unpacked add-on, files in a fixed order with a fixed date so rebuilds give the same file
const files = [];
const walk = (dir) => {
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(OUT, p));
  }
};
walk(OUT);
const fixed = new Date('2026-01-01T00:00:00Z');
for (const f of files) fs.utimesSync(path.join(OUT, f), fixed, fixed);
fs.rmSync(XPI, { force: true });
execFileSync('zip', ['-q', '-X', '-D', '-9', XPI, ...files], { cwd: OUT });

const kb = (p) => `${(fs.statSync(p).size / 1024).toFixed(0)} KB`;
console.log(`extension: ${files.length} files · game data ${game.meta?.version} · ${Object.keys(poke).length} names · ${Object.keys(moves).length} moves (${missing} without French name)`);
console.log(`xpi: ${path.relative(REPO, XPI)} ${kb(XPI)}`);
