// The heavy work (team search, battle simulations, per-Pokémon scores) with the pokecatch-sim battle engine (MIT).
// Shared by the Web Worker of the Firefox page and by the in-page runner of the Orion / userscript version.
// PCECalcHandler(EngineModule) returns handle(message, post): post() sends the answer(s) back.
'use strict';
globalThis.PCECalcHandler = function (EngineModule) {
  let engine = null;
  let DATA = null;
  const cancelled = new Set();
  const bossOf = (key) => DATA.bosses.find((b) => b.key === key);

  return async function handle(m, post) {
    try {
      if (m.type === 'init') {
        DATA = m.data;
        engine = EngineModule.createEngine(DATA);
        post({ type: 'ready', id: m.id });
        return;
      }
      if (m.type === 'save') {
        engine.setShinyDexSave(m.raw || null);
        return;
      }
      if (m.type === 'cancel') {
        cancelled.add(m.target);
        return;
      }
      const boss = bossOf(m.boss);
      if (!boss) throw new Error('boss inconnu : ' + m.boss);

      if (m.type === 'score') {
        // quick estimate of each Pokémon alone against the boss (used to sort the box)
        // in small batches, so that the page stays responsive when this runs on the game page
        const out = [];
        for (let i = 0; i < m.pool.length; i++) {
          const mon = m.pool[i];
          const s = engine.scoreMonAgainstBoss(mon, boss, { eliteTier: m.tier });
          out.push([mon.uid, s.totalScore, s.survivalTurns, s.bestMoveKey]);
          if (i % 20 === 19) await new Promise((r) => setTimeout(r, 0));
        }
        post({ type: 'score', id: m.id, out });
        return;
      }

      if (m.type === 'search') {
        // full search by default; a quicker one (m.opts) when every legendary is computed in a row
        const o = m.opts || {};
        const results = await engine.findBestTeamsAsync(m.pool, boss, {
          eliteTier: m.tier,
          fastRuns: o.fastRuns || 40,
          midRuns: o.midRuns || 120,
          verifyRuns: o.verifyRuns || 600,
          topK: o.topK || 3,
          isCancelled: () => cancelled.has(m.id),
          onProgress: (pct, text) => {
            const best = /([\d.]+)%/.exec(text || '');
            post({ type: 'progress', id: m.id, pct, best: best ? +best[1] : null });
          },
        });
        post({
          type: 'search',
          id: m.id,
          results: cancelled.has(m.id) ? null : results.map((r) => ({ mons: r.mons, stats: r.stats, banTips: r.banTips || [] })),
        });
        cancelled.delete(m.id);
        return;
      }

      if (m.type === 'simulate') {
        const valid = engine.validateTeam(m.team, m.tier);
        const stats = engine.simulateTeam(m.team, boss, { eliteTier: m.tier, runs: m.runs || 1000, seed: m.seed || 99173, meter: true });
        post({ type: 'simulate', id: m.id, stats, valid });
      }
    } catch (e) {
      post({ type: 'error', id: m.id, error: String((e && e.message) || e) });
    }
  };
};
