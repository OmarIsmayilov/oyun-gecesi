// Canavar — village vs. werewolves, pass-the-phone, with Görücü, Cadugər, Mühafizəçi, Ovçu, Kupidon, Kənd axmağı…
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const ROLES = {
    wolf: { name: 'Canavar', emoji: '🐺', team: 'wolf', color: 'linear-gradient(135deg,#1e1b4b,#4c1d95)', short: 'Gecə kəndlini yeyir',
      desc: 'Hər gecə digər canavarlarla birlikdə bir kəndlini seç. Gündüz özünü kəndli kimi göstər. Sayca kəndlilərə bərabər olanda qalib gəlirsiniz.' },
    alpha: { name: 'Böyük Canavar', emoji: '🐺👑', team: 'wolf', color: 'linear-gradient(135deg,#0f172a,#7e22ce)', short: 'Bir dəfə qurbanı canavara çevirir',
      desc: 'Canavarların başçısısan. Oyunda bir dəfə, öldürmək əvəzinə canavarların qurbanını canavara çevirə bilərsən. Görücü səni kəndli kimi görür.' },
    seer: { name: 'Görücü', emoji: '🔮', team: 'village', color: 'linear-gradient(135deg,#1e3a8a,#6366f1)', short: 'Gecə birinin kim olduğunu görür',
      desc: 'Hər gecə bir nəfəri seç və onun canavar olub-olmadığını öyrən. Kəndə kömək et, amma canavarlar səni tapmasın.' },
    witch: { name: 'Cadugər', emoji: '🧙‍♀️', team: 'village', color: 'linear-gradient(135deg,#14532d,#16a34a)', short: 'Bir həyat, bir ölüm iksiri',
      desc: 'İki iksirin var: biri canavarların qurbanını xilas edir, digəri istədiyin birini öldürür. Hər biri oyunda bir dəfə işləyir. Gecə kimin hücuma məruz qaldığını görürsən.' },
    guard: { name: 'Mühafizəçi', emoji: '🛡️', team: 'village', color: 'linear-gradient(135deg,#334155,#64748b)', short: 'Gecə birini qoruyur',
      desc: 'Hər gecə bir nəfəri canavarlardan qoru. Eyni adamı ardıcıl iki gecə qoruya bilməzsən. Özünü də qoruya bilərsən.' },
    hunter: { name: 'Ovçu', emoji: '🏹', team: 'village', color: 'linear-gradient(135deg,#78350f,#d97706)', short: 'Ölərkən birini özü ilə aparır',
      desc: 'Öldüyün an (gecə və ya gündüz) son atəşini aç: istədiyin birini özünlə apar.' },
    cupid: { name: 'Kupidon', emoji: '💘', team: 'village', color: 'linear-gradient(135deg,#9d174d,#f472b6)', short: 'İki nəfəri sevgili edir',
      desc: 'Oyunun əvvəlində iki nəfəri sevgili et (özünü də seçə bilərsən). Sevgililərdən biri ölsə, digəri də kədərdən ölür. Sona yalnız ikisi qalsa, sevgililər qalib gəlir.' },
    idiot: { name: 'Kənd axmağı', emoji: '🤪', team: 'village', color: 'linear-gradient(135deg,#a16207,#facc15)', short: 'Səsvermədə ölmür',
      desc: 'Kənd səni səsvermə ilə çıxarsa, kimliyin açılır və sağ qalırsan (yalnız bir dəfə). Canavarlar isə səni adi qaydada öldürə bilər.' },
    elder: { name: 'Ağsaqqal', emoji: '👴', team: 'village', color: 'linear-gradient(135deg,#44403c,#a8a29e)', short: 'Canavar hücumundan bir dəfə sağ çıxır',
      desc: 'Təcrübəlisən: canavarların ilk hücumundan sağ çıxırsan. İkinci hücum isə ölümcüldür.' },
    villager: { name: 'Kəndli', emoji: '🧑‍🌾', team: 'village', color: 'linear-gradient(135deg,#374151,#6b7280)', short: 'Gündüz səs verir',
      desc: 'Xüsusi gücün yoxdur, amma ağlın və səsin var. Canavarları tap və gündüz səsvermə ilə çıxar.' },
  };
  const SPECIALS = ['alpha', 'seer', 'witch', 'guard', 'hunter', 'cupid', 'idiot', 'elder'];

  const SKEY = 'og_wolf_v1';
  const DEFAULTS = { wolves: 1, specials: { seer: true, witch: true, hunter: true }, revealRole: true, discussSec: 180 };
  const loadSettings = () => {
    try { const s = JSON.parse(localStorage.getItem(SKEY)); return { ...DEFAULTS, ...s, specials: { ...DEFAULTS.specials, ...(s && s.specials) } }; }
    catch (_) { return { ...DEFAULTS, specials: { ...DEFAULTS.specials } }; }
  };
  const saveSettings = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));

  let S = null;
  let timer = null;
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cls = 'wolf-theme';
  const ncls = 'night-bg wolf-theme';

  const alive = () => S.players.filter((p) => p.alive);
  const isWolf = (p) => ROLES[p.role].team === 'wolf';
  const byName = (n) => S.players.find((q) => q.name === n);
  const roleLabel = (p) => `${ROLES[p.role].emoji} ${ROLES[p.role].name}`;
  const maxWolves = (n) => Math.max(1, Math.floor((n - 1) / 3));
  const wolfSlots = () => S.settings.wolves + (S.settings.specials.alpha ? 1 : 0);

  const topbar = (title) => `<div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
    <button class="icon-btn" data-act="rules">?</button></div>`;
  const common = {
    exit: () => {
      const leave = () => { stopTimer(); S = null; App.home(); };
      if (!S || ['intro', 'setup', 'over'].includes(S.phase)) leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  function roleRow(id, right) {
    const r = ROLES[id];
    return `<div class="role-row"><div class="role-ic" style="background:${r.color}">${r.emoji}</div>
      <div class="grow"><div class="rn">${r.name} <button class="info" data-act="info:${id}">i</button></div><div class="rs">${r.short}</div></div>${right}</div>`;
  }
  const roleInfo = (id) => {
    const r = ROLES[id];
    sheet(`<div class="center"><div style="font-size:80px">${r.emoji}</div></div><h2>${r.name}</h2>
      <div class="pill">${r.team === 'wolf' ? '🐺 Canavarlar' : '🏡 Kənd'}</div><p>${r.desc}</p>`);
  };

  // ---------- Intro / setup ----------
  function start() {
    S = { phase: 'intro', settings: loadSettings() };
    render(`
      ${topbar('Canavar')}
      <div class="stack grow">
        <div class="center" style="font-size:96px;line-height:1.1">🐺</div>
        <div><h1>Canavar</h1>
          <div class="muted" style="font-size:17px">Kəndə canavarlar soxulub. Gecə onlar ov edir, gündüz kənd onları tapmağa çalışır.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px"><span class="pill">5–20 oyunçu</span><span class="pill">30+ dəq</span><span class="pill">#Aldatma</span></div>
        </div>
        <div class="card" style="padding:4px 14px">${Object.keys(ROLES).map((id) => roleRow(id, '')).join('')}</div>
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>`, { ...common, info: roleInfo, go: players }, { cls });
  }

  function players() {
    S.phase = 'setup';
    App.ui.players({ title: 'Canavar', recommended: 6, cls, warnText: 'Canavar 6 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: start, onHelp: rules, onNext: (list) => { S.names = list; setup(); } });
  }

  function setup() {
    S.phase = 'setup';
    const st = S.settings;
    const n = S.names.length;
    st.wolves = Math.max(1, Math.min(st.wolves, maxWolves(n)));
    const specials = SPECIALS.filter((id) => st.specials[id] && id !== 'alpha').length;
    const vil = n - wolfSlots() - specials;
    render(`
      ${topbar('Canavar')}
      <div class="stack grow">
        <div class="section-title" style="margin:4px 0 0">Rollar · ${n} oyunçu</div>
        <div class="card" style="padding:4px 14px">
          ${roleRow('wolf', `<div class="ctrl"><button data-act="w:-1">−</button><span class="val">×${st.wolves}</span><button data-act="w:1">+</button></div>`)}
          ${roleRow('villager', `<span class="val">×${Math.max(0, vil)}</span>`)}
        </div>
        <div class="section-title" style="margin:8px 0 0">Xüsusi rollar <span class="pill" style="text-transform:none;letter-spacing:0">🔓 Hamısı açıqdır</span></div>
        <div class="card" style="padding:4px 14px">
          ${SPECIALS.map((id) => roleRow(id, `<button class="switch ${st.specials[id] ? 'on' : ''}" data-act="t:${id}"></button>`)).join('')}
        </div>
        <div class="section-title" style="margin:8px 0 0">Qaydalar</div>
        <div class="card" style="padding:0 14px">
          <div class="opt"><div class="grow opt-t">⏱️ Müzakirə vaxtı</div>
            <div class="ctrl"><button data-act="time:-30">−</button><span class="val" style="min-width:52px">${fmt(st.discussSec)}</span><button data-act="time:30">+</button></div></div>
          <div class="opt"><div class="grow"><div class="opt-t">👁️ Ölənin rolu açılsın</div></div>
            <button class="switch ${st.revealRole ? 'on' : ''}" data-act="rev"></button></div>
        </div>
        ${vil < 0 ? '<div class="center" style="color:var(--red)">Rollar oyunçu sayından çoxdur — bəzilərini söndürün.</div>' : ''}
        <button class="btn" data-act="go" ${vil < 0 ? 'disabled' : ''}>Rolları payla</button>
      </div>`, {
      ...common, info: roleInfo, exit: players,
      w: (d) => { st.wolves = Math.max(1, Math.min(maxWolves(n), st.wolves + +d)); saveSettings(); setup(); },
      t: (id) => { st.specials[id] = !st.specials[id]; saveSettings(); setup(); },
      time: (d) => { st.discussSec = Math.max(30, Math.min(900, st.discussSec + +d)); saveSettings(); setup(); },
      rev: () => { st.revealRole = !st.revealRole; saveSettings(); setup(); },
      go: () => { if (vil >= 0) deal(); },
    }, { cls });
  }

  // ---------- Deal ----------
  function deal() {
    const st = S.settings;
    const pool = [];
    for (let i = 0; i < st.wolves; i++) pool.push('wolf');
    SPECIALS.forEach((id) => { if (st.specials[id]) pool.push(id); });
    while (pool.length < S.names.length) pool.push('villager');
    const dealt = shuffle(pool);
    S.players = S.names.map((name, i) => ({ name, role: dealt[i], alive: true }));
    S.potions = { life: true, death: true };
    S.alphaUsed = false;
    S.lovers = null;
    S.lastGuard = null;
    S.elderHit = false;
    S.idiotUsed = false;
    S.round = 0;
    S.log = [];
    S.idx = 0;
    S.phase = 'reveal';
    card();
  }

  function card() {
    const p = S.players[S.idx];
    const r = ROLES[p.role];
    const last = S.idx === S.players.length - 1;
    const pack = isWolf(p) ? S.players.filter((q) => isWolf(q) && q !== p).map((q) => esc(q.name)) : null;
    render(`
      ${topbar('Rollar')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(p.name, `<div class="row" style="align-items:flex-start"><div class="grow"><div class="rname">${r.name}</div><div class="rdesc">${r.desc}</div>
          ${pack ? `<div class="rdesc" style="margin-top:8px">${pack.length ? `Sürün: <strong>${pack.join(', ')}</strong>` : 'Sən tək canavarsan.'}</div>` : ''}</div>
          <div style="font-size:50px">${r.emoji}</div></div>`, r.color)}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${p.role === 'cupid' ? 'Sevgililəri seç 💘' : last ? 'Gecəni başlat' : 'Növbətiyə ver'}</button>
      </div>`, {
      ...common,
      next: () => {
        const go = () => { if (last) nightIntro(); else { S.idx++; card(); } };
        if (p.role === 'cupid') cupidPick(p, go); else go();
      },
    }, { cls });
    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  function cupidPick(p, then) {
    const sel = [];
    const draw = () => render(`
      ${topbar('Kupidon')}
      <div class="stack grow">
        <div class="center"><h2>İki sevgili seç 💘</h2><div class="muted">Onlar gecə bunu öyrənəcəklər</div></div>
        <div class="targets">${S.players.map((q) => `<button class="target ${sel.includes(q.name) ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}<span class="tname">${esc(q.name)}${q === p ? ' (sən)' : ''}</span></button>`).join('')}</div>
        <div class="grow"></div>
        <button class="btn" data-act="ok" ${sel.length === 2 ? '' : 'disabled'}>Təsdiqlə</button>
      </div>`, {
      ...common,
      pick: (n) => {
        n = decodeURIComponent(n);
        const i = sel.indexOf(n);
        if (i >= 0) sel.splice(i, 1); else { if (sel.length === 2) sel.shift(); sel.push(n); }
        vibrate(15); draw();
      },
      ok: () => { S.lovers = sel.slice(); then(); },
    }, { cls });
    draw();
  }

  // ---------- Night ----------
  function nightIntro() {
    S.round++;
    S.phase = 'night';
    // Everyone alive takes a turn (so roles stay hidden). The witch must act after the wolves to see their victim.
    let order = shuffle(alive());
    const witch = order.find((p) => p.role === 'witch');
    if (witch) {
      const lastWolf = Math.max(...order.map((p, i) => (isWolf(p) ? i : -1)));
      const wi = order.indexOf(witch);
      if (wi < lastWolf) {
        order.splice(wi, 1);
        const at = lastWolf + Math.floor(Math.random() * (order.length - lastWolf + 1));
        order.splice(at, 0, witch);
      }
    }
    S.night = { order, idx: 0, votes: {}, guard: null, heal: false, poison: null, convert: false };
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass"><div style="font-size:80px">🌕</div><h2>Kəndə gecə düşdü</h2>
        <p class="muted">Telefon hər sağ oyunçuya növbə ilə veriləcək. Hər kəs nəsə seçir ki, kimin rolu olduğu bilinməsin. Səssiz!</p></div>
      <button class="btn" data-act="go">Başla</button>`, { ...common, go: nextNight }, { cls: ncls });
  }
  function nextNight() {
    const N = S.night;
    if (N.idx >= N.order.length) return morning();
    const p = N.order[N.idx];
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass"><div class="muted">Telefonu ver:</div>${avatar(p.name, 'big-avatar')}<div class="who">${esc(p.name)}</div>
        <div class="muted">Başqaları ekrana baxmasın 👀</div></div>
      <button class="btn" data-act="ready">Mən ${esc(p.name)}-am</button>`, {
      ...common, ready: () => { vibrate(); loverNotice(p, () => nightAction(p)); },
    }, { cls: ncls });
  }
  const done = () => { S.night.idx++; nextNight(); };

  function loverNotice(p, then) {
    if (p.converted) {
      p.converted = false;
      const pack = alive().filter((q) => isWolf(q) && q !== p).map((q) => esc(q.name)).join(', ');
      return render(`
        ${topbar(`Gecə ${S.round}`)}
        <div class="pass"><div style="font-size:80px">🌑🐺</div><h2>Sən canavara çevrildin!</h2>
          <p>Böyük Canavar səni dişlədi. Artıq canavarlar tərəfindəsən. Sürün: <strong>${pack}</strong></p></div>
        <button class="btn" data-act="ok">Anladım</button>`, { ...common, ok: () => loverNotice(p, then) }, { cls: ncls });
    }
    if (S.round !== 1 || !S.lovers || !S.lovers.includes(p.name)) return then();
    const other = S.lovers.find((n) => n !== p.name);
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass"><div style="font-size:80px">💘</div><h2>Sən aşiq oldun!</h2>
        <p>Kupidon səni <strong>${esc(other)}</strong> ilə sevgili etdi. Biriniz ölsə, digəri də ölür. Sona ikiniz qalsanız, qalib sizsiniz.</p></div>
      <button class="btn" data-act="ok">Anladım</button>`, { ...common, ok: then }, { cls: ncls });
  }

  function pick(p, opts) {
    let sel = null;
    const draw = () => render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="stack grow">
        <div class="center"><span class="muted">${roleLabel(p)}</span><h2>${opts.title}</h2>${opts.sub ? `<div class="muted" style="font-size:14px">${opts.sub}</div>` : ''}</div>
        <div class="targets">
          ${opts.list.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}" ${opts.disabled && opts.disabled(q) ? 'disabled' : ''}>
            ${avatar(q.name)}<span class="tname">${esc(q.name)}${q === p ? ' (sən)' : ''}</span></button>`).join('')}
          ${opts.skip ? `<button class="target ${sel === '__skip' ? 'sel' : ''}" data-act="pick:__skip"><div class="avatar" style="background:var(--card2)">🚫</div><span class="tname">${opts.skip}</span></button>` : ''}
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Təsdiqlə</button>
      </div>`, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      confirm: () => opts.onPick(sel === '__skip' ? null : sel),
    }, { cls: ncls });
    draw();
  }

  const wolfTarget = () => {
    const e = Object.entries(S.night.votes);
    if (!e.length) return null;
    const max = Math.max(...e.map((x) => x[1]));
    const top = e.filter((x) => x[1] === max).map((x) => x[0]);
    if (!S.night.wolfTarget || !top.includes(S.night.wolfTarget)) S.night.wolfTarget = top[Math.floor(Math.random() * top.length)];
    return S.night.wolfTarget;
  };

  function nightAction(p) {
    const N = S.night;
    const others = alive().filter((q) => q !== p);
    const dummy = () => pick(p, { title: 'Kimdən şübhələnirsən? 🤔', sub: 'Bu seçim heç nəyə təsir etmir.', list: others, onPick: done });
    switch (p.role) {
      case 'wolf':
      case 'alpha': {
        const pack = alive().filter((q) => isWolf(q) && q !== p).map((q) => q.name);
        return pick(p, { title: 'Kimi yeyirsiniz? 🐺', sub: pack.length ? `Sürü: ${pack.map(esc).join(', ')}. Fərqli seçsəniz, ən çox səs alan seçilir.` : '',
          list: alive().filter((q) => !isWolf(q)),
          onPick: (n) => {
            N.votes[n] = (N.votes[n] || 0) + 1;
            if (p.role === 'alpha' && !S.alphaUsed) {
              return sheetChoice('Bu qurbanı öldürmək yox, <strong>canavara çevirmək</strong> istəyirsən? (oyunda bir dəfə)', 'Çevir 🐺', 'Yox, öldür',
                (yes) => { if (yes) N.convert = true; done(); });
            }
            done();
          } });
      }
      case 'seer':
        return pick(p, { title: 'Kimə baxırsan? 🔮', list: others, onPick: (n) => {
          const t = byName(n);
          const bad = t.role === 'wolf'; // the alpha wolf looks like a villager
          render(`${topbar(`Gecə ${S.round}`)}
            <div class="pass"><div class="banner" style="background:${bad ? 'var(--red)' : 'var(--green)'};width:100%"><div class="emoji">${bad ? '🐺' : '🧑‍🌾'}</div>
              <h2>${esc(n)}</h2><div style="font-size:18px;font-weight:700">${bad ? 'CANAVARDIR!' : 'Canavar deyil'}</div></div>
              <p class="muted">Yadda saxla və heç kimə göstərmə.</p></div>
            <button class="btn" data-act="ok">Gizlət</button>`, { ...common, ok: done }, { cls: ncls });
        } });
      case 'guard':
        return pick(p, { title: 'Kimi qoruyursan? 🛡️', sub: S.lastGuard ? `Dünən ${esc(S.lastGuard)}-ı qorudun, bu gecə olmaz.` : '',
          list: alive(), disabled: (q) => q.name === S.lastGuard, onPick: (n) => { N.guard = n; done(); } });
      case 'witch': return witchTurn(p);
      default: return dummy();
    }
  }

  function sheetChoice(text, yes, no, cb) {
    render(`${topbar(`Gecə ${S.round}`)}
      <div class="pass"><p style="font-size:19px">${text}</p></div>
      <button class="btn" data-act="y">${yes}</button><button class="btn secondary" data-act="n" style="margin-top:8px">${no}</button>`,
    { ...common, y: () => cb(true), n: () => cb(false) }, { cls: ncls });
  }

  function witchTurn(p) {
    const N = S.night;
    const victim = wolfTarget();
    const poisonStep = () => {
      if (!S.potions.death) return pick(p, { title: 'Kimdən şübhələnirsən? 🤔', sub: 'İksirlərin bitib.', list: alive().filter((q) => q !== p), onPick: done });
      pick(p, { title: 'Ölüm iksiri ☠️', sub: 'Kimisə zəhərləmək istəyirsən? (oyunda bir dəfə)', list: alive().filter((q) => q !== p), skip: 'İstifadə etmə',
        onPick: (n) => { if (n) { N.poison = n; S.potions.death = false; } done(); } });
    };
    if (victim && S.potions.life) {
      return sheetChoice(`Bu gecə canavarlar <strong>${esc(victim)}</strong>-ı seçdi. Həyat iksiri ilə xilas edirsən?`, 'Xilas et 🧪', 'Yox',
        (yes) => { if (yes) { N.heal = true; S.potions.life = false; } poisonStep(); });
    }
    if (victim && !S.potions.life) App.toast(`Canavarların qurbanı: ${victim}`);
    poisonStep();
  }

  // ---------- Morning ----------
  function morning() {
    const N = S.night;
    S.phase = 'morning';
    S.lastGuard = N.guard;
    const deaths = [];
    const notes = [];
    const victim = wolfTarget();
    if (victim) {
      const v = byName(victim);
      if (N.heal || N.guard === victim) notes.push('🛡️ Kimsə gecə xilas edildi.');
      else if (N.convert) { v.role = 'wolf'; v.converted = true; S.alphaUsed = true; notes.push('🌑 Bu gecə heç kim ölmədi… amma nəsə dəyişdi.'); }
      else if (v.role === 'elder' && !S.elderHit) { S.elderHit = true; notes.push('🛡️ Kimsə gecə hücumdan sağ çıxdı.'); }
      else deaths.push([victim, 'canavarlar tərəfindən parçalandı']);
    }
    if (N.poison && !deaths.some((d) => d[0] === N.poison)) deaths.push([N.poison, 'zəhərlənmiş tapıldı']);
    S.pending = deaths;
    S.items = notes.map((t) => `<div class="banner" style="background:var(--green)"><p style="margin:0;font-size:17px">${t}</p></div>`);
    S.after = () => {
      render(`
        ${topbar('Səhər')}
        <div class="stack grow">
          <div class="center"><div style="font-size:56px">☀️</div><h2>Kənd oyanır…</h2></div>
          <div class="stack" style="gap:10px">${S.items.length ? S.items.join('') : '<div class="banner" style="background:var(--card2)"><div class="emoji">🌅</div><h2>Sakit gecə</h2><p>Heç kim ölmədi.</p></div>'}</div>
          <div class="grow"></div>
          <button class="btn" data-act="next">Davam et</button>
        </div>`, { ...common, next: () => checkWin() || discussion() }, { cls });
    };
    if (!deaths.length) S.log.push(`Gecə ${S.round}: heç kim ölmədi`);
    processDeaths();
  }

  // Kill everyone in S.pending, chaining lovers and the hunter's last shot, then call S.after()
  function processDeaths() {
    const next = S.pending.shift();
    if (!next) return S.after();
    const [name, why] = next;
    const p = byName(name);
    if (!p.alive) return processDeaths();
    p.alive = false;
    const rv = S.settings.revealRole;
    S.log.push(`${S.phase === 'morning' ? `Gecə ${S.round}` : `Gün ${S.round}`}: ${p.name} ${why}${rv ? ` (${ROLES[p.role].name})` : ''}`);
    S.items.push(`<div class="banner" style="background:var(--red)"><div class="emoji">💀</div><h2>${esc(p.name)}</h2><p>${why}${rv ? `<br>O, <strong>${roleLabel(p)}</strong> idi.` : ''}</p></div>`);
    if (S.lovers && S.lovers.includes(p.name)) {
      const other = byName(S.lovers.find((n) => n !== p.name));
      if (other && other.alive) S.pending.push([other.name, 'sevgilisinin ardınca kədərdən öldü 💔']);
    }
    if (p.role === 'hunter') {
      const targets = alive();
      if (!targets.length) return processDeaths();
      let sel = null;
      const draw = () => render(`
        ${topbar('Ovçunun son atəşi')}
        <div class="stack grow">
          <div class="center"><div style="font-size:60px">🏹</div><h2>${esc(p.name)} Ovçu idi!</h2><div class="muted">Ölməzdən əvvəl birini özü ilə aparır</div></div>
          <div class="targets">${targets.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}<span class="tname">${esc(q.name)}</span></button>`).join('')}</div>
          <div class="grow"></div>
          <button class="btn" data-act="ok" ${sel ? '' : 'disabled'}>Atəş! 🏹</button>
        </div>`, {
        ...common,
        pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
        ok: () => { S.pending.unshift([sel, 'ovçu tərəfindən vuruldu']); processDeaths(); },
      }, { cls });
      return draw();
    }
    processDeaths();
  }

  // ---------- Day ----------
  function discussion() {
    S.phase = 'day';
    let left = S.settings.discussSec;
    stopTimer();
    render(`
      ${topbar(`Gün ${S.round}`)}
      <div class="stack grow">
        <div class="center"><h2>Müzakirə 🗣️</h2><div class="muted">Canavarlar kimdir?</div></div>
        <div class="timer" id="t">${fmt(left)}</div>
        <div class="row"><button class="btn secondary" data-act="add">+30 san</button><button class="btn secondary" data-act="pause">Dayandır</button></div>
        <div class="card"><strong>Sağ qalanlar (${alive().length})</strong>
          <div class="targets" style="margin-top:10px">${alive().map((q) => `<div class="target">${avatar(q.name)}<span class="tname">${esc(q.name)}${q.revealed ? ' 🤪' : ''}</span></div>`).join('')}</div></div>
        ${S.log.length ? `<div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
        <div class="grow"></div>
        <button class="btn" data-act="vote">Səsverməyə keç</button>
      </div>`, {
      ...common,
      add: () => { left += 30; paint(); },
      pause: (_, __, btn) => { if (timer) { stopTimer(); btn.textContent = 'Davam et'; } else { tick(); btn.textContent = 'Dayandır'; } },
      vote: () => { stopTimer(); voteIntro(); },
    }, { cls });
    const paint = () => { const t = document.getElementById('t'); if (t) t.textContent = fmt(left); };
    const tick = () => { timer = setInterval(() => { left = Math.max(0, left - 1); paint(); if (!left) { stopTimer(); vibrate([200, 100, 200]); } }, 1000); };
    tick();
  }

  function voteIntro() {
    S.phase = 'vote';
    S.vote = { order: alive().filter((p) => !p.revealed), idx: 0, votes: {} };
    render(`
      ${topbar('Səsvermə')}
      <div class="pass"><div style="font-size:80px">🗳️</div><h2>Gizli səsvermə</h2>
        <p class="muted">Telefon növbə ilə hər sağ oyunçuya veriləcək. Ən çox səs alan kənddən qovulur. Bərabər səs olarsa, heç kim çıxmır.</p></div>
      <button class="btn" data-act="go">Başla</button>`, { ...common, go: nextVote }, { cls });
  }
  function nextVote() {
    const V = S.vote;
    if (V.idx >= V.order.length) return voteResult();
    const p = V.order[V.idx];
    render(`
      ${topbar('Səsvermə')}
      <div class="pass"><div class="muted">Telefonu ver:</div>${avatar(p.name, 'big-avatar')}<div class="who">${esc(p.name)}</div></div>
      <button class="btn" data-act="ready">Mən ${esc(p.name)}-am — səs ver</button>`, { ...common, ready: () => castVote(p) }, { cls });
  }
  function castVote(p) {
    let sel = null;
    const draw = () => render(`
      ${topbar('Səsvermə')}
      <div class="stack grow">
        <div class="center"><h2>Kimi qovursan?</h2><div class="muted">${esc(p.name)}, səsin gizlidir</div></div>
        <div class="targets">
          ${alive().filter((q) => q !== p).map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}<span class="tname">${esc(q.name)}</span></button>`).join('')}
          <button class="target ${sel === '__skip' ? 'sel' : ''}" data-act="pick:__skip"><div class="avatar" style="background:var(--card2)">🚫</div><span class="tname">Heç kim</span></button>
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Səs ver</button>
      </div>`, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      confirm: () => { S.vote.votes[sel] = (S.vote.votes[sel] || 0) + 1; S.vote.idx++; nextVote(); },
    }, { cls });
    draw();
  }

  function voteResult() {
    const entries = Object.entries(S.vote.votes).sort((a, b) => b[1] - a[1]);
    const [topName, topVotes] = entries[0];
    const tie = entries.length > 1 && entries[1][1] === topVotes;
    const out = !tie && topName !== '__skip' ? byName(topName) : null;
    const tally = entries.map(([n, c]) => `<div class="player-row">${n === '__skip' ? '<div class="avatar" style="background:var(--card2)">🚫</div>' : avatar(n)}
      <span class="pname">${n === '__skip' ? 'Heç kim' : esc(n)}</span><strong>${c} səs</strong></div>`).join('');
    S.items = [];
    S.after = () => render(`
      ${topbar('Nəticə')}
      <div class="stack grow">
        <div class="stack" style="gap:10px">${S.items.join('')}</div>
        <div class="stack" style="gap:8px">${tally}</div>
        <div class="grow"></div>
        <button class="btn" data-act="next">Davam et</button>
      </div>`, { ...common, next: () => checkWin() || nightIntro() }, { cls });
    if (!out) {
      S.log.push(`Gün ${S.round}: heç kim qovulmadı`);
      S.items.push(`<div class="banner" style="background:var(--card2)"><div class="emoji">🤷</div><h2>Heç kim qovulmadı</h2><p>${tie ? 'Səslər bərabər bölündü.' : 'Kənd heç kimi qovmadı.'}</p></div>`);
      return S.after();
    }
    if (out.role === 'idiot' && !S.idiotUsed) {
      S.idiotUsed = true; out.revealed = true;
      S.log.push(`Gün ${S.round}: ${out.name} Kənd axmağı çıxdı və sağ qaldı`);
      S.items.push(`<div class="banner" style="background:${ROLES.idiot.color}"><div class="emoji">🤪</div><h2>${esc(out.name)} Kənd axmağıdır!</h2><p>Kənd onu bağışladı. Artıq səs verə bilməz.</p></div>`);
      return S.after();
    }
    S.pending = [[out.name, 'səsvermə ilə kənddən qovuldu']];
    processDeaths();
  }

  // ---------- End ----------
  function checkWin() {
    const a = alive();
    const w = a.filter(isWolf).length;
    if (!a.length) { gameOver('none'); return true; }
    if (S.lovers && a.length === 2 && a.every((p) => S.lovers.includes(p.name))) { gameOver('lovers'); return true; }
    if (!w) { gameOver('village'); return true; }
    if (w >= a.length - w) { gameOver('wolves'); return true; }
    return false;
  }

  function gameOver(winner) {
    stopTimer();
    S.phase = 'over';
    const W = {
      village: { t: 'Kənd qalib gəldi!', d: 'Bütün canavarlar tapıldı.', e: '🏡', bg: 'linear-gradient(135deg,#065f46,#22c55e)' },
      wolves: { t: 'Canavarlar qalib gəldi!', d: 'Kənd canavarların əlinə keçdi.', e: '🐺', bg: 'linear-gradient(135deg,#1e1b4b,#7c3aed)' },
      lovers: { t: 'Sevgililər qalib gəldi!', d: 'Sona yalnız iki sevgili qaldı.', e: '💘', bg: 'linear-gradient(135deg,#9d174d,#f472b6)' },
      none: { t: 'Heç kim sağ qalmadı', d: 'Kənd boş qaldı.', e: '🕯️', bg: 'linear-gradient(135deg,#1f2937,#4b5563)' },
    }[winner];
    render(`
      ${topbar('Oyun bitdi')}
      <div class="stack grow">
        <div class="banner" style="background:${W.bg}"><div class="emoji">${W.e}</div><h2>${W.t}</h2><p>${W.d}</p></div>
        <div class="card"><strong>Rollar</strong><div class="stack" style="gap:8px;margin-top:10px">
          ${S.players.map((p) => `<div class="player-row" style="background:var(--card2);${p.alive ? '' : 'opacity:.55'}">${avatar(p.name)}
            <span class="pname">${esc(p.name)}${p.alive ? '' : ' 💀'}${S.lovers && S.lovers.includes(p.name) ? ' 💘' : ''}</span><span class="nowrap">${roleLabel(p)}</span></div>`).join('')}
        </div></div>
        <div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
        <button class="btn" data-act="again">Yenidən oyna</button>
        <button class="btn secondary" data-act="home">Ana səhifə</button>
      </div>`, { ...common, again: deal, home: () => { S = null; App.home(); } }, { cls });
  }

  function rules() {
    sheet(`<h2>Canavar necə oynanılır? 🐺</h2>
      <p><strong>Məqsəd:</strong> Kənd bütün canavarları tapmalıdır. Canavarlar isə sayca kəndlilərə bərabər olana qədər gizli qalmalıdır.</p>
      <p><strong>Gecə:</strong> Telefon hər sağ oyunçuya növbə ilə verilir. Canavarlar qurban seçir, xüsusi rollar güclərini işlədir, qalanlar isə saxta seçim edir.</p>
      <p><strong>Səhər:</strong> Gecə baş verənlər elan olunur.</p>
      <p><strong>Gündüz:</strong> Müzakirə, sonra gizli səsvermə. Ən çox səs alan qovulur, bərabərlikdə heç kim.</p>
      <p><strong>Ölülər</strong> danışmır və səs vermir! 🤐</p>
      <h3 style="margin-top:18px">Rollar</h3>
      ${Object.values(ROLES).map((r) => `<p>${r.emoji} <strong>${r.name}:</strong> ${r.desc}</p>`).join('')}
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('werewolf', { start });
})();
