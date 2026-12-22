const B = require('../bunker-logic.js');
const { cards } = require('../bunker-cards.json');
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function game(n, { seed = 1, adult = false } = {}) {
  const S = B.lobby(), uids = Array.from({ length: n }, (_, i) => 'p' + i);
  const g = { S, cards, ctx: { now: 1000, rnd: seeded(seed), offline: new Set(), host: 'p0' } };
  B.syncLobby(S, uids); S.adult = adult;
  g.act = (u, type, a = {}) => B.act(S, u, { type, ...a }, g.ctx);
  g.time = () => { g.ctx.now = S.endsAt; return B.tick(S, g.ctx); };
  g.alive = () => S.order.filter((u) => S.P[u].alive);
  g.cur = () => S.queue[S.qi];
  g.voteAll = (pick) => { for (const u of g.alive()) { const o = B.handView(S, u).voteOptions; if (S.phase === 'vote' && o.length && S.vote.to[u] === undefined) g.act(u, 'vote', { to: o.includes(pick) ? pick : o[0] }); } };
  // Plays on, everyone behaving, until test(S) holds
  g.until = (test) => {
    for (let i = 0; i < 3000; i++) {
      if (test(S)) return S;
      if (S.phase === 'setup') g.act('p0', 'next');
      else if (S.phase === 'turn') { if (!S.speaking) g.act(g.cur(), 'open'); else g.act(g.cur(), 'done'); }
      else if (S.phase === 'vote') g.voteAll(g.alive().at(-1));
      else if (S.phase === 'judge' || S.phase === 'future') S.order.forEach((u) => g.act(u, 'judge', { yes: true }));
      else if (S.phase === 'end') break;
      else g.time();
    }
    throw new Error('never happened, stopped in ' + S.phase + ' round ' + S.round);
  };
  assertNull(B.start(S, Object.fromEntries(uids.map((u) => [u, 'Ad ' + u])), cards, g.ctx));
  return g;
}
function assertNull(x) { if (x !== null) throw new Error(x); }
// Every card id must exist exactly once: in a deck, thrown away, on the table or with a player
function census(S) {
  const all = {}, add = (k, id) => (all[k] = all[k] || []).push(id);
  for (const k in S.decks) { S.decks[k].forEach((i) => add(k, i)); S.gone[k].forEach((i) => add(k, i)); }
  add('Fəlakət', S.disaster); S.bunker.forEach((i) => add('Bunker', i)); S.threats.forEach((i) => add('Təhlükə', i));
  for (const u of S.order) {
    const p = S.P[u];
    Object.entries(p.slots).forEach(([k, s]) => { if (s.card) { if (s.card.k !== k) throw new Error('card in a wrong place'); if (!s.card.healed) add(k, s.card.id); } });
    p.extras.forEach((c) => add(c.k, c.id)); p.sp.forEach((c) => add('Xüsusi', c.id));
  }
  return all;
}
module.exports = { B, cards, game, census, seeded };
