const test = require('node:test'), assert = require('node:assert');
const { B, game } = require('./helpers.js');

test('vote rounds and seats match the paper table', () => {
  const first = { 4: 7, 5: 6, 6: 6, 7: 5, 8: 5, 9: 4, 10: 4, 11: 3, 12: 3, 13: 2, 14: 2, 15: 1, 16: 1 };
  for (let n = 4; n <= 16; n++) {
    const g = game(n, { seed: n }), rounds = [];
    let was = '';
    g.until((S) => { if (S.phase === 'out' && was !== 'out') rounds.push(S.round); was = S.phase; return S.phase === 'end'; });
    assert.equal(g.S.seats, Math.floor(n / 2));
    assert.equal(g.alive().length, g.S.seats);
    assert.deepEqual(rounds, Array.from({ length: 9 - first[n] }, (_, i) => first[n] + i), 'n=' + n);
  }
});

test('threats open at rounds 4 and 7 and at the final; the first speaker moves one seat a round', () => {
  const g = game(8), seen = {}, firsts = [];
  g.until((S) => { if (S.phase === 'deal' && !(S.round in seen)) { seen[S.round] = S.shown; firsts.push(S.order.indexOf(S.queue[0])); } return S.phase === 'final'; });
  assert.deepEqual(seen, { 1: 0, 2: 0, 3: 0, 4: 1, 5: 1, 6: 1, 7: 2, 8: 2 });
  assert.equal(g.S.shown, 3);
  for (let i = 1; i < 5; i++) assert.equal(firsts[i], (firsts[i - 1] + 1) % 8);
});

test('the host cannot cut anyone short and cannot remove a player who is online', () => {
  const g = game(6);
  g.until((S) => S.phase === 'turn'); const c = g.cur();
  assert.equal(g.act('p0', 'next'), 'İndi keçmək olmaz'); assert.equal(g.cur(), c);
  assert.equal(g.act('p0', 'skip', { uid: c }), 'Oyunçu xətdədir');
  assert.equal(g.act('p0', 'kick', { uid: c }), 'Oyunçu xətdədir');
  for (const ph of ['vote', 'out', 'final']) { g.until((S) => S.phase === ph); assert.equal(g.act('p0', 'next'), 'İndi keçmək olmaz', ph); }
  assert.equal(g.act('p1', 'pause'), 'Bunu yalnız aparıcı edə bilər');
});

test('the host is a normal player: gets cards, votes, is voted out, keeps the controls, and the game ends', () => {
  const g = game(6);
  g.until((S) => S.phase === 'vote');
  assert.equal(Object.keys(g.S.P.p0.slots).length, 6); assert.equal(g.S.P.p0.sp.length, 2);
  assert.ok(B.handView(g.S, 'p0').voteOptions.length === 5);
  g.voteAll('p0'); assert.equal(g.S.phase, 'reveal'); g.time();
  assert.equal(g.S.out.uid, 'p0'); assert.equal(g.S.P.p0.alive, false);
  g.until((S) => S.phase === 'talk'); assert.equal(g.act('p0', 'next'), null);
  assert.deepEqual(B.handView(g.S, 'p0').voteOptions, []);
  g.until((S) => S.phase === 'end'); assert.equal(g.S.verdict.win, true);
  assert.equal(g.act('p0', 'again'), null); assert.equal(g.S.phase, 'lobby'); assert.equal(g.S.order.length, 6);
});

test('late and repeated taps do nothing', () => {
  const g = game(5);
  g.until((S) => S.phase === 'turn'); const c = g.cur(), step = g.S.step;
  assert.equal(g.act(c, 'done'), ''); // has not opened the card yet
  g.act(c, 'open'); assert.equal(g.act(c, 'done', { step }), null);
  const now = g.cur(); assert.notEqual(now, c);
  assert.equal(g.act(c, 'done', { step }), ''); assert.equal(g.act(c, 'open'), ''); assert.equal(g.cur(), now);
  g.until((S) => S.phase === 'vote'); const vs = g.S.step;
  g.act('p1', 'vote', { to: 'p2' }); assert.equal(g.act('p1', 'vote', { to: 'p3' }), ''); assert.equal(g.S.vote.to.p1, 'p2');
  g.voteAll('p2'); assert.equal(g.act('p1', 'vote', { to: 'p3', step: vs }), '');
  const t = game(5); t.act('p0', 'next', { step: t.S.step }); const s = t.S.step - 1;
  assert.equal(t.act('p0', 'next', { step: s }), ''); assert.equal(t.S.phase, 'deal');
  assert.equal(t.act('p0', 'constructor'), ''); assert.equal(B.act(t.S, 'zzz', { type: 'open' }, t.ctx), '');
});

test('nobody can vote for themselves or for someone already out', () => {
  const g = game(6); g.until((S) => S.phase === 'vote');
  assert.equal(g.act('p1', 'vote', { to: 'p1' }), 'Ona səs verə bilməzsən');
  g.voteAll('p5'); g.time(); g.until((S) => S.phase === 'vote');
  assert.equal(g.act('p1', 'vote', { to: 'p5' }), 'Ona səs verə bilməzsən');
});

test('tie: defence, a second vote among the tied only, then a draw by lot', () => {
  const g = game(4); g.until((S) => S.phase === 'vote');
  const vote = () => { g.act('p0', 'vote', { to: 'p1' }); g.act('p1', 'vote', { to: 'p0' }); g.act('p2', 'vote', { to: 'p1' }); g.act('p3', 'vote', { to: 'p0' }); };
  vote(); assert.equal(g.S.phase, 'reveal'); g.time();
  assert.equal(g.S.phase, 'tie'); assert.deepEqual(g.S.tie.list, ['p0', 'p1']);
  g.time(); assert.equal(g.S.phase, 'tie'); g.time();
  assert.equal(g.S.phase, 'vote'); assert.deepEqual(g.S.vote.cands, ['p0', 'p1']);
  assert.deepEqual(B.handView(g.S, 'p2').voteOptions, ['p0', 'p1']);
  vote(); g.time(); assert.equal(g.S.phase, 'out'); assert.ok(['p0', 'p1'].includes(g.S.out.uid));
});

