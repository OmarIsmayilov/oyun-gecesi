// Oyun Gecəsi — core: rendering helpers, home screen, shared player list
const App = (() => {
  const root = () => document.getElementById('app');
  const COLORS = ['#8b5cf6', '#ec4899', '#f59e0b', '#22c55e', '#3b82f6', '#ef4444', '#14b8a6', '#f97316', '#a855f7', '#06b6d4', '#84cc16', '#e11d48'];

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const colorOf = (name) => {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[h % COLORS.length];
  };
  const avatar = (name, cls = 'avatar') =>
    `<div class="${cls}" style="background:${colorOf(name)}">${esc(name.trim()[0] || '?').toUpperCase()}</div>`;
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const vibrate = (ms = 30) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (_) {} };


  // In-page replacements for alert/confirm (those are blocked in sandboxed frames and look poor on iOS)
  function toast(text) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2600);
  }
  function ask(text, onYes, yesLabel = 'Bəli') {
    const ov = document.createElement('div');
    ov.className = 'sheet-ov';
    ov.innerHTML = `<div class="sheet fade-in"><div class="grip"></div>
      <p class="center" style="font-size:20px;margin:8px 0 18px"></p>
      <button class="btn" data-y></button><button class="btn ghost" data-n style="margin-top:6px">Xeyr</button></div>`;
    ov.querySelector('p').textContent = text;
    ov.querySelector('[data-y]').textContent = yesLabel;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('[data-n]').onclick = close;
    ov.querySelector('[data-y]').onclick = () => { close(); onYes(); };
  }

  // Render: html string + map of [data-act] handlers
  function render(html, actions = {}, opts = {}) {
    const el = root();
    el.className = 'fade-in ' + (opts.cls || '');
    el.innerHTML = html;
    el.querySelectorAll('[data-act]').forEach((node) => {
      const [name, arg] = node.dataset.act.split(':');
      const fn = actions[name];
      if (fn) node.addEventListener('click', (e) => fn(arg, e, node));
    });
    window.scrollTo(0, 0);
    void el.offsetWidth; // restart animation
    return el;
  }

  // Players persist between games
  const Players = {
    get() { try { return JSON.parse(localStorage.getItem('og_players')) || []; } catch (_) { return []; } },
    set(list) { localStorage.setItem('og_players', JSON.stringify(list)); },
  };

  // Saved groups: [{ id, name, players: [] }]. Old format (array of names) is migrated on read.
  const Groups = {
    KEY: 'og_groups',
    all() {
      let raw;
      try { raw = JSON.parse(localStorage.getItem(this.KEY)) || []; } catch (_) { raw = []; }
      const list = raw.map((g, i) => (Array.isArray(g) ? { id: 'g' + Date.now().toString(36) + i, name: '', players: g } : g))
        .filter((g) => g && Array.isArray(g.players));
      if (raw.some(Array.isArray)) this.write(list); // persist migrated ids so edit/delete can find them
      return list;
    },
    write(list) { localStorage.setItem(this.KEY, JSON.stringify(list.slice(0, 30))); },
    sameSet: (a, b) => a.length === b.length && a.every((n) => b.some((m) => m.toLowerCase() === n.toLowerCase())),
    // Called when a game starts: bump the matching group to the top, or remember a new unnamed one
    remember(players) {
      const list = this.all();
      const i = list.findIndex((g) => this.sameSet(g.players, players));
      const g = i >= 0 ? list.splice(i, 1)[0] : { id: 'g' + Date.now().toString(36), name: '', players: players.slice() };
      list.unshift(g); this.write(list);
    },
    upsert(group) {
      const list = this.all();
      const i = list.findIndex((g) => g.id === group.id);
      if (i >= 0) list[i] = group; else list.unshift(group);
      this.write(list);
    },
    remove(id) { this.write(this.all().filter((g) => g.id !== id)); },
    label: (g) => g.name || g.players.join(', '),
  };

  // Random choice that skips what this phone has already shown, until everything in the list has had its turn
  const Fresh = {
    pick(key, items, nameOf) {
      const k = 'og_seen_' + key;
      let seen;
      try { seen = JSON.parse(localStorage.getItem(k)) || []; } catch (_) { seen = []; }
      let left = items.filter((x) => !seen.includes(nameOf(x)));
      if (!left.length) {
        const names = new Set(items.map(nameOf));
        const last = seen[seen.length - 1];
        seen = seen.filter((n) => !names.has(n));
        left = items.length > 1 ? items.filter((x) => nameOf(x) !== last) : items;
      }
      const x = left[Math.floor(Math.random() * left.length)];
      seen.push(nameOf(x));
      try { localStorage.setItem(k, JSON.stringify(seen)); } catch (_) {}
      return x;
    },
  };

  // Game catalogue — everything unlocked. section: 'online' (hərə öz telefonundan), 'role' (gizli rol) or 'team' (komanda)
  const GAMES = [
    { id: 'bunker', name: 'Bunker', emoji: '🏚️', desc: 'Hamıya yer yoxdur: sübut et ki, sən lazımsan', grad: 'linear-gradient(135deg,#292524,#a16207)', section: 'online' },
    { id: 'murder', name: 'Qatil', emoji: '🔪', desc: 'Göz vuraraq öldür, tutulma', grad: 'linear-gradient(135deg,#7f1d1d,#ef4444)', section: 'role' },
    { id: 'mafia', name: 'Mafiya', emoji: '🌙', desc: 'Don, Kamikadze, Manyak və daha çox', grad: 'linear-gradient(135deg,#1e1b4b,#6366f1)', section: 'role' },
    { id: 'werewolf', name: 'Canavar', emoji: '🐺', desc: 'Kənddə canavarlar gizlənib', grad: 'linear-gradient(135deg,#312e81,#8b5cf6)', section: 'role' },
    { id: 'impostor', name: 'Saxtakar', emoji: '🕵️', desc: 'Hamı sözü bilir, biri bilmir', grad: 'linear-gradient(135deg,#9a3412,#f97316)', section: 'role' },
    { id: 'spy', name: 'Casus', emoji: '🗺️', desc: 'Məkanı bilməyən casusu tap', grad: 'linear-gradient(135deg,#064e3b,#10b981)', section: 'role' },
    { id: 'artist', name: 'Saxta Rəssam', emoji: '🎨', desc: 'Birlikdə çəkin, saxtakarı tapın', grad: 'linear-gradient(135deg,#701a75,#d946ef)', section: 'role' },
    { id: 'forehead', name: 'Alnındakı Ad', emoji: '🤳', desc: 'Telefonu alnına qoy, sözü tap', grad: 'linear-gradient(135deg,#0e7490,#a3e635)', section: 'team' },
    { id: 'bomb', name: 'Bomba', emoji: '💣', desc: 'Söz de, ötür, partlama!', grad: 'linear-gradient(135deg,#450a0a,#f97316)', section: 'team' },
    { id: 'alias', name: 'Söz İzahı', emoji: '💬', desc: 'Sözü demədən izah et', grad: 'linear-gradient(135deg,#78350f,#f59e0b)', section: 'team' },
  ];
  const games = {}; // registered implementations

  function home() {
    const cur = Players.get();
    const card = (g) => `
      <button class="game-card" style="background:${g.grad}" data-act="open:${g.id}">
        <div class="emoji">${g.emoji}</div>
        <div><div class="name">${esc(g.name)}</div><div class="desc">${esc(g.desc)}</div></div>
      </button>`;
    render(`
      <div class="hero">
        <h1>Oyun Gecəsi 🎲</h1>
        <div class="muted">Bir telefon, bütün dostlar. Hər şey pulsuzdur və açıqdır.</div>
      </div>
      <button class="who-card" data-act="groups">
        <div class="row"><strong class="grow">👥 Oyunçular${cur.length ? ` (${cur.length})` : ''}</strong><span class="muted">Qruplar ›</span></div>
        <div class="who-list">${cur.length ? cur.map((n) => `<span class="chip-name">${esc(n)}</span>`).join('') : '<span class="muted">Qrup yarat və ya oyunçu əlavə et</span>'}</div>
      </button>
      <div class="section-title">Hərə öz telefonundan</div>
      <div class="wide">${GAMES.filter((g) => g.section === 'online').map(card).join('')}</div>
      <div class="section-title">Gizli rol oyunları</div>
      <div class="grid">${GAMES.filter((g) => g.section === 'role').map(card).join('')}</div>
      <div class="section-title">Komanda və əyləncə oyunları</div>
      <div class="grid">${GAMES.filter((g) => g.section === 'team').map(card).join('')}</div>
    `, {
      groups: () => App.groupsScreen(),
      open: (id) => {
        if (games[id]) games[id].start();
        else toast('Bu oyun hələ hazırlanır — tezliklə əlavə olunacaq!');
      },
    });
  }

  return {
    start: home, home, render, toast, ask, esc, avatar, colorOf, shuffle, vibrate, Players, Groups, Fresh,
    register(id, impl) { games[id] = impl; },
  };
})();
