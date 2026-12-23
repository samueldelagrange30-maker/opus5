// Orion (and the userscript): everything runs on the game page. A 🧮 button opens the calculator in a full-screen
// panel over the game. The save is read straight from the page (browser storage, key "gachamon-save-v1") and never
// leaves the browser. The battles run in a background Worker when the browser allows it, otherwise on the page
// between short pauses.
// Needs, loaded before: engine.js (PCBossEngine), calc-handler.js (PCECalcHandler), calc-core.js (PCECalc)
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
    if (panel) {
      panel.style.display = 'block';
      fab.style.display = 'none';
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
      fab.style.display = 'none';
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
        createRunner,
        onClose: closePanel,
      });
    })();
    try { await opening; } finally { opening = null; }
  }

  function closePanel() {
    if (panel) panel.style.display = 'none';
    fab.style.display = '';
  }

  // ---------- the 🧮 button (can be dragged up and down, and to the other side) ----------
  const fab = document.createElement('div');
  fab.id = 'pce-fab';
  const pos = (() => { try { return JSON.parse(ls.get('pce-fab')) || {}; } catch { return {}; } })();
  let side = pos.side === 'right' ? 'right' : 'left';
  let top = typeof pos.top === 'number' ? pos.top : 0.86;
  const place = () => {
    const t = Math.min(0.94, Math.max(0.04, top));
    fab.style.cssText = `position:fixed;z-index:2147483646;top:calc(${(t * 100).toFixed(2)}vh - 22px);${side}:10px;`;
  };
  place();
  const fr = fab.attachShadow({ mode: 'open' });
  fr.innerHTML = `<style>:host{all:initial}
    button{width:44px;height:44px;border-radius:13px;border:0;background:rgba(43,89,195,.92);color:#fff;font-size:22px;line-height:44px;
      padding:0;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
    button:hover{background:#2b59c3}</style>
    <button type="button" aria-label="Calculateur Élite" title="Calculateur Élite : meilleure équipe avec ta boîte">🧮</button>`;
  const btn = fr.querySelector('button');
  let drag = null;
  btn.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: false };
    try { btn.setPointerCapture(e.pointerId); } catch { /* old browser */ }
    e.stopPropagation();
  });
  btn.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.moved = true;
    top = e.clientY / window.innerHeight;
    side = e.clientX < window.innerWidth / 2 ? 'left' : 'right';
    place();
    e.preventDefault();
  });
  const endDrag = (e) => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    e.stopPropagation();
    if (moved) { ls.set('pce-fab', JSON.stringify({ side, top })); return; }
    if (e.type === 'pointerup') openPanel();
  };
  btn.addEventListener('pointerup', endDrag);
  btn.addEventListener('pointercancel', endDrag);
  btn.addEventListener('click', (e) => e.stopPropagation());
  (document.body || document.documentElement).appendChild(fab);
})();
