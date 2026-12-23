// Heavy work off the page: team search, battle simulations and per-Pokémon scores,
// with the pokecatch-sim battle engine (engine.js, MIT licence).
'use strict';
importScripts('engine.js');

let engine = null;
let DATA = null;
const cancelled = new Set();
const bossOf = (key) => DATA.bosses.find((b) => b.key === key);

self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'init') {
      DATA = m.data;
      engine = self.PCBossEngine.createEngine(DATA);
      self.postMessage({ type: 'ready', id: m.id });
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
      const out = m.pool.map((mon) => {
        const s = engine.scoreMonAgainstBoss(mon, boss, { eliteTier: m.tier });
        return [mon.uid, s.totalScore, s.survivalTurns, s.bestMoveKey];
      });
      self.postMessage({ type: 'score', id: m.id, out });
      return;
    }

    if (m.type === 'search') {
      const results = await engine.findBestTeamsAsync(m.pool, boss, {
        eliteTier: m.tier,
        fastRuns: 40,
        midRuns: 120,
        verifyRuns: 600,
        topK: 3,
        isCancelled: () => cancelled.has(m.id),
        onProgress: (pct, text) => {
          const best = /([\d.]+)%/.exec(text || '');
          self.postMessage({ type: 'progress', id: m.id, pct, best: best ? +best[1] : null });
        },
      });
      self.postMessage({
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
      self.postMessage({ type: 'simulate', id: m.id, stats, valid });
      return;
    }
  } catch (e) {
    self.postMessage({ type: 'error', id: m.id, error: String((e && e.message) || e) });
  }
};
