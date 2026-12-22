const test = require('node:test'), assert = require('node:assert');
const { B, game, census, seeded } = require('./helpers.js');
const { CARDS } = B.specials;

// Puts `id` into the hand of `u` (swapping it with wherever it is now)
function give(S, u, id, i = 0) {
  const mine = S.P[u].sp[i], old = mine.id;
  if (old === id) return;
  const holder = S.order.map((x) => S.P[x].sp).flat().find((c) => c.id === id);
  if (holder) holder.id = old; else { const d = S.decks['Xüsusi'], j = d.indexOf(id); if (j >= 0) d[j] = old; }
  mine.id = id;
}
// A game stopped in `me`'s own turn of the given round, the card in hand
function turn(id, { n = 8, round = 8, seed = 3 } = {}) {
  const g = game(n, { seed, adult: id > 45 });
  g.until((S) => S.phase === 'turn' && S.round === round); g.act(g.cur(), 'open');
  g.me = g.cur(); g.all = g.alive(); g.o = g.all.filter((u) => u !== g.me); give(g.S, g.me, id);
  g.use = (...args) => g.act(g.me, 'use', { id, args });
  g.card = (u, k) => g.S.P[u].slots[k].card;
  return g;
}
function phase(id, ph, { n = 8, me } = {}) {
  const g = game(n, { seed: 5, adult: id > 45 }); g.until((S) => S.phase === ph);
  g.me = me || g.alive()[0]; g.o = g.alive().filter((u) => u !== g.me); give(g.S, g.me, id);
  g.use = (...args) => g.act(g.me, 'use', { id, args });
  return g;
}
const ring = (g) => g.S.order.filter((u) => g.S.P[u].alive);

test('every card 1–47 has rules', () => { for (let i = 1; i <= 47; i++) assert.ok(CARDS[i], 'card ' + i); });

