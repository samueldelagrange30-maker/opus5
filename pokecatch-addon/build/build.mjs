// Assembles the userscript and the Safari Web Extension source from src/addon.js + dist/data.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = fs.readFileSync(path.join(ROOT, 'dist/data.json'), 'utf8');
const ver = JSON.parse(data).version;
// sprite sheet from build/sprites.py, embedded so it works offline and under any CSP allowing data: images
const sheet = JSON.parse(fs.readFileSync(path.join(ROOT, 'dist/sprites.json'), 'utf8'));
sheet.url = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'dist/sprites.png')).toString('base64');
const code = fs.readFileSync(path.join(ROOT, 'src/addon.js'), 'utf8')
  .replace('/*__DATA__*/ null', () => data)
  .replace('/*__SPRITES__*/ null', () => JSON.stringify(sheet));
const VERSION = `1.0.${ver.replace(/\D/g, '')}`;

const header = `// ==UserScript==
// @name         PokeCatch Guide (overlay)
// @namespace    pokecatch-guide-overlay
// @version      ${VERSION}
// @description  Équipes recommandées (boss légendaires, ligues, méga-raids, progression), Pokédex et infos du jour, directement dans PokeCatch Online. Données du guide communautaire, jeu v${ver}.
// @match        *://pokecatch-online.app/*
// @match        *://*.pokecatch-online.app/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==
`;
fs.writeFileSync(path.join(ROOT, 'dist/pokecatch-guide.user.js'), header + code);

const ext = path.join(ROOT, 'safari-extension');
fs.mkdirSync(ext, { recursive: true });
fs.writeFileSync(path.join(ext, 'content.js'), code);
fs.writeFileSync(path.join(ext, 'manifest.json'), JSON.stringify({
  manifest_version: 3,
  name: 'PokeCatch Guide',
  version: VERSION,
  description: `Recommended teams, Pokédex and daily info inside PokeCatch Online (guide data, game v${ver}).`,
  content_scripts: [{ matches: ['*://pokecatch-online.app/*', '*://*.pokecatch-online.app/*'], js: ['content.js'], run_at: 'document_idle' }],
  icons: { 48: 'icon-48.png', 128: 'icon-128.png' }
}, null, 2));
for (const f of ['dist/pokecatch-guide.user.js', 'safari-extension/content.js']) console.log(f, (fs.statSync(path.join(ROOT, f)).size / 1024).toFixed(0), 'KB');
