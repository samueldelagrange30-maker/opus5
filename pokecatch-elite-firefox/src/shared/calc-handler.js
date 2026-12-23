// The heavy work (team search, battle simulations, per-Pokémon scores) with the pokecatch-sim battle engine (MIT).
// Shared by the Web Worker of the Firefox page and by the in-page runner of the Orion / userscript version.
// PCECalcHandler(EngineModule) returns handle(message, post): post() sends the answer(s) back.
'use strict';
globalThis.PCECalcHandler = function (EngineModule) {
  let engine = null;
  let DATA = null;
  const cancelled = new Set();
  const bossOf = (key) => DATA.bosses.find((b) => b.key === key);

  // Which Pokémon to level up or rank up first against this boss (m.pool, m.tier, m.cap level cap, m.rankMax, m.team the
  // best team when known). Each upgrade is measured on the best team, battle by battle: battle i of the upgraded team
  // uses the same random draws as battle i of the team without the upgrade (one seed per battle), so the gap comes
  // from the upgrade and not from luck, and its error margin can be computed from the pairs.
  // A Pokémon outside the team is tried in each place of the team; its gain is counted against the same team with
  // the Pokémon as it is now in that place, or the team itself if that is better.
  async function upgrades(m, boss, post) {
    const tier = m.tier;
    const stop = () => cancelled.has(m.id);
    const say = (pct, text) => post({ type: 'progress', id: m.id, pct, text });
    const breathe = () => new Promise((r) => setTimeout(r, 0));
    const N = m.runs || 1000;
    const SEED = 515131;
    // N battles, one seed each: wins (0/1) and the boss's HP left (0 to 1, 0 when won)
    async function battles(team) {
      const won = new Uint8Array(N);
      const hp = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        const r = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 1, seed: SEED + i * 7919, meter: false });
        won[i] = r.wins;
        hp[i] = r.wins ? 0 : r.avgLossBossHpPct || 0;
        if (i % 100 === 99) { await breathe(); if (stop()) return null; }
      }
      return { won, hp };
    }
    const mean = (a) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i]; return t / a.length; };
    const view = (b) => ({ winRate: mean(b.won), hpLeft: mean(b.hp) });
    // paired difference b - a: its mean and its standard error
    function paired(a, b, key) {
      let t = 0, t2 = 0;
      for (let i = 0; i < N; i++) { const d = b[key][i] - a[key][i]; t += d; t2 += d * d; }
      const mu = t / N;
      return { d: mu, se: Math.sqrt(Math.max(0, t2 / N - mu * mu) / N) };
    }
    const better = (a, b) => a.winRate - b.winRate || b.hpLeft - a.hpLeft; // > 0: a is better
    const quick = (team) => { const s = engine.simulateTeam(team, boss, { eliteTier: tier, runs: 150, seed: SEED + 7, meter: false }); return { winRate: s.winRate, hpLeft: s.winRate >= 1 ? 0 : s.avgLossBossHpPct || 0 }; };

    let team = m.team && m.team.length ? m.team : null;
    let searchShare = 0;
    if (!team) {
      searchShare = 40;
      say(1, 'Recherche de ta meilleure équipe…');
      const res = await engine.findBestTeamsAsync(m.pool, boss, {
        eliteTier: tier, fastRuns: 40, midRuns: 120, verifyRuns: 400, topK: 1,
        isCancelled: stop,
        onProgress: (pct) => say(pct * searchShare / 100, 'Recherche de ta meilleure équipe…'),
      });
      if (stop()) return null;
      team = res[0] && res[0].mons;
      if (!team) throw new Error('aucune équipe possible avec ta boîte');
    }
    const ups = (x) => {
      const out = [];
      if ((x.level ?? 100) < m.cap) out.push({ kind: 'level', from: x.level, to: m.cap, mon: { ...x, level: m.cap } });
      const r = engine.rankOf(x);
      if (r < m.rankMax) out.push({ kind: 'rank', from: r, to: r + 1, mon: { ...x, rank: r + 1 } });
      return out;
    };
    const swap = (t, i, mon) => t.map((y, j) => (j === i ? mon : y));

    say(searchShare + 2, 'Combats de ton équipe actuelle…');
    const base = await battles(team);
    if (!base) return null;

    // the work: every upgrade of a team member, then the most promising Pokémon outside the team
    const jobs = [];
    team.forEach((x, i) => ups(x).forEach((u) => jobs.push({ x, u, slot: i })));
    const inTeam = new Set(team.map((x) => x.uid));
    const outside = [];
    for (let i = 0; i < m.pool.length; i++) {
      const x = m.pool[i];
      if (inTeam.has(x.uid)) continue;
      const list = ups(x);
      if (!list.length) continue;
      const s0 = engine.scoreMonAgainstBoss(x, boss, { eliteTier: tier }).totalScore;
      for (const u of list) {
        const s1 = engine.scoreMonAgainstBoss(u.mon, boss, { eliteTier: tier }).totalScore;
        if (s1 > s0 * 1.005) outside.push({ x, u, s1 });
      }
      if (i % 20 === 19) { await breathe(); if (stop()) return null; }
    }
    outside.sort((a, b) => b.s1 - a.s1);
    for (const o of outside.slice(0, m.outside || 10)) jobs.push({ x: o.x, u: o.u, slot: -1 });

    const found = [];
    for (let k = 0; k < jobs.length; k++) {
      if (stop()) return null;
      const { x, u, slot } = jobs[k];
      say(searchShare + 6 + (k / jobs.length) * (94 - searchShare - 6), `Essai ${k + 1} sur ${jobs.length}…`);
      await breathe();
      let at = slot;
      let ref = base;
      let plainGain = null; // the Pokémon outside the team already does better than the one it replaces, as it is
      if (at < 0) {
        // the best place for the upgraded Pokémon (quick battles), then the same place without the upgrade
        let bestQ = null;
        for (let i = 0; i < team.length; i++) {
          const t = swap(team, i, u.mon);
          if (!engine.validateTeam(t, tier).ok) continue;
          const q = quick(t);
          if (!bestQ || better(q, bestQ) > 0) { bestQ = q; at = i; }
        }
        if (at < 0) continue; // it cannot join this team (Élite rules)
        const plain = await battles(swap(team, at, x));
        if (!plain) return null;
        if (better(view(plain), view(base)) > 0) {
          ref = plain;
          const pw = paired(base, plain, 'won');
          const ph = paired(base, plain, 'hp');
          plainGain = { dWin: pw.d, seWin: pw.se, dHp: -ph.d, seHp: ph.se };
        }
      }
      const now = await battles(swap(team, at, u.mon));
      if (!now) return null;
      const w = paired(ref, now, 'won');
      const h = paired(ref, now, 'hp');
      found.push({
        uid: x.uid, id: x.id, kind: u.kind, from: u.from, to: u.to, inTeam: slot >= 0,
        replaces: slot >= 0 ? null : team[at].uid,
        before: view(ref), after: view(now), plainGain,
        dWin: w.d, seWin: w.se, dHp: -h.d, seHp: h.se,
      });
    }
    found.sort((a, b) => (b.dWin - a.dWin) || (b.dHp - a.dHp));
    say(100, 'Terminé');
    return { team, base: view(base), runs: N, list: found, tried: jobs.length };
  }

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

      if (m.type === 'upgrades') {
        post({ type: 'upgrades', id: m.id, result: await upgrades(m, boss, post) });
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