test('printed starting rounds', () => {
  const from = { 2: 3, 3: 6, 4: 4, 5: 5, 6: 2, 7: 8, 8: 7, 10: 3, 11: 6, 12: 4, 13: 6, 14: 3, 15: 3, 26: 5, 29: 2, 32: 6, 35: 4 };
  for (const [id, r] of Object.entries(from)) assert.equal(CARDS[id].from, r, 'card ' + id);
  const g = turn(4, { round: 3 }); assert.equal(g.use(g.o[0]), '4-cü raunddan işlənir');
});
test('general limits: round 1, one a round, once a game, own turn only', () => {
  const a = turn(36, { round: 1 }); assert.equal(a.use(), '1-ci raundda olmaz');
  const g = turn(36, { round: 2 }); give(g.S, g.me, 24, 1);
  give(g.S, g.o[0], 9); assert.equal(g.act(g.o[0], 'use', { id: 9, args: [] }), 'Yalnız öz növbəndə');
  assert.equal(g.use(), null); assert.equal(g.act(g.me, 'use', { id: 24, args: [] }), 'Bu raundda artıq kart işlətmisən');
  assert.equal(g.use(), 'İşlənib'); assert.equal(g.act(g.me, 'use', { id: 99, args: [] }), 'Belə kart yoxdur');
});
[['Peşə', 1], ['Sağlamlıq', 2], ['Baqaj', 3], ['Hobbi', 4], ['Fobiya', 5], ['Biologiya', 6], ['Fakt', 7], ['Xarakter', 8]].forEach(([k, id]) => test(`${id}: swap ${k}`, () => {
  const g = turn(id), u = g.o[0], a = g.card(g.me, k), b = g.card(u, k);
  assert.equal(g.use('nobody'), 'Bu seçim artıq mümkün deyil'); assert.equal(g.use(u), null);
  assert.deepEqual(g.card(g.me, k), b); assert.deepEqual(g.card(u, k), a);
}));
test('a swap never opens what the other player has not opened yet', () => {
  const g = turn(7), later = g.S.queue[g.S.qi + 1]; g.use(later);
  assert.equal(g.S.P[later].slots['Fakt'].open, false); assert.deepEqual(B.publicView(g.S).players[later].slots['Fakt'], { open: false });
});
[['Peşə', 9], ['Sağlamlıq', 10], ['Baqaj', 11], ['Hobbi', 12]].forEach(([k, id]) => test(`${id}: new ${k}`, () => {
  const g = turn(id), a = g.card(g.me, k); g.use(); assert.notEqual(g.card(g.me, k).id, a.id); assert.ok(g.S.gone[k].includes(a.id));
}));
[['Baqaj', 13, 1], ['Sağlamlıq', 14, -1]].forEach(([k, id, dir]) => test(`${id}: carousel ${k}`, () => {
  const g = turn(id), r = ring(g), before = r.map((u) => g.card(u, k)); g.use();
  r.forEach((u, i) => assert.deepEqual(g.card(r[(i + dir + r.length) % r.length], k), before[i]));
}));
test('15: cured', () => { const g = turn(15), u = g.o[0]; g.use(u); assert.equal(g.card(u, 'Sağlamlıq').healed, true); });
test('16: immunity', () => {
  const g = phase(16, 'prevote'); g.use(); g.time(); assert.ok(!g.S.vote.cands.includes(g.me));
  g.voteAll(g.me); g.time(); assert.notEqual(g.S.out && g.S.out.uid, g.me);
});
test('17: double vote', () => { const g = phase(17, 'prevote'); g.use(); g.time(); g.voteAll(g.o[0]); const t = B.tally(g.S); assert.equal(t.list.find((x) => x.from === g.me).w, 2); });
test('18: vote cancelled', () => { const g = phase(18, 'prevote'); g.use(g.o[1]); g.time(); g.voteAll(g.o[0]); assert.equal(B.tally(g.S).list.find((x) => x.from === g.o[1]).w, 0); });
test('19: veto', () => { const g = phase(19, 'reveal'), c = g.S.vote.cands; g.use(); assert.equal(g.S.phase, 'vote'); assert.deepEqual(g.S.vote.cands, c); assert.deepEqual(g.S.vote.to, {}); });
test('20: revenge', () => {
  const g = game(8, { seed: 5 }); g.until((S) => S.phase === 'out'); const me = g.S.out.uid, u = g.alive()[0], n = g.alive().length;
  g.S.P[me].spRound = 0; give(g.S, me, 20); assert.equal(g.act(me, 'use', { id: 20, args: [u] }), null);
  assert.equal(g.alive().length, n - 1); assert.deepEqual(g.S.out.also, [u]);
  const h = game(4); h.until((S) => S.phase === 'out' && S.round === 8); h.alive().slice(1).forEach((x) => { h.S.P[x].alive = false; });
  give(h.S, h.S.out.uid, 20); assert.equal(h.act(h.S.out.uid, 'use', { id: 20, args: [h.alive()[0]] }), 'Bunkerdə heç kim qalmaz');
});
test('21: expose', () => {
  const g = turn(21), u = g.o[0]; g.use(u); assert.equal(g.S.ask, u); const id = g.S.P[u].sp[1].id;
  g.act(u, 'show', { id }); assert.ok(g.S.P[u].sp[1].shown); assert.ok(B.publicView(g.S).players[u].sp.some((c) => c.id === id));
  const h = turn(21); h.use(h.o[0]); h.act(h.me, 'done'); assert.equal(h.S.P[h.o[0]].sp.filter((c) => c.shown).length, 1);
});
test('22: scouting is private', () => { const g = turn(22), u = g.o[0]; g.use(u); assert.deepEqual(B.handView(g.S, g.me).notes[0].cards.map((c) => c.id), g.S.P[u].sp.map((c) => c.id)); });
test('23, 24, 43: bunker cards', () => {
  const g = turn(23), id = g.S.bunker[2]; g.use(id); assert.equal(g.S.bunker.length, 5); assert.ok(!g.S.bunker.includes(id));
  const h = turn(24); h.use(); assert.equal(h.S.bunker.length, 6);
  const m = turn(43); const bad = [16, 17, 18, 20, 34, 35, 57].find((x) => !m.S.bunker.includes(x)); const d = m.S.decks.Bunker, j = d.indexOf(bad);
  if (j >= 0) { [d[j], m.S.bunker[0]] = [m.S.bunker[0], bad]; } assert.equal(m.use(bad), null); assert.ok(!m.S.bunker.includes(bad)); assert.equal(m.S.bunker.length, 4);
});
test('25, 45: seats', () => {
  const g = turn(25), s = g.S.seats; g.use(); assert.equal(g.S.seats, s + 1); g.until((S) => S.phase === 'end'); assert.equal(g.alive().length, s + 1);
  const h = turn(45); h.use(); h.until((S) => S.phase === 'end'); assert.equal(h.alive().length, 3);
  const l = turn(45); l.S.seats = 1; assert.equal(l.use(), 'Bunkerdə cəmi 1 yer qalıb');
});
test('26: phobia gone; then swapping it is refused', () => { const g = turn(26); g.use(); assert.equal(g.card(g.me, 'Fobiya'), null); give(g.S, g.me, 5, 1); assert.ok(g.act(g.me, 'use', { id: 5, args: [g.o[0]] })); g.S.P[g.me].spRound = 0; assert.equal(g.act(g.me, 'use', { id: 5, args: [g.o[0]] }), 'Səndə Fobiya kartı yoxdur'); });
test('27, 28: extra cards', () => { const g = turn(27); g.use(g.o[0]); assert.equal(g.S.P[g.o[0]].extras[0].k, 'Fakt'); const h = turn(28); h.use(h.o[0]); assert.equal(h.S.P[h.o[0]].extras[0].k, 'Fobiya'); });
test('29, 34: age and experience', () => { const g = turn(29); g.use(); assert.equal(g.card(g.me, 'Biologiya').plus, -15); const h = turn(34); h.use(); assert.equal(h.card(h.me, 'Peşə').plus, 10); });
test('30: return adds one more vote', () => {
  const g = turn(30, { round: 7 }), back = g.S.order.find((u) => !g.S.P[u].alive); delete g.S.P[back].slots['Hobbi']; let outs = 0, was = 'turn';
  g.S.P[back].slots['Hobbi'] = undefined; delete g.S.P[back].slots['Hobbi'];
  g.use(back); assert.ok(g.S.P[back].alive); assert.equal(Object.keys(g.S.P[back].slots).length, 7); assert.equal(g.S.P[back].slots['Hobbi'].open, true); assert.equal(g.S.P[back].slots['Xarakter'].open, false);
  assert.equal(g.S.queue.at(-1), back);
  g.until((S) => { if (S.phase === 'out' && was !== 'out') outs++; was = S.phase; return S.round === 8; }); assert.equal(outs, 2);
});
test('31: votes moved', () => {
  const g = game(8, { seed: 5 }); g.until((S) => S.phase === 'vote'); const me = g.alive()[2]; give(g.S, me, 31); g.voteAll(me); const n = B.tally(g.S).sum[me], to = g.alive()[0], had = B.tally(g.S).sum[to];
  assert.equal(g.act(me, 'use', { id: 31, args: [to] }), null); assert.equal(B.tally(g.S).sum[me], 0); assert.equal(B.tally(g.S).sum[to], had + n);
});
test('32: theft', () => { const g = turn(32), u = g.o[0], c = g.card(u, 'Baqaj'); g.use(u); assert.equal(g.card(u, 'Baqaj'), null); assert.deepEqual(g.S.P[g.me].extras[0], c); });
test('33: silence', () => { const g = turn(33, { round: 2 }), u = g.S.queue[g.S.qi + 1]; assert.equal(g.use(g.S.queue[0] === g.me ? 'x' : g.S.queue[0]), 'Bu seçim artıq mümkün deyil'); g.use(u); g.act(g.me, 'done'); g.act(u, 'open'); assert.equal(g.S.endsAt - g.ctx.now, 8000); });
test('35: hobbies reshuffled, none lost', () => { const g = turn(35), ids = () => ring(g).map((u) => g.card(u, 'Hobbi').id); const a = ids(); g.use(); assert.notDeepEqual(ids(), a); assert.deepEqual(ids().sort(), a.sort()); });
test('36, 37', () => { const g = turn(36); g.use(); assert.equal(B.publicView(g.S).half, true); const h = turn(37); h.use(); assert.equal(h.S.P[h.me].notes[0].cards[0].id, h.S.threats[2]); assert.ok(!JSON.stringify(B.publicView(h.S).threats).includes(h.S.threats[2]) || h.S.threats.slice(0, 2).includes(h.S.threats[2])); });
test('38: nightmare', () => { const g = phase(38, 'prevote'); g.use(g.o[0]); g.time(); assert.deepEqual(B.handView(g.S, g.o[0]).voteOptions, []); g.voteAll(g.o[1]); assert.equal(g.S.phase, 'reveal'); });
test('39: souls swapped, only where both are open', () => {
  const g = turn(39), u = g.S.queue[g.S.qi + 1], a = g.card(g.me, 'Peşə'), b = g.card(u, 'Peşə'), f = g.card(u, 'Fakt'); g.use(u);
  assert.deepEqual(g.card(g.me, 'Peşə'), b); assert.deepEqual(g.card(u, 'Peşə'), a); assert.deepEqual(g.card(u, 'Fakt'), f);
});
test('40: forgotten card is hidden from everyone but its owner', () => {
  const g = turn(40), u = g.o[0]; assert.equal(g.use(u, 'Peşə'), null); assert.deepEqual(B.publicView(g.S).players[u].slots['Peşə'], { open: false }); assert.ok(B.handView(g.S, u).slots['Peşə'].card);
});
test('41: allies cannot vote for each other', () => { const g = phase(41, 'prevote'); g.use(g.o[0]); g.time(); assert.ok(!B.handView(g.S, g.me).voteOptions.includes(g.o[0])); assert.ok(!B.handView(g.S, g.o[0]).voteOptions.includes(g.me)); });
test('42: blackmail', () => {
  for (const obey of [true, false]) {
    const g = turn(42), [u, x, y] = g.o; assert.equal(g.use(u, x), null); const id = g.S.threat.id;
    assert.ok(!JSON.stringify(B.publicView(g.S).flash).includes(g.S.P[x].name)); assert.equal(g.S.P[u].notes[0].cards[0].id, id);
    g.until((S) => S.phase === 'vote'); g.act(u, 'vote', { to: obey ? x : y }); g.voteAll(x);
    assert.equal(g.S.P[u].sp.find((c) => c.id === id).shown, !obey);
  }
  const g = turn(42, { round: 2 }); assert.equal(g.use(g.o[0], g.o[1]), 'Bu raundda səsvermə yoxdur');
  assert.equal(turn(42).act('p0', 'use', { id: 42 }) !== null, true);
});
test('44: chosen survives a tie', () => {
  const g = game(4); g.until((S) => S.phase === 'vote'); give(g.S, 'p0', 44);
  g.act('p0', 'vote', { to: 'p1' }); g.act('p1', 'vote', { to: 'p0' }); g.act('p2', 'vote', { to: 'p1' }); g.act('p3', 'vote', { to: 'p0' });
  assert.equal(g.act('p0', 'use', { id: 44, args: [] }), null); g.time(); assert.equal(g.S.out.uid, 'p1');
});
test('46: question is announced', () => { const g = turn(46); g.use(g.o[0]); assert.equal(g.S.flash.cards[0].id, 46); });
test('47: two votes count as one', () => { const g = phase(47, 'prevote'), [a, b, c] = g.o; assert.equal(g.use(a, a), 'Bu seçim artıq mümkün deyil'); g.use(a, b); g.time(); g.voteAll(c); const l = B.tally(g.S).list; assert.equal(l.find((x) => x.from === a).w + l.find((x) => x.from === b).w, 1); });

