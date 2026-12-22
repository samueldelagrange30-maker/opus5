// Which Pokémon are worth Rank 5: our own evaluation from the game's data (nukoahgnay/pokecatch-sim game-data.json, MIT).
// Each candidate: level 100, Rank 5 (stats ×1.15^5), +20% taste on its best attacking stat, its best damaging move each turn.
// Duel value against one foe = (share of the foe's HP dealt per turn) × (turns it survives the foe's best move, at most 40).
// For each foe the values are divided by the median of all candidates; a mode score is the geometric mean over its foes (×100).
//   Boss = the 76 legendary bosses at Rank 5 · Souterrain = best of the 6 zones (10 guards ×1, wild Pokémon ×0.3, foes Rank 3)
//   Tour = a third of the non-legendary candidates (Rank 3) · Global = (2 Boss + 2 Souterrain + Tour) / 5
import fs from 'node:fs';

export const RANK5_THEMES = ['flooded', 'volcanic', 'crystal', 'dark', 'ancient', 'galleries'];
const COST_BONUS = [1.1, 1.05, 1, 1, 1]; // gem rarity: common, uncommon, rare, legendary, supreme

export function rank5(file, { has = () => true, moveName = (k) => k } = {}) {
  const game = JSON.parse(fs.readFileSync(file, 'utf8'));
  const C = game.config, M = game.moves, CH = game.typeChart;
  const D = new Map(Object.entries(game.pokedex).map(([k, v]) => [+k, v]));
  const EVO = new Set(Object.keys(game.evolutions).map(Number));
  const BLACK = new Set(C.MOVE_BLACKLIST), OV = C.MOVE_POWER_OVERRIDES, SIG = C.SIGNATURE_POWER;
  const eff = (t, defs) => defs.reduce((e, d) => e * (CH[t]?.[d] ?? 1), 1);
  const movesOf = (p) => {
    const out = new Map();
    for (const [lv, k] of p.learnAll || []) {
      const m = M[k];
      if (!m || BLACK.has(k) || m.cat === 'status' || lv > 100) continue;
      const pw = SIG[k] ?? OV[k] ?? m.power;
      if (pw) out.set(k, { k, type: m.type, phys: m.cat === 'phys', pw, acc: Math.min(m.acc || 100, 100) / 100 });
    }
    return [...out.values()];
  };
  const stats = (p, rank, taste = true) => {
    const b = p.stats, r = 1.15 ** rank, s = { hp: (2 * b.hp + 110) * r };
    for (const k of ['atk', 'def', 'spa', 'spd', 'spe']) s[k] = (2 * b[k] + 5) * r;
    if (taste) s[b.atk >= b.spa ? 'atk' : 'spa'] *= 1.2;
    return s;
  };
  const bestHit = (a, sa, ma, d, sd) => {
    let best = 0, key = null;
    for (const m of ma) {
      const A = m.phys ? sa.atk : sa.spa, Df = m.phys ? sd.def : sd.spd;
      const dmg = ((2 * 100 / 5 + 2) * m.pw * A / Df / 50 + 2) * (a.types.includes(m.type) ? 1.5 : 1) * eff(m.type, d.types) * m.acc;
      if (dmg > best) { best = dmg; key = m.k; }
    }
    return [best, key];
  };

  // candidates: final forms and Megas, one per identical form (gender forms…), Arceus and event Pokémon left out
  const seen = new Set();
  const cands = [];
  for (const [id, p] of D) {
    if ((EVO.has(id) && !p.mega) || p.baby || p.unique || id === 493 || (id > 49300 && id < 49400) || !has(id)) continue;
    const ms = movesOf(p);
    const sig = `${p.num}|${p.types}|${Object.values(p.stats)}`;
    if (!ms.length || seen.has(sig)) continue;
    seen.add(sig);
    cands.push({ id, p, ms, st: stats(p, 5) });
  }

  const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  function mode(foes, foeRank) {
    const logs = new Float64Array(cands.length), tops = new Int32Array(cands.length), moves = cands.map(() => new Map());
    let wsum = 0;
    for (const [fid, w] of foes) {
      const f = D.get(fid); if (!f) continue;
      const fs_ = stats(f, foeRank, false), fm = movesOf(f);
      const raw = cands.map((c, i) => {
        const [off, mk] = bestHit(c.p, c.st, c.ms, f, fs_);
        const [hit] = bestHit(f, fs_, fm, c.p, c.st);
        moves[i].set(mk, (moves[i].get(mk) || 0) + w);
        return Math.max(off / fs_.hp, 1e-6) * (hit > 0 ? Math.min(40, c.st.hp / hit) : 40);
      });
      const med = median(raw);
      raw.forEach((v, i) => { logs[i] += w * Math.log(v / med); });
      raw.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 10).forEach(([, i]) => tops[i]++);
      wsum += w;
    }
    return { score: [...logs].map((l) => Math.exp(l / wsum) * 100), tops, moves };
  }

  const B = mode(game.bosses.map((b) => [b.foeId, 1]), 5);
  const themes = RANK5_THEMES.map((k) => game.underground.THEMES.find((t) => t.key === k));
  const U = themes.map((th) => mode([...th.guard.map((g) => [g, 1]), ...th.wild.map((w) => [w, 0.3])], 3).score);
  const T = mode(cands.filter((c) => !c.p.legend && !c.p.mega).filter((_, i) => i % 3 === 0).map((c) => [c.id, 1]), 3).score;

  const rows = cands.map((c, i) => {
    const ug = U.map((s) => s[i]);
    const u = Math.max(...ug), tot = (2 * B.score[i] + 2 * u + T[i]) / 5, btop = B.tops[i];
    const tier = c.p.tier ?? 0;
    // priority for the team core: overall score, a bonus for being top 10 against many bosses, a bonus for cheaper gems,
    // a malus when it is top 10 against no boss at all
    const prio = tot * (1 + 0.015 * Math.min(btop, 20)) * COST_BONUS[tier] * (btop ? 1 : 0.85);
    const mv = [...B.moves[i]].filter(([k]) => k).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => moveName(k));
    return [c.id, c.p.base ?? c.id, tier, (c.p.legend ? 1 : 0) | (c.p.mega ? 2 : 0), Math.round(tot), Math.round(B.score[i]), Math.round(u), Math.round(T[i]), ug.indexOf(u), btop, Math.round(prio), mv];
  }).sort((a, b) => b[4] - a[4]);
  return { version: game.meta?.version, build: game.meta?.build, synced: game.meta?.syncedAt, bosses: game.bosses.length, themes: RANK5_THEMES, rows };
}
