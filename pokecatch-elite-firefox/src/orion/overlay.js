// Orion (and the userscript): everything runs on the game page. A 🧮 button (right side, can be dragged) opens the calculator in a full-screen
// panel over the game. The save is read straight from the page (browser storage, key "gachamon-save-v1") and never
// leaves the browser. The battles run in a background Worker when the browser allows it, otherwise on the page
// between short pauses.
// Needs, loaded before: engine.js (PCBossEngine), calc-handler.js (PCECalcHandler), calc-core.js (PCECalc), game-team.js (PCEGameTeam)
// and data.js (__PCE_ASSETS: game data, French names, sprites and styles as text, parsed only on first open).
(() => {
  'use strict';
  if (window.top !== window || document.getElementById('pce-fab')) return;
  const KEY = 'gachamon-save-v1';
  const A = globalThis.__PCE_ASSETS;
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } },
  };

  // ---------- the battles: a Worker if possible, else on the page ----------
  function inPageRunner(deliver) {
    const handle = globalThis.PCECalcHandler(globalThis.PCBossEngine);
    const copy = (m) => (typeof structuredClone === 'function' ? structuredClone(m) : JSON.parse(JSON.stringify(m)));
    // the short delay lets the page draw "Calcul…" before a long simulation starts
    return { post: (m) => setTimeout(() => handle(copy(m), (out) => setTimeout(() => deliver(out), 0)), 20) };
  }
  function createRunner() {
    const r = { onmessage: null, onerror: null, kind: 'page' };
    const deliver = (data) => r.onmessage && r.onmessage({ data });
    const early = []; // messages sent before the Worker answered, replayed on the page if it never does
    let ready = false;
    let target = null;
    let timer = null;
    const usePage = () => {
      if (target && target.page) return;
      clearTimeout(timer);
      try { target && target.worker && target.worker.terminate(); } catch { /* already gone */ }
      target = { page: true, post: inPageRunner(deliver).post };
      r.kind = 'page';
      ready = true;
      for (const m of early.splice(0)) target.post(m);
    };
    try {
      if (!A.worker || typeof Worker !== 'function') throw new Error('no worker');
      const url = URL.createObjectURL(new Blob([A.worker], { type: 'text/javascript' }));
      const worker = new Worker(url);
      worker.onmessage = ({ data }) => {
        if (target.page) return;
        if (!ready) {
          if (data.type === 'error') { usePage(); return; }
          if (data.type === 'ready') { ready = true; clearTimeout(timer); early.length = 0; r.kind = 'worker'; }
        }
        deliver(data);
      };
      worker.onerror = (e) => {
        if (target.page) return;
        if (!ready) usePage(); else if (r.onerror) r.onerror(e);
      };
      target = { worker, post: (m) => worker.postMessage(m) };
      timer = setTimeout(usePage, 10000);
    } catch {
      usePage();
    }
    r.postMessage = (m) => {
      if (!ready) early.push(m);
      target.post(m);
    };
    return r;
  }

  // ---------- the panel ----------
  let panel = null;
  let app = null;
  let opening = null;
  let pasted = null; // a save pasted by hand, when the page has none

  function stopEvents(el) {
    // keys, taps and scrolling inside the panel must not reach the game
    for (const ev of ['keydown', 'keyup', 'keypress', 'input', 'wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'contextmenu']) {
      el.addEventListener(ev, (e) => e.stopPropagation());
    }
  }

  async function openPanel() {
    act.done = false;
    if (panel) {
      panel.style.display = 'block';
      place();
      if (app) app.refresh();
      return;
    }
    if (opening) return;
    opening = (async () => {
      panel = document.createElement('div');
      panel.id = 'pce-panel';
      panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:block;';
      const sh = panel.attachShadow({ mode: 'open' });
      const style = document.createElement('style');
      style.textContent = ':host{all:initial}\n' + A.css;
      const root = document.createElement('div');
      root.style.height = '100%';
      root.innerHTML = '<div class="pce overlay"><p style="padding:20px;font:15px -apple-system,sans-serif">Chargement du calculateur…</p></div>';
      sh.append(style, root);
      stopEvents(panel);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.style.display !== 'none') closePanel(); }, true);
      (document.body || document.documentElement).appendChild(panel);
      place();
      await new Promise((r) => setTimeout(r, 30)); // show "Chargement…" before parsing the data
      app = await globalThis.PCECalc.start({
        root,
        mode: 'overlay',
        async loadAssets() {
          return { bundled: JSON.parse(A.game), FR: JSON.parse(A.fr), SPR: A.spr ? JSON.parse(A.spr) : null };
        },
        async readSave() {
          const raw = ls.get(KEY);
          if (raw) return { raw, at: Date.now() };
          return pasted;
        },
        storeSave(raw, at) { pasted = { raw, at }; },
        // the Pokémon lent by friends, read on this page (game-team.js, PCELend)
        readLend() { return ls.get('pce-lend'); },
        onLendChange(cb) { document.addEventListener('pce-lend', () => cb(ls.get('pce-lend'))); },
        createRunner,
        version: A.version,
        flavor: A.flavor,
        onActivity,
        onClose: closePanel,
        // the panel closes and the team is placed on the game page, in the legendary's "Composer l'équipe" window
        applyTeam(job) {
          closePanel();
          globalThis.PCEGameTeam.start(job);
          return null;
        },
      });
      // where the 🧮 button sits on the game page
      const set = document.createElement('section');
      set.className = 'card small';
      set.innerHTML = `<b>Bouton 🧮 sur le jeu</b> <span class="muted">· tu peux aussi le faire glisser avec le doigt</span>
        <div class="row"><button type="button" data-fab="left">À gauche</button><button type="button" data-fab="right">À droite</button>
        <button type="button" class="ghost" data-fab="reset">Remettre à sa place</button></div>`;
      set.addEventListener('click', (e) => {
        const b = e.target.closest('[data-fab]');
        if (b) setFab(b.dataset.fab);
      });
      const main = root.querySelector('.pce-main');
      if (main) main.insertBefore(set, root.querySelector('#foot'));
    })();
    try { await opening; } finally { opening = null; }
  }

  function closePanel() {
    if (panel) panel.style.display = 'none';
    place();
  }

  // ---------- a calculation going on while the panel is closed ----------
  // The battles go on when the panel is closed (it is only hidden): the 🧮 button then shows how far they are, and
  // ✓ with "Calcul terminé" when they are done. iPhone browsers pause a page that is not on screen, so the
  // calculation waits while another app is open.
  const act = { busy: false, pct: 0, done: false };
  function onActivity(st) {
    const hidden = !panel || panel.style.display === 'none';
    if (st.busy) { act.busy = true; act.pct = st.pct || 0; act.done = false; } else if (act.busy) { act.busy = false; act.done = hidden; }
    paintFab();
  }

  // ---------- the 🧮 button ----------
  // On the right, half-way down by default, out of the game's menu bar. It can be dragged anywhere with a finger
  // (or the mouse); a short tap opens the calculator. The place is kept on this device.
  const DEFAULT_POS = { side: 'right', top: 0.55 };
  const fab = document.createElement('div');
  fab.id = 'pce-fab';
  const pos = (() => { try { return JSON.parse(ls.get('pce-fab2')) || {}; } catch { return {}; } })();
  let side = pos.side === 'left' ? 'left' : DEFAULT_POS.side;
  let top = typeof pos.top === 'number' ? pos.top : DEFAULT_POS.top;
  let dragging = false;
  const place = () => {
    const t = Math.min(0.94, Math.max(0.04, top));
    fab.style.cssText = `position:fixed;z-index:2147483646;top:calc(${(t * 100).toFixed(2)}vh - 20px);${side}:6px;display:${panel && panel.style.display !== 'none' ? 'none' : 'block'};`;
    if (typeof paintFab === 'function') paintFab();
  };
  const savePos = () => ls.set('pce-fab2', JSON.stringify({ side, top }));
  function setFab(where) {
    if (where === 'reset') ({ side, top } = DEFAULT_POS);
    else side = where;
    place();
    savePos();
  }
  const fr = fab.attachShadow({ mode: 'open' });
  fr.innerHTML = `<style>:host{all:initial}
    button{display:block;width:40px;height:40px;border-radius:12px;border:0;background:rgba(43,89,195,.9);color:#fff;font-size:20px;line-height:40px;
      padding:0;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.35);opacity:.85;touch-action:none;-webkit-user-select:none;user-select:none;
      -webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
    button:hover,button.drag{opacity:1;background:#2b59c3}
    button.drag{transform:scale(1.12);box-shadow:0 6px 18px rgba(0,0,0,.45)}
    button.run{font:700 12px -apple-system,system-ui,sans-serif;opacity:1;background:conic-gradient(#2fbf71 var(--p,0%),rgba(43,89,195,.95) 0)}
    button.done{opacity:1;background:#1f9d55;animation:pce-pulse 1.2s ease-in-out 3}
    @keyframes pce-pulse{50%{transform:scale(1.15)}}
    .tip{position:absolute;top:44px;white-space:nowrap;font:600 12px -apple-system,system-ui,sans-serif;background:#1f9d55;color:#fff;border-radius:8px;
      padding:4px 8px;box-shadow:0 3px 10px rgba(0,0,0,.3);pointer-events:none}
    .tip[hidden]{display:none}</style>
    <button type="button" aria-label="Calculateur Élite" title="Calculateur Élite : meilleure équipe avec ta boîte (fais-moi glisser pour me déplacer)">🧮</button>
    <span class="tip" hidden>Calcul terminé ✓</span>`;
  const btn = fr.querySelector('button');
  const tipEl = fr.querySelector('.tip');
  let tipTimer = null;
  function paintFab() {
    const hidden = !panel || panel.style.display === 'none';
    const run = act.busy && hidden;
    const done = act.done && hidden && !act.busy;
    btn.classList.toggle('run', run);
    btn.classList.toggle('done', done);
    btn.style.setProperty('--p', `${Math.max(3, Math.min(100, act.pct)).toFixed(0)}%`);
    btn.textContent = run ? `${Math.round(act.pct)}%` : done ? '✓' : '🧮';
    btn.title = run ? 'Calcul en cours : touche pour voir' : done ? 'Calcul terminé : touche pour voir le résultat' : 'Calculateur Élite : meilleure équipe avec ta boîte (fais-moi glisser pour me déplacer)';
    const showTip = done && tipEl.hidden;
    tipEl.hidden = !done;
    tipEl.style.cssText = side === 'left' ? 'left:0' : 'right:0';
    if (showTip) { clearTimeout(tipTimer); tipTimer = setTimeout(() => { tipEl.hidden = true; }, 10000); }
  }
  let drag = null;
  const startDrag = (x, y) => { drag = { x, y, moved: false }; };
  const moveDrag = (x, y) => {
    if (!drag) return false;
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 8) return false;
    drag.moved = true;
    dragging = true;
    btn.classList.add('drag');
    top = y / window.innerHeight;
    side = x < window.innerWidth / 2 ? 'left' : 'right';
    place();
    return true;
  };
  const endDrag = () => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    dragging = false;
    btn.classList.remove('drag');
    if (moved) savePos(); else openPanel();
  };
  // fingers: touch events, which iPhone browsers handle most reliably
  btn.addEventListener('touchstart', (e) => { e.stopPropagation(); const t = e.changedTouches[0]; startDrag(t.clientX, t.clientY); }, { passive: true });
  btn.addEventListener('touchmove', (e) => {
    e.stopPropagation();
    const t = e.changedTouches[0];
    if (moveDrag(t.clientX, t.clientY) || drag) e.preventDefault(); // the page must not scroll while the button moves
  }, { passive: false });
  btn.addEventListener('touchend', (e) => { e.stopPropagation(); e.preventDefault(); endDrag(); }, { passive: false });
  btn.addEventListener('touchcancel', () => { drag = null; dragging = false; btn.classList.remove('drag'); });
  // mouse
  btn.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
    const mm = (ev) => moveDrag(ev.clientX, ev.clientY);
    const mu = () => {
      window.removeEventListener('mousemove', mm, true);
      window.removeEventListener('mouseup', mu, true);
      endDrag();
    };
    window.addEventListener('mousemove', mm, true);
    window.addEventListener('mouseup', mu, true);
  });
  btn.addEventListener('click', (e) => e.stopPropagation());
  btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openPanel(); } });
  window.addEventListener('resize', () => { if (!dragging) place(); });
  place();
  (document.body || document.documentElement).appendChild(fab);
})();