// Nothing secret may reach the public view
function leaks(S) {
  const v = B.publicView(S), s = v.players;
  for (const u of S.order) {
    const p = S.P[u];
    for (const k in p.slots) if (!p.slots[k].open) assert.deepEqual(s[u].slots[k], { open: false });
    for (const c of p.sp) if (!c.used && !c.shown) assert.ok(!s[u].sp.some((x) => x.id === c.id));
    assert.equal(s[u].notes, undefined);
  }
  if (S.phase === 'vote') { assert.deepEqual(Object.keys(v.vote).sort(), ['cands', 're', 'voted']); assert.ok(Array.isArray(v.vote.voted)); }
  for (const key of ['decks', 'gone', 'P', 'threat', 'judged', 'first']) assert.equal(v[key], undefined);
  assert.equal(v.threats.length, S.shown);
}

test('random full games: always finish, right survivors, no card lost or doubled, nothing leaks', () => {
  const used = {}; let plain = 0;
  for (let i = 0; i < 5200; i++) {
    const n = 4 + (i % 13), rnd = seeded(i * 7 + 1), g = game(n, { seed: i, adult: i % 2 === 0 }), { S } = g;
    const total = JSON.stringify(Object.entries(census(S)).map(([k, l]) => [k, l.slice().sort((a, b) => a - b)]).sort());
    let steps = 0, odd = false;
    const one = (l) => l[Math.floor(rnd() * l.length)];
    while (S.phase !== 'end') {
      assert.ok(++steps < 5000, `game ${i} hangs in ${S.phase}`);
      for (const u of S.order) {
        if (rnd() > 0.25) continue;
        const c = B.handView(S, u).sp.find((x) => !x.why);
        if (!c) continue;
        const a = []; for (const s of c.steps) { const l = (s.by ? s.by[a[0]] : s.list).filter((x) => !s.not || x !== a[0]); if (!l.length) break; a.push(one(l)); }
        if (a.length < c.steps.length) continue;
        assert.equal(g.act(u, 'use', { id: c.id, args: a }), null); used[c.id] = (used[c.id] || 0) + 1; if (c.id === 20) odd = true;
      }
      if (S.phase === 'end') break;
      if (S.ask && rnd() < 0.5) g.act(S.ask, 'show', {});
      if (rnd() < 0.002) { g.act(one(S.order), 'leave'); odd = true; continue; }
      if (S.phase === 'setup') g.act('p0', 'next');
      else if (S.phase === 'turn') { if (!S.speaking) g.act(g.cur(), 'open'); else g.act(g.cur(), 'done'); }
      else if (S.phase === 'vote') { const w = B.waitingFor(S); assert.ok(w.length); const u = one(w); g.act(u, 'vote', { to: one(B.handView(S, u).voteOptions) }); }
      else if (S.phase === 'judge' || S.phase === 'future') { const w = B.waitingFor(S); assert.ok(w.length); g.act(w[0], 'judge', { yes: rnd() < 0.5 }); }
      else g.time();
      if (steps % 9 === 0) leaks(S);
    }
    const left = g.alive().length; assert.ok(left <= S.seats, `game ${i}: ${left} in ${S.seats} seats`);
    if (!odd) { assert.equal(left, S.seats, `game ${i}`); plain++; }
    assert.equal(JSON.stringify(Object.entries(census(S)).map(([k, l]) => [k, l.slice().sort((a, b) => a - b)]).sort()), total, `cards, game ${i}`);
    assert.deepEqual(JSON.parse(JSON.stringify(S)), S);
  }
  for (let id = 1; id <= 47; id++) assert.ok(used[id] > 0, `card ${id} was never played`);
  assert.ok(plain > 1000);
});
