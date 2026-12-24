// Runs on the game page: copies the game's save (browser storage of the page, key "gachamon-save-v1")
// into the add-on's own storage, adds a small 🧮 button that opens the calculator, and puts in the game the teams
// sent from the calculator (game-team.js).
// The save never leaves the browser.
(() => {
  'use strict';
  if (window.top !== window || document.getElementById('pce-host')) return;
  const api = globalThis.browser ?? globalThis.chrome;
  const KEY = 'gachamon-save-v1';
  let last = '';

  // the friends' Pokémon read on the game page (game-team.js, PCELend), copied the same way
  let lastLend = '';
  async function syncLend() {
    let lend = null;
    try { lend = localStorage.getItem('pce-lend'); } catch { /* storage blocked */ }
    if (!lend || lend === lastLend) return;
    try { await api.storage.local.set({ lend }); lastLend = lend; } catch { /* retried at the next sync */ }
  }
  document.addEventListener('pce-lend', syncLend);

  async function sync() {
    syncLend();
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    if (!raw) return false;
    if (raw === last) return true;
    try {
      await api.storage.local.set({ save: raw, savedAt: Date.now(), from: location.host });
      last = raw;
      return true;
    } catch {
      return false;
    }
  }

  const host = document.createElement('div');
  host.id = 'pce-host';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    button{position:fixed;left:10px;bottom:10px;z-index:2147483646;width:40px;height:40px;border-radius:12px;border:0;
      background:rgba(43,89,195,.92);color:#fff;font-size:21px;line-height:40px;padding:0;cursor:pointer;
      box-shadow:0 4px 14px rgba(0,0,0,.35)}
    button:hover{background:#2b59c3}
    .tip{position:fixed;left:58px;bottom:16px;z-index:2147483646;background:#1d2433;color:#fff;border-radius:8px;
      padding:5px 9px;font:13px -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;display:none}
    button:hover + .tip{display:block}
  </style><button type="button" aria-label="Calculateur Élite">🧮</button><span class="tip">Calculateur Élite : meilleure équipe avec ta boîte</span>`;
  root.querySelector('button').addEventListener('click', async () => {
    const ok = await sync();
    if (!ok) {
      alert('Calculateur Élite : la sauvegarde du jeu est introuvable sur cette page. Lance une partie, attends quelques secondes, puis réessaie.');
      return;
    }
    api.runtime.sendMessage({ type: 'open-calc' });
  });
  (document.body || document.documentElement).appendChild(host);

  // keep the copy fresh while playing
  setTimeout(sync, 4000);
  setInterval(sync, 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sync(); else api.runtime.sendMessage({ type: 'game-here' }).catch(() => {});
  });

  // a team chosen in the calculator, to put in the game (game-team.js)
  api.runtime.sendMessage({ type: 'game-here' }).catch(() => {});
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type !== 'apply-team') return undefined;
    globalThis.PCEGameTeam.start(msg.job);
    sendResponse({ ok: true });
    return undefined;
  });
})();
