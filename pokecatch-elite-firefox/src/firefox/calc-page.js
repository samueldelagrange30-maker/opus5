// Firefox: the calculator in its own tab. The save comes from the add-on's storage (filled by content.js on the
// game page) and the battles run in a Web Worker, so the page never freezes.
'use strict';
(async () => {
  const api = globalThis.browser ?? globalThis.chrome;
  const getJSON = async (path) => {
    const r = await fetch(path);
    if (!r.ok) throw new Error(`${path} : HTTP ${r.status}`);
    return r.json();
  };

  await PCECalc.start({
    root: document.getElementById('pce-root'),
    mode: 'page',
    async loadAssets() {
      const [bundled, FR, SPR] = await Promise.all([getJSON('data/game-data.json'), getJSON('data/fr.json'), getJSON('data/sprites.json').catch(() => null)]);
      return { bundled, FR, SPR };
    },
    async readSave() {
      const s = await api.storage.local.get(['save', 'savedAt']);
      return s.save ? { raw: s.save, at: s.savedAt } : null;
    },
    storeSave: (raw, at) => api.storage.local.set({ save: raw, savedAt: at, from: 'collée' }),
    // the Pokémon lent by friends, as last seen in the game's "Prêtés par tes amis" tab
    async readLend() {
      const s = await api.storage.local.get(['lend']);
      return s.lend || null;
    },
    onLendChange(cb) {
      api.storage.onChanged.addListener((ch, area) => {
        if (area === 'local' && ch.lend?.newValue) cb(ch.lend.newValue);
      });
    },
    // a fresher save arrives from the game page
    onSaveChange(cb) {
      api.storage.onChanged.addListener((ch, area) => {
        if (area === 'local' && ch.save?.newValue) cb(ch.save.newValue);
      });
    },
    createRunner: () => new Worker('worker.js'),
    version: api.runtime.getManifest().version,
    flavor: 'firefox',
    // the tab's title shows a calculation going on, and when it is done while the tab is in the background
    onActivity(st) {
      const base = 'Calculateur Élite PokeCatch';
      if (st.busy) document.title = `${Math.round(st.pct || 0)} % · ${base}`;
      else document.title = document.hidden ? `✓ Calcul terminé · ${base}` : base;
    },
    // sent to the game's tab, which opens the legendary's "Composer l'équipe" window and places the team
    async applyTeam(job) {
      const r = await api.runtime.sendMessage({ type: 'apply-team', job });
      return r?.ok
        ? 'Équipe envoyée : regarde l’onglet du jeu.'
        : 'Ouvre d’abord le jeu dans un onglet de Firefox (ou recharge-le), puis réessaie.';
    },
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && document.title.startsWith('✓')) document.title = 'Calculateur Élite PokeCatch';
  });
  // the toolbar button or the game's 🧮 button brings this tab to the front
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type !== 'focus-calc') return;
    sendResponse(true);
    api.tabs.getCurrent().then((t) => {
      if (!t) return;
      api.tabs.update(t.id, { active: true });
      api.windows?.update?.(t.windowId, { focused: true });
    });
  });
})();