test('a voter with nobody to choose is not waited for', () => {
  const g = game(4); g.until((S) => S.phase === 'prevote' && S.round === 8);
  const [a, b, c] = g.alive(); g.S.fx.allies.push([a, b]); g.S.fx.immune.push(c);
  g.time();
  g.act(c, 'vote', { to: a });
  assert.equal(g.S.phase, 'reveal'); g.time(); assert.equal(g.S.out.uid, a);
});

test('offline players: skipped in a turn, a vote and as judges; leaving fixes the number of votes', () => {
  const g = game(6); g.until((S) => S.phase === 'turn');
  const c = g.cur(); g.ctx.offline.add(c);
  assert.equal(g.act('p0', 'skip', { uid: c }), null); assert.notEqual(g.cur(), c); assert.equal(g.S.P[c].slots['Peşə'].open, true);
  g.until((S) => S.phase === 'vote' && S.round === 6);
  g.ctx.offline = new Set(['p3']); assert.deepEqual(g.act('p0', 'skip', { uid: 'p3' }), null); assert.equal(g.S.vote.to.p3, '');
  assert.equal(g.act('p0', 'kick', { uid: 'p3' }), null); assert.equal(g.S.P.p3.alive, false);
  assert.notEqual(g.S.phase, 'vote'); // five left, three seats: this round no longer needs a vote
  g.until((S) => S.phase === 'judge');
  const j = g.S.order.filter((u) => !g.S.P[u].alive && !g.S.P[u].left); g.ctx.offline = new Set(j);
  j.forEach((u) => g.act('p0', 'skip', { uid: u })); assert.equal(g.S.phase, 'future');
  j.forEach((u) => g.act('p0', 'skip', { uid: u })); assert.equal(g.S.phase, 'end'); assert.equal(g.S.verdict.win, false);
});

test('the player whose turn it is leaves: the turn moves on', () => {
  const g = game(6); g.until((S) => S.phase === 'turn'); const c = g.cur(); g.act(c, 'open'); g.act(c, 'leave');
  assert.notEqual(g.cur(), c); assert.equal(g.S.phase, 'turn');
  g.until((S) => S.phase === 'end'); assert.equal(g.alive().length, 3);
});

test('everyone leaves: the game ends instead of hanging', () => {
  const g = game(4); g.until((S) => S.phase === 'turn');
  ['p0', 'p1', 'p2', 'p3'].forEach((u) => g.act(u, 'leave')); assert.equal(g.S.phase, 'end'); assert.equal(g.S.verdict.win, false);
});

test('judges: a tie means the bunker failed', () => {
  const g = game(4); g.until((S) => S.phase === 'judge');
  const j = g.S.order.filter((u) => !g.S.P[u].alive); assert.equal(j.length, 2);
  assert.equal(g.act(g.alive()[0], 'judge', { yes: true }), '');
  g.act(j[0], 'judge', { yes: true }); g.act(j[1], 'judge', { yes: false });
  assert.equal(g.S.verdict.win, false); assert.equal(g.S.phase, 'future');
});

test('pause keeps the remaining time and blocks play; +30 adds time', () => {
  const g = game(4); g.until((S) => S.phase === 'turn'); g.act(g.cur(), 'open');
  const end = g.S.endsAt; g.ctx.now += 10e3; g.act('p0', 'pause');
  g.ctx.now += 500e3; assert.equal(B.tick(g.S, g.ctx), false); assert.equal(g.act(g.cur(), 'done'), 'Fasilədir');
  g.act('p0', 'resume'); assert.equal(g.S.endsAt - g.ctx.now, 50e3); assert.ok(end < g.S.endsAt);
  g.act('p0', 'more'); assert.equal(g.S.endsAt - g.ctx.now, 80e3);
});

test('card windows close early once everyone has passed; round 1 has no card window', () => {
  const g = game(4); g.until((S) => S.phase === 'prevote'); g.alive().forEach((u) => g.act(u, 'pass')); assert.equal(g.S.phase, 'vote');
  const b = game(16); let saw = false; b.until((S) => { if (S.phase === 'prevote' && S.round === 1) saw = true; return S.phase === 'reveal'; }); assert.equal(b.S.round, 1); assert.equal(saw, false);
});

test('lobby: only the host changes it, 4 to 16 players', () => {
  const S = B.lobby(), ctx = { now: 0, rnd: Math.random, offline: new Set(), host: 'a' };
  B.syncLobby(S, ['a', 'b', 'c']); assert.equal(B.start(S, {}, {}, ctx), 'Ən azı 4 oyunçu lazımdır');
  B.act(S, 'b', { type: 'move', uid: 'c', by: -1 }, ctx); assert.deepEqual(S.order, ['a', 'b', 'c']);
  B.act(S, 'a', { type: 'move', uid: 'c', by: -1 }, ctx); assert.deepEqual(S.order, ['a', 'c', 'b']);
  B.syncLobby(S, ['a', 'b', 'd']); assert.deepEqual(S.order, ['a', 'b', 'd']);
  B.syncLobby(S, Array.from({ length: 17 }, (_, i) => 'u' + i)); assert.equal(B.start(S, {}, {}, ctx), 'Ən çox 16 oyunçu ola bilər');
});
