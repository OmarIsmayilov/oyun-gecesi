// Bunker: rooms over Firebase Realtime Database.
// One phone (meta.host) runs the rules and writes three things after every change: `public` for everyone,
// `hands/{uid}` for each player, and `secret` (the whole game) so that another phone can take over.
const BunkerNet = (() => {
  const SDK = 'https://www.gstatic.com/firebasejs/12.19.0/';
  const DAY = 864e5, STALE = 15e3, GONE = 30e3, BEAT = 5e3;
  const DEV = ['localhost', '127.0.0.1'].includes(location.hostname); // local emulator, one player per browser tab
  const store = DEV ? sessionStorage : localStorage;
  const KEY = 'og_bunker_room';

  let fb = null, uid = null, offset = 0, online = false, code = null, stops = [], listener = () => {};
  let st = {}, sent = {}, cards = null;
  let host = null; // { S, timers, stop, done:Set } while this phone runs the game

  const now = () => Date.now() + offset;
  const at = (p = '') => fb.ref(fb.db, `rooms/${code}${p && '/' + p}`);
  const saved = () => { try { return JSON.parse(store.getItem(KEY)); } catch (_) { return null; } };
  const emit = () => listener(view());
  const parse = (s) => { try { return s ? JSON.parse(s) : null; } catch (_) { return null; } };
  const isOff = (m) => !m || (!m.on && now() - (m.off || 0) > GONE);

  function view() {
    const m = st.meta;
    return {
      uid, code, online, meta: m, members: st.members || {}, pub: st.pub, hand: st.hand, now: now(), isHost: !!m && m.host === uid,
      hostLost: !!m && m.host !== uid && now() - m.beat > STALE, offline: Object.keys((st.pub && st.pub.players) || {}).filter((u) => isOff((st.members || {})[u])),
    };
  }

  async function connect() {
    if (uid) return uid;
    if (!DEV && !BUNKER_FIREBASE) throw new Error('Bunker hələ internetə qoşulmayıb');
    if (!navigator.onLine) throw new Error('Bunker üçün internet lazımdır');
    const [A, U, D] = await Promise.all(['app', 'auth', 'database'].map((n) => import(`${SDK}firebase-${n}.js`)));
    if (!fb) {
      const app = A.initializeApp(DEV ? { apiKey: 'demo', projectId: 'demo-bunker', databaseURL: 'http://127.0.0.1:9000?ns=demo-bunker-default-rtdb' } : BUNKER_FIREBASE);
      const auth = U.initializeAuth(app, { persistence: DEV ? U.browserSessionPersistence : [U.indexedDBLocalPersistence, U.browserLocalPersistence] });
      if (DEV) U.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      fb = { ...D, db: D.getDatabase(app), auth, U };
      if (DEV) D.connectDatabaseEmulator(fb.db, '127.0.0.1', 9000);
      D.onValue(D.ref(fb.db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
      D.onValue(D.ref(fb.db, '.info/connected'), (s) => { online = !!s.val(); if (online) present(); emit(); });
    }
    await fb.auth.authStateReady();
    uid = (fb.auth.currentUser || (await fb.U.signInAnonymously(fb.auth)).user).uid;
    if (!cards) cards = await (await fetch('bunker-cards.json')).json();
    return uid;
  }

  // Marks this phone as here, and asks the server to mark it as gone when the line drops
  function present() {
    if (!code || !uid) return;
    fb.onDisconnect(at('members/' + uid)).update({ on: false, off: fb.serverTimestamp() }).catch(() => {});
    fb.update(at('members/' + uid), { on: true, off: null }).catch(() => {});
  }

  function watch(c) {
    unwatch();
    code = c; st = {};
    store.setItem(KEY, JSON.stringify({ code }));
    const on = (path, key, fn) => stops.push(fb.onValue(at(path), (s) => { st[key] = fn(s.val()); changed(key); }, () => {}));
    on('meta', 'meta', (v) => v);
    on('members/' + uid, 'me', (v) => v);
    on('members', 'members', (v) => v || {});
    on('public', 'pub', parse);
    on('hands/' + uid, 'hand', parse);
    const t = setInterval(emit, 1000); // others going quiet is something only the clock shows
    stops.push(() => clearInterval(t));
    present();
  }
  function unwatch() { stopHost(); stops.forEach((f) => f()); stops = []; }
  function forget(reason) {
    if (!code) return;
    unwatch();
    fb.onDisconnect(at('members/' + uid)).cancel().catch(() => {});
    const last = st.pub; code = null; st = {}; store.removeItem(KEY);
    if (reason) listener({ closed: reason, last });
  }
  function changed(key) {
    if (key === 'meta' && st.meta === null) return forget('Otaq bağlandı');
    if (key === 'me' && st.me === null) return forget('Otaqdan çıxarıldın');
    if (st.meta && st.meta.host === uid) startHost(); else stopHost();
    if (key === 'members' && host && host.S) syncLobby();
    emit();
  }

  // ---- Rooms ----
  const TS = () => fb.serverTimestamp();
  async function create(name) {
    await connect();
    const S = BunkerLogic.lobby(); S.order = [uid];
    for (let i = 0; i < 25; i++) {
      const c = String(Math.floor(1000 + Math.random() * 9000));
      try {
        await fb.set(fb.ref(fb.db, 'rooms/' + c), {
          meta: { host: uid, created: TS(), beat: TS(), state: 'lobby' }, members: { [uid]: { name, at: TS(), on: true } },
          public: JSON.stringify(BunkerLogic.publicView(S)), secret: JSON.stringify(S),
        });
        watch(c); return c;
      } catch (e) { if (!/permission/i.test(e.message)) throw e; } // the code is taken: try another
    }
    throw new Error('Boş otaq tapılmadı, bir az sonra yenə yoxla');
  }

  async function join(c, name) {
    await connect();
    const path = (p) => fb.ref(fb.db, `rooms/${c}/${p}`);
    const meta = (await fb.get(path('meta'))).val();
    if (!meta || now() - meta.created > DAY) throw new Error('Belə otaq yoxdur');
    const mine = path('members/' + uid);
    if ((await fb.get(mine)).exists()) return watch(c); // coming back to the same seat
    if (meta.state !== 'lobby') throw new Error('Bu otaqda oyun artıq başlayıb');
    await fb.set(mine, { name, at: TS(), on: true });
    const all = Object.entries((await fb.get(path('members'))).val() || {}), me = all.find(([u]) => u === uid)[1];
    const before = all.filter(([u, m]) => u !== uid && (m.at < me.at || (m.at === me.at && u < uid)));
    const no = before.some(([, m]) => m.name.toLocaleLowerCase('az') === name.toLocaleLowerCase('az')) ? 'Bu ad artıq var, başqa ad yaz'
      : before.length >= BunkerLogic.MAX ? 'Otaq doludur (16 nəfər)' : null;
    if (no) { await fb.remove(mine); throw new Error(no); }
    watch(c);
  }

  async function resume() {
    const s = saved();
    if (!s) return false;
    if (code === s.code) return true;
    await connect();
    const [meta, me] = await Promise.all(['meta', 'members/' + uid].map((p) => fb.get(fb.ref(fb.db, `rooms/${s.code}/${p}`))));
    if (!meta.exists() || !me.exists() || now() - meta.val().created > DAY) { store.removeItem(KEY); return false; }
    watch(s.code);
    return true;
  }

  function send(action) {
    const step = st.pub ? st.pub.step : undefined;
    return fb.set(fb.push(at('actions/' + uid)), JSON.stringify({ step, ...action }));
  }

  // ---- Running the game (host only) ----
  const ctx = () => ({
    now: now(), rnd: Math.random, host: uid,
    offline: new Set((host.S.order || []).filter((u) => isOff((st.members || {})[u]))),
  });
  function startHost() {
    if (host) return;
    const h = host = { S: null, done: new Set(), stop: [] };
    sent = {};
    fb.get(at('secret')).then((s) => {
      if (host !== h) return;
      h.S = parse(s.val());
      if (!h.S) return;
      syncLobby();
      h.stop.push(fb.onValue(at('actions'), (snap) => receive(h, snap.val() || {}), () => {}));
      const tick = setInterval(() => { if (h.S.phase !== 'lobby' && BunkerLogic.tick(h.S, ctx())) commit(); }, 400);
      const beat = () => fb.set(at('meta/beat'), TS()).catch(() => {});
      const pulse = setInterval(beat, BEAT);
      beat();
      h.stop.push(() => clearInterval(tick), () => clearInterval(pulse));
      emit();
    }).catch(() => { if (host === h) host = null; });
  }
  function stopHost() { if (host) { host.stop.forEach((f) => f()); host = null; } }

  function receive(h, tree) {
    if (host !== h) return;
    const list = [];
    Object.entries(tree).forEach(([u, q]) => Object.entries(q).forEach(([id, raw]) => { if (!h.done.has(id)) list.push({ u, id, a: parse(raw) }); }));
    if (!list.length) return;
    list.sort((x, y) => (x.id < y.id ? -1 : 1));
    const clear = {};
    list.forEach(({ u, id, a }) => {
      h.done.add(id); clear[`actions/${u}/${id}`] = null;
      const no = BunkerLogic.act(h.S, u, a, ctx());
      if (no && h.S.P && h.S.P[u]) BunkerLogic.note(h.S, u, no, [], true);
    });
    if (h.S.phase === 'lobby') syncLobby(true);
    commit(clear);
  }
  function syncLobby(quiet) {
    const { S } = host;
    if (!S || S.phase !== 'lobby' || !st.members) return;
    const before = S.order.join(), ids = Object.keys(st.members).sort((a, b) => st.members[a].at - st.members[b].at);
    BunkerLogic.syncLobby(S, ids);
    if (!quiet && before !== S.order.join()) commit();
  }
  // Everything goes in one write, so no phone ever sees half a move. Unchanged parts are left out.
  function commit(more = {}) {
    const h = host, { S } = h, up = { ...more };
    const put = (path, val) => { if (sent[path] !== val) { sent[path] = val; up[path] = val; } };
    put('secret', JSON.stringify(S));
    put('public', JSON.stringify(BunkerLogic.publicView(S)));
    const state = S.phase === 'lobby' ? 'lobby' : 'play';
    put('meta/state', state);
    if (state === 'play') S.order.forEach((u) => put('hands/' + u, JSON.stringify(BunkerLogic.handView(S, u))));
    else Object.keys(sent).filter((k) => k.startsWith('hands/')).forEach((k) => { delete sent[k]; up[k] = null; });
    if (!Object.keys(up).length) return Promise.resolve();
    return fb.update(at(), up).catch(() => {
      // Refused: another phone runs the game now, or this copy is out of date. Start again from the server's.
      if (host === h) { stopHost(); if (st.meta && st.meta.host === uid) setTimeout(() => { if (code && st.meta && st.meta.host === uid) startHost(); }, 1000); }
    });
  }

  function startGame() {
    if (!host || !host.S) return 'Bir saniyə gözlə…';
    const names = {};
    Object.entries(st.members).forEach(([u, m]) => { names[u] = m.name; });
    const no = BunkerLogic.start(host.S, names, cards.cards, ctx());
    if (!no) commit();
    return no;
  }
  const takeOver = () => fb.update(at('meta'), { host: uid, beat: TS() });
  const giveHost = (u) => fb.update(at('meta'), { host: u, beat: TS() });
  const removeMember = (u) => fb.remove(at('members/' + u));

  async function leave() {
    const c = code, v = view();
    if (!c) return;
    const rest = Object.entries(v.members).filter(([u, m]) => u !== uid && m.on).map(([u]) => u);
    const playing = v.pub && v.pub.players && v.pub.players[uid];
    try {
      if (v.isHost && !rest.length) { const r = at(); forget(); await fb.remove(r); return; }
      if (playing) {
        if (v.isHost && host && host.S) { BunkerLogic.act(host.S, uid, { type: 'leave' }, ctx()); await commit(); }
        else await send({ type: 'leave' });
      }
      if (v.isHost) await giveHost(rest[0]);
      const me = at('members/' + uid);
      forget();
      await fb.remove(me);
    } catch (_) { forget(); }
  }
  async function close() { const r = at(); forget(); await fb.remove(r); }

  return {
    connect, create, join, resume, send, startGame, takeOver, giveHost, removeMember, leave, close, saved, view, now,
    on: (fn) => { listener = fn; }, cards: () => cards, ready: () => DEV || !!BUNKER_FIREBASE,
  };
})();
