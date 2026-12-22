// Mafiya — pass-the-phone night/day game with classic extra roles (Don, Kamikadze, Manyak, Məşuqə, Snayper…)
(() => {
  const { render, esc, avatar, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  // team: town | mafia | solo
  const ROLES = {
    mafia: { name: 'Mafiya', emoji: '🔫', team: 'mafia', color: 'linear-gradient(135deg,#450a0a,#b91c1c)', short: 'Gecə birini öldürür',
      desc: 'Hər gecə digər mafiyalarla birlikdə bir nəfəri öldür. Gündüz özünü dinc sakin kimi göstər. Sayca qalanlara bərabər olanda qalib gəlirsiniz.' },
    don: { name: 'Don', emoji: '🎩', team: 'mafia', color: 'linear-gradient(135deg,#1c1917,#7f1d1d)', short: 'Mafiyanın başçısı, Komissarı axtarır',
      desc: 'Mafiyanın başçısısan. Gecə mafiya ilə birlikdə öldürmə seçiminə qatılırsan (bərabərlikdə sənin seçimin keçir). Sonra bir nəfəri yoxlayıb onun Komissar olub-olmadığını öyrənirsən.' },
    detective: { name: 'Komissar', emoji: '🔍', team: 'town', color: 'linear-gradient(135deg,#1e3a8a,#3b82f6)', short: 'Gecə birini yoxlayır',
      desc: 'Hər gecə bir nəfəri yoxla: mafiyadır, manyakdır, yoxsa dinc sakin? Şəhərə kömək et, amma özünü çox erkən açma.' },
    doctor: { name: 'Həkim', emoji: '💉', team: 'town', color: 'linear-gradient(135deg,#065f46,#10b981)', short: 'Gecə birini qoruyur',
      desc: 'Hər gecə bir nəfəri müalicə et. Mafiya, Manyak və ya Snayper onu seçsə, sağ qalacaq. Özünü də qoruya bilərsən.' },
    mistress: { name: 'Məşuqə', emoji: '💋', team: 'town', color: 'linear-gradient(135deg,#831843,#ec4899)', short: 'Birinin gecə hərəkətini bloklayır',
      desc: 'Hər gecə birinin yanına get. O adam həmin gecə öldürülə bilməz (alibisi var), amma onun öz gecə hərəkəti də ləğv olunur. Komissarın yoxlaması bloklanmır.' },
    sniper: { name: 'Snayper', emoji: '🎯', team: 'town', color: 'linear-gradient(135deg,#14532d,#65a30d)', short: 'Oyunda bir dəfə atəş açır',
      desc: 'Bütün oyunda bir güllən var. İstənilən gecə birini vura bilərsən. Səhv adamı vursan, şəhər bir nəfər itirir, ona görə diqqətli ol!' },
    kamikaze: { name: 'Kamikadze', emoji: '💣', team: 'town', color: 'linear-gradient(135deg,#7c2d12,#f97316)', short: 'Bir dəfə partlayır',
      desc: 'Oyunda bir dəfə, gecə birini seçib partlaya bilərsən. O mafiya və ya manyakdırsa, ikiniz də ölürsünüz. Dinc sakindirsə, yalnız sən ölürsən.' },
    maniac: { name: 'Manyak', emoji: '🔪', team: 'solo', color: 'linear-gradient(135deg,#3b0764,#7e22ce)', short: 'Tək oynayır, hər gecə öldürür',
      desc: 'Heç kimin tərəfində deyilsən. Hər gecə bir nəfəri öldür. Sonda yalnız sən və ən çox bir nəfər qalsa, qalib sənsən.' },
    civilian: { name: 'Dinc sakin', emoji: '🙂', team: 'town', color: 'linear-gradient(135deg,#374151,#6b7280)', short: 'Gündüz səs verir',
      desc: 'Xüsusi gücün yoxdur, amma səsin var. Müzakirədə mafiyanı tap və gündüz səsvermədə onu çıxar.' },
  };
  const SPECIALS = ['don', 'detective', 'doctor', 'mistress', 'sniper', 'kamikaze', 'maniac'];

  const SKEY = 'og_mafia_v2';
  const DEFAULTS = { mafia: 1, randomMafia: false, specials: { detective: true, doctor: true }, revealRole: true, discussSec: 180 };
  const loadSettings = () => {
    try { const s = JSON.parse(localStorage.getItem(SKEY)); return { ...DEFAULTS, ...s, specials: { ...DEFAULTS.specials, ...(s && s.specials) } }; }
    catch (_) { return { ...DEFAULTS, specials: { ...DEFAULTS.specials } }; }
  };
  const saveSettings = () => localStorage.setItem(SKEY, JSON.stringify(S.settings));

  let S = null;
  let timer = null;
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cls = 'mafia-theme';

  const alive = () => S.players.filter((p) => p.alive);
  const isMafia = (p) => ROLES[p.role].team === 'mafia';
  const maxMafia = (n) => Math.max(1, Math.floor((n - 1) / 3));
  const byName = (n) => S.players.find((q) => q.name === n);
  const roleLabel = (p) => `${ROLES[p.role].emoji} ${ROLES[p.role].name}`;

  const topbar = (title) => `
    <div class="topbar"><button class="icon-btn" data-act="exit">‹</button><div class="title">${esc(title)}</div>
      <button class="icon-btn" data-act="rules">?</button></div>`;
  const common = {
    exit: () => {
      const leave = () => { stopTimer(); S = null; App.home(); };
      if (!S || ['intro', 'setup', 'over'].includes(S.phase)) leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  // ---------- Intro / players / roles ----------
  function start() {
    S = { phase: 'intro', settings: loadSettings() };
    render(`
      ${topbar('Mafiya')}
      <div class="stack grow">
        <div class="center" style="font-size:96px;line-height:1.1">🌙</div>
        <div>
          <h1>Mafiya</h1>
          <div class="muted" style="font-size:17px">Gecə mafiya ov edir, gündüz şəhər səs verir. Telefon əl-ələ ötürülür, aparıcıya ehtiyac yoxdur.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
            <span class="pill">5–20 oyunçu</span><span class="pill">20+ dəq</span><span class="pill">#Aldatma</span>
          </div>
        </div>
        <div class="card" style="padding:4px 14px">
          ${['mafia', 'don', 'detective', 'doctor', 'mistress', 'sniper', 'kamikaze', 'maniac', 'civilian'].map((id) => roleRow(id, '')).join('')}
        </div>
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>
    `, { ...common, info: roleInfo, go: players }, { cls });
  }

  function roleRow(id, right) {
    const r = ROLES[id];
    return `<div class="role-row">
      <div class="role-ic" style="background:${r.color}">${r.emoji}</div>
      <div class="grow"><div class="rn">${r.name} <button class="info" data-act="info:${id}">i</button></div><div class="rs">${r.short}</div></div>
      ${right}</div>`;
  }
  const roleInfo = (id) => {
    const r = ROLES[id];
    const team = { town: '🏙️ Şəhər tərəfi', mafia: '🔫 Mafiya tərəfi', solo: '🎭 Tək oynayır' }[r.team];
    sheet(`<div class="center"><div style="font-size:84px">${r.emoji}</div></div>
      <h2>${r.name}</h2><div class="pill">${team}</div><p>${r.desc}</p>`);
  };

  function players() {
    S.phase = 'setup';
    App.ui.players({
      title: 'Mafiya', recommended: 5, cls,
      warnText: 'Mafiya 5 və ya daha çox oyunçu ilə daha maraqlıdır',
      onBack: start, onHelp: rules,
      onNext: (list) => { S.names = list; roles(); },
    });
  }

  function specialCount() { return SPECIALS.filter((id) => S.settings.specials[id]).length; }

  function roles() {
    S.phase = 'setup';
    const n = S.names.length;
    const st = S.settings;
    st.mafia = Math.max(1, Math.min(st.mafia, maxMafia(n)));
    const mafiaSlots = st.randomMafia ? maxMafia(n) : st.mafia;
    const civ = n - mafiaSlots - specialCount();
    render(`
      ${topbar('Mafiya')}
      <div class="stack grow">
        <div class="section-title" style="margin:4px 0 0">Aktiv rollar · ${n} oyunçu</div>
        <div class="card" style="padding:4px 14px">
          ${roleRow('mafia', `<div class="ctrl" style="${st.randomMafia ? 'opacity:.35;pointer-events:none' : ''}"><button data-act="m:-1">−</button><span class="val">×${st.mafia}</span><button data-act="m:1">+</button></div>`)}
          <div class="opt"><div class="grow"><div class="opt-t">🎲 Təsadüfi mafiya sayı</div><div class="opt-d">1–${maxMafia(n)} arası, neçə olduğunu heç kim bilmir</div></div>
            <button class="switch ${st.randomMafia ? 'on' : ''}" data-act="rm"></button></div>
          ${roleRow('civilian', `<span class="val" style="font-weight:800">×${Math.max(0, civ)}</span>`)}
        </div>
        <div class="section-title" style="margin:8px 0 0">Xüsusi rollar <span class="pill" style="text-transform:none;letter-spacing:0">🔓 Hamısı açıqdır</span></div>
        <div class="card" style="padding:4px 14px">
          ${SPECIALS.map((id) => roleRow(id, `<button class="switch ${st.specials[id] ? 'on' : ''}" data-act="t:${id}"></button>`)).join('')}
        </div>
        <div class="section-title" style="margin:8px 0 0">Qaydalar</div>
        <div class="card" style="padding:0 14px">
          <div class="opt"><div class="grow opt-t">⏱️ Müzakirə vaxtı</div>
            <div class="ctrl"><button data-act="time:-30">−</button><span class="val" style="min-width:52px">${fmt(st.discussSec)}</span><button data-act="time:30">+</button></div></div>
          <div class="opt"><div class="grow"><div class="opt-t">👁️ Ölənin rolu açılsın</div><div class="opt-d">Ölən və ya çıxarılan oyunçunun rolu göstərilir</div></div>
            <button class="switch ${st.revealRole ? 'on' : ''}" data-act="rev"></button></div>
        </div>
        ${civ < 0 ? '<div class="center" style="color:var(--red)">Rollar oyunçu sayından çoxdur — bəzi rolları söndürün.</div>' : ''}
        <button class="btn" data-act="go" ${civ < 0 ? 'disabled' : ''}>Rolları payla</button>
      </div>
    `, {
      ...common, info: roleInfo,
      exit: players,
      m: (d) => { st.mafia = Math.max(1, Math.min(maxMafia(n), st.mafia + +d)); saveSettings(); roles(); },
      rm: () => { st.randomMafia = !st.randomMafia; saveSettings(); roles(); },
      t: (id) => { st.specials[id] = !st.specials[id]; saveSettings(); roles(); },
      time: (d) => { st.discussSec = Math.max(30, Math.min(900, st.discussSec + +d)); saveSettings(); roles(); },
      rev: () => { st.revealRole = !st.revealRole; saveSettings(); roles(); },
      go: () => { if (civ >= 0) deal(); },
    }, { cls });
  }

  // ---------- Deal & secret cards ----------
  function deal() {
    const st = S.settings;
    const n = S.names.length;
    const k = st.randomMafia ? 1 + Math.floor(Math.random() * maxMafia(n)) : st.mafia;
    const pool = [];
    for (let i = 0; i < k; i++) pool.push('mafia');
    SPECIALS.forEach((id) => { if (st.specials[id]) pool.push(id); });
    while (pool.length < n) pool.push('civilian');
    const dealt = shuffle(pool);
    S.players = S.names.map((name, i) => ({ name, role: dealt[i], alive: true, used: false }));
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
    let extra = '';
    if (isMafia(p)) {
      const team = S.players.filter((q) => isMafia(q) && q !== p).map((q) => `${esc(q.name)} (${ROLES[q.role].name})`);
      extra = team.length ? `Komandan: <strong>${team.join(', ')}</strong>` : 'Sən tək mafiyasan.';
    }
    render(`
      ${topbar('Rollar')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(p.name, `<div class="row" style="align-items:flex-start">
            <div class="grow"><div class="rname">${r.name}</div><div class="rdesc">${r.desc}</div>
              ${extra ? `<div class="rdesc" style="margin-top:8px">${extra}</div>` : ''}</div>
            <div style="font-size:54px">${r.emoji}</div></div>`, r.color)}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${last ? 'Gecəni başlat' : 'Növbətiyə ver'}</button>
      </div>
    `, {
      ...common,
      next: () => { if (last) nightIntro(); else { S.idx++; card(); } },
    }, { cls });
    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  // ---------- Night ----------
  function nightIntro() {
    S.round++;
    S.phase = 'night';
    S.night = { order: shuffle(alive()), idx: 0, mafiaVotes: {}, /* voter -> target */ maniac: null, save: null, visit: null, visitor: null, sniper: null, kamikaze: null, kamikazeBy: null };
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass">
        <div style="font-size:80px">🌙</div>
        <h2>Gecə düşdü</h2>
        <p class="muted">Telefon hər sağ oyunçuya növbə ilə veriləcək. Hər kəs ekranda nəsə seçir — belə ki, kimin xüsusi rolu olduğu bilinməsin. Səssiz olun!</p>
      </div>
      <button class="btn" data-act="go">Başla</button>
    `, { ...common, go: nextNight }, { cls: 'night-bg ' + cls });
  }

  function nextNight() {
    const N = S.night;
    if (N.idx >= N.order.length) return morning();
    passTo(N.order[N.idx]);
  }
  const done = () => { S.night.idx++; nextNight(); };

  function passTo(p) {
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass">
        <div class="muted">Telefonu ver:</div>
        ${avatar(p.name, 'big-avatar')}
        <div class="who">${esc(p.name)}</div>
        <div class="muted">Başqaları ekrana baxmasın 👀</div>
      </div>
      <button class="btn" data-act="ready">Mən ${esc(p.name)}-am</button>
    `, { ...common, ready: () => { vibrate(); nightAction(p); } }, { cls: 'night-bg ' + cls });
  }

  // Generic pick screen. opts: { title, sub, list, skip (label|null), onPick(name|null) }
  function pick(p, opts) {
    let sel = null;
    const draw = () => render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="stack grow">
        <div class="center"><span class="muted">${roleLabel(p)}</span><h2>${opts.title}</h2>
          ${opts.sub ? `<div class="muted" style="font-size:14px">${opts.sub}</div>` : ''}</div>
        <div class="targets">
          ${opts.list.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">
            ${avatar(q.name)}<span class="tname">${esc(q.name)}${q === p ? ' (sən)' : ''}</span></button>`).join('')}
          ${opts.skip ? `<button class="target ${sel === '__skip' ? 'sel' : ''}" data-act="pick:__skip"><div class="avatar" style="background:var(--card2)">🚫</div><span class="tname">${opts.skip}</span></button>` : ''}
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Təsdiqlə</button>
      </div>
    `, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      confirm: () => opts.onPick(sel === '__skip' ? null : sel),
    }, { cls: 'night-bg ' + cls });
    draw();
  }

  function nightAction(p) {
    const N = S.night;
    const others = alive().filter((q) => q !== p);
    const dummy = () => pick(p, { title: 'Kimdən şübhələnirsən? 🤔', sub: 'Bu seçim heç nəyə təsir etmir — hamı eyni vaxt ekrana baxsın deyə.', list: others, onPick: done });
    switch (p.role) {
      case 'mafia':
        return pick(p, { title: 'Kimi öldürürsən? 🔫', sub: 'Mafiyalar fərqli seçsə, ən çox səs alan ölür (bərabərlikdə Donun seçimi).',
          list: alive().filter((q) => !isMafia(q)), onPick: (n) => { N.mafiaVotes[p.name] = n; done(); } });
      case 'don':
        return pick(p, { title: 'Kimi öldürürsən? 🎩', sub: 'Bərabərlik olsa, sənin seçimin keçir.',
          list: alive().filter((q) => !isMafia(q)),
          onPick: (n) => {
            N.mafiaVotes[p.name] = n;
            pick(p, { title: 'Kim Komissardır? 🔎', sub: 'Bir nəfəri yoxla.', list: others,
              onPick: (c) => result(byName(c).role === 'detective', c, 'KOMİSSARDIR!', 'Komissar deyil', '🔍', '🙂') });
          } });
      case 'detective':
        return pick(p, { title: 'Kimi yoxlayırsan? 🔍', sub: 'Onun kim olduğunu öyrənəcəksən.', list: others,
          onPick: (n) => {
            const t = byName(n);
            if (isMafia(t)) return result(true, n, 'MAFİYADIR!', '', '🔫', '');
            if (t.role === 'maniac') return result(true, n, 'MANYAKDIR!', '', '🔪', '');
            return result(false, n, '', 'Dinc sakindir', '', '😇');
          } });
      case 'doctor':
        return pick(p, { title: 'Kimi müalicə edirsən? 💉', sub: 'Bu gecə ona hücum olsa, sağ qalacaq.', list: alive(), onPick: (n) => { N.save = n; N.saver = p.name; done(); } });
      case 'mistress':
        return pick(p, { title: 'Kimin yanına gedirsən? 💋', sub: 'O, bu gecə öldürülməyəcək, amma öz gecə hərəkəti də ləğv olacaq.', list: others,
          onPick: (n) => { N.visit = n; done(); } });
      case 'sniper':
        if (p.used) return dummy();
        return pick(p, { title: 'Atəş açırsan? 🎯', sub: 'Bütün oyunda yalnız bir güllən var.', list: others, skip: 'Bu gecə yox',
          onPick: (n) => { if (n) { N.sniper = n; N.sniperBy = p.name; } done(); } });
      case 'kamikaze':
        if (p.used) return dummy();
        return pick(p, { title: 'Partlayırsan? 💣', sub: 'Seçdiyin mafiya və ya manyakdırsa, ikiniz də ölürsünüz. Deyilsə, yalnız sən ölürsən.', list: others, skip: 'Bu gecə yox',
          onPick: (n) => { if (n) { N.kamikaze = n; N.kamikazeBy = p.name; } done(); } });
      case 'maniac':
        return pick(p, { title: 'Kimi öldürürsən? 🔪', sub: 'Sən tək oynayırsan.', list: others, onPick: (n) => { N.maniac = n; N.maniacBy = p.name; done(); } });
      default:
        return dummy();
    }
  }

  function result(bad, name, badText, goodText, badEmoji, goodEmoji) {
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass">
        <div class="banner" style="background:${bad ? 'var(--red)' : 'var(--green)'};width:100%">
          <div class="emoji">${bad ? badEmoji : goodEmoji}</div>
          <h2>${esc(name)}</h2>
          <div style="font-size:18px;font-weight:700">${bad ? badText : goodText}</div>
        </div>
        <p class="muted">Bunu yadda saxla və heç kimə göstərmə.</p>
      </div>
      <button class="btn" data-act="ok">Gizlət</button>
    `, { ...common, ok: done }, { cls: 'night-bg ' + cls });
  }

  // ---------- Morning: resolve the night ----------
  function morning() {
    const N = S.night;
    S.phase = 'morning';
    const blocked = (name) => N.visit && name === N.visit; // the visited player's own action is cancelled
    const actorOf = (role) => S.players.find((q) => q.role === role && q.alive);

    // Mafia kill: votes from players who were not blocked
    const mafiaVoters = alive().filter((q) => isMafia(q) && !blocked(q.name));
    let mafiaVictim = null;
    if (mafiaVoters.length) {
      const tally = {};
      mafiaVoters.forEach((q) => { const t = N.mafiaVotes[q.name]; tally[t] = (tally[t] || 0) + 1; });
      const max = Math.max(...Object.values(tally));
      const top = Object.keys(tally).filter((t) => tally[t] === max);
      const don = mafiaVoters.find((q) => q.role === 'don');
      const donPick = don && N.mafiaVotes[don.name];
      mafiaVictim = top.includes(donPick) ? donPick : top[Math.floor(Math.random() * top.length)];
    }
    const doctor = actorOf('doctor');
    const save = doctor && !blocked(doctor.name) ? N.save : null;
    const attacks = [];
    if (mafiaVictim) attacks.push({ who: mafiaVictim, by: 'mafia' });
    if (N.maniac && !blocked(N.maniacBy)) attacks.push({ who: N.maniac, by: 'maniac' });
    if (N.sniper) {
      const sn = byName(N.sniperBy);
      if (!blocked(sn.name)) { sn.used = true; attacks.push({ who: N.sniper, by: 'sniper' }); }
    }

    const deaths = new Map();   // name -> reason
    const saved = [];
    attacks.forEach((a) => {
      if (a.who === save || a.who === N.visit) saved.push(a);
      else deaths.set(a.who, a.by);
    });
    // Kamikaze cannot be healed
    if (N.kamikaze && !blocked(N.kamikazeBy)) {
      const kz = byName(N.kamikazeBy);
      kz.used = true;
      const t = byName(N.kamikaze);
      deaths.set(kz.name, 'kamikaze');
      if (isMafia(t) || t.role === 'maniac') deaths.set(t.name, 'kamikaze');
    }

    const reasonText = { mafia: 'mafiya tərəfindən öldürüldü', maniac: 'manyakın qurbanı oldu', sniper: 'snayper tərəfindən vuruldu', kamikaze: 'partlayışda öldü' };
    const items = [];
    deaths.forEach((why, name) => {
      const v = byName(name);
      v.alive = false;
      S.log.push(`Gecə ${S.round}: ${v.name} ${reasonText[why]}${S.settings.revealRole ? ` (${ROLES[v.role].name})` : ''}`);
      items.push(`<div class="banner" style="background:var(--red)"><div class="emoji">${why === 'kamikaze' ? '💥' : '💀'}</div>
        <h2>${esc(v.name)}</h2><p>${reasonText[why]}${S.settings.revealRole ? `<br>O, <strong>${roleLabel(v)}</strong> idi.` : ''}</p></div>`);
    });
    if (saved.length) {
      S.log.push(`Gecə ${S.round}: ${saved.length} hücum dəf edildi`);
      items.push(`<div class="banner" style="background:var(--green)"><div class="emoji">🛡️</div>
        <h2>${saved.length > 1 ? `${saved.length} hücum` : 'Bir hücum'} dəf edildi</h2><p>Kimsə gecə xilas oldu.</p></div>`);
    }
    if (!items.length) {
      S.log.push(`Gecə ${S.round}: heç kim ölmədi`);
      items.push('<div class="banner" style="background:var(--card2)"><div class="emoji">🌅</div><h2>Sakit gecə</h2><p>Heç kim ölmədi.</p></div>');
    }
    render(`
      ${topbar('Səhər')}
      <div class="stack grow">
        <div class="center"><div style="font-size:56px">☀️</div><h2>Şəhər oyanır…</h2></div>
        <div class="stack" style="gap:10px">${items.join('')}</div>
        <div class="grow"></div>
        <button class="btn" data-act="next">Davam et</button>
      </div>
    `, { ...common, next: () => checkWin() || discussion() }, { cls });
  }

  // ---------- Day ----------
  function discussion() {
    S.phase = 'day';
    let left = S.settings.discussSec;
    stopTimer();
    render(`
      ${topbar(`Gün ${S.round}`)}
      <div class="stack grow">
        <div class="center"><h2>Müzakirə 🗣️</h2><div class="muted">Mafiya kimdir? Danışın, şübhələrinizi deyin.</div></div>
        <div class="timer" id="t">${fmt(left)}</div>
        <div class="row"><button class="btn secondary" data-act="add">+30 san</button><button class="btn secondary" data-act="pause">Dayandır</button></div>
        <div class="card">
          <strong>Sağ qalanlar (${alive().length})</strong>
          <div class="targets" style="margin-top:10px">${alive().map((q) => `<div class="target">${avatar(q.name)}<span class="tname">${esc(q.name)}</span></div>`).join('')}</div>
        </div>
        ${S.log.length ? `<div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
        <div class="grow"></div>
        <button class="btn" data-act="vote">Səsverməyə keç</button>
      </div>
    `, {
      ...common,
      add: () => { left += 30; paint(); },
      pause: (_, __, btn) => { if (timer) { stopTimer(); btn.textContent = 'Davam et'; } else { tick(); btn.textContent = 'Dayandır'; } },
      vote: () => { stopTimer(); voteIntro(); },
    }, { cls });
    const paint = () => { const t = document.getElementById('t'); if (t) t.textContent = fmt(left); };
    const tick = () => {
      timer = setInterval(() => {
        left = Math.max(0, left - 1); paint();
        if (left === 0) { stopTimer(); vibrate([200, 100, 200]); const t = document.getElementById('t'); if (t) t.style.color = 'var(--red)'; }
      }, 1000);
    };
    tick();
  }

  function voteIntro() {
    S.phase = 'vote';
    S.vote = { order: alive(), idx: 0, votes: {} };
    render(`
      ${topbar('Səsvermə')}
      <div class="pass">
        <div style="font-size:80px">🗳️</div>
        <h2>Gizli səsvermə</h2>
        <p class="muted">Telefon növbə ilə hər sağ oyunçuya veriləcək. Ən çox səs alan çıxarılır. Bərabər səs olarsa, heç kim çıxmır.</p>
      </div>
      <button class="btn" data-act="go">Başla</button>
    `, { ...common, go: nextVote }, { cls });
  }

  function nextVote() {
    const V = S.vote;
    if (V.idx >= V.order.length) return voteResult();
    const p = V.order[V.idx];
    render(`
      ${topbar('Səsvermə')}
      <div class="pass">
        <div class="muted">Telefonu ver:</div>
        ${avatar(p.name, 'big-avatar')}
        <div class="who">${esc(p.name)}</div>
      </div>
      <button class="btn" data-act="ready">Mən ${esc(p.name)}-am — səs ver</button>
    `, { ...common, ready: () => castVote(p) }, { cls });
  }

  function castVote(p) {
    let sel = null;
    const draw = () => render(`
      ${topbar('Səsvermə')}
      <div class="stack grow">
        <div class="center"><h2>Kimi çıxarırsan?</h2><div class="muted">${esc(p.name)}, səsin gizlidir</div></div>
        <div class="targets">
          ${alive().filter((q) => q !== p).map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}<span class="tname">${esc(q.name)}</span></button>`).join('')}
          <button class="target ${sel === '__skip' ? 'sel' : ''}" data-act="pick:__skip"><div class="avatar" style="background:var(--card2)">🚫</div><span class="tname">Heç kim</span></button>
        </div>
        <div class="grow"></div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Səs ver</button>
      </div>
    `, {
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
    let banner;
    if (out) {
      out.alive = false;
      S.log.push(`Gün ${S.round}: ${out.name} səsvermə ilə çıxarıldı${S.settings.revealRole ? ` (${ROLES[out.role].name})` : ''}`);
      banner = `<div class="banner" style="background:${S.settings.revealRole ? ROLES[out.role].color : 'var(--card2)'}">
        <div class="emoji">⚖️</div><h2>${esc(out.name)} çıxarıldı</h2>
        ${S.settings.revealRole ? `<p>O, <strong>${roleLabel(out)}</strong> idi.</p>` : ''}</div>`;
    } else {
      S.log.push(`Gün ${S.round}: heç kim çıxarılmadı`);
      banner = `<div class="banner" style="background:var(--card2)"><div class="emoji">🤷</div>
        <h2>Heç kim çıxarılmadı</h2><p>${tie ? 'Səslər bərabər bölündü.' : 'Şəhər heç kimi çıxarmamağa qərar verdi.'}</p></div>`;
    }
    render(`
      ${topbar('Nəticə')}
      <div class="stack grow">
        ${banner}
        <div class="stack" style="gap:8px">${tally}</div>
        <div class="grow"></div>
        <button class="btn" data-act="next">Davam et</button>
      </div>
    `, { ...common, next: () => checkWin() || nightIntro() }, { cls });
  }

  // ---------- End ----------
  function checkWin() {
    const a = alive();
    const m = a.filter(isMafia).length;
    const maniac = a.some((p) => p.role === 'maniac');
    if (!a.length) { gameOver('draw'); return true; }
    if (!m && !maniac) { gameOver('town'); return true; }
    if (m && m >= a.length - m) { gameOver('mafia'); return true; }
    if (maniac && !m && a.length <= 2) { gameOver('maniac'); return true; }
    return false;
  }

  function gameOver(winner) {
    stopTimer();
    S.phase = 'over';
    const W = {
      town: { t: 'Şəhər qalib gəldi!', d: 'Bütün cinayətkarlar tapıldı.', e: '🏆', bg: 'linear-gradient(135deg,#065f46,#22c55e)' },
      mafia: { t: 'Mafiya qalib gəldi!', d: 'Mafiya şəhəri ələ keçirdi.', e: '🔫', bg: 'linear-gradient(135deg,#450a0a,#dc2626)' },
      maniac: { t: 'Manyak qalib gəldi!', d: 'Manyak hamını aldatdı.', e: '🔪', bg: 'linear-gradient(135deg,#3b0764,#a855f7)' },
      draw: { t: 'Heç kim qalib gəlmədi', d: 'Şəhərdə heç kim sağ qalmadı.', e: '🕯️', bg: 'linear-gradient(135deg,#1f2937,#4b5563)' },
    }[winner];
    render(`
      ${topbar('Oyun bitdi')}
      <div class="stack grow">
        <div class="banner" style="background:${W.bg}"><div class="emoji">${W.e}</div><h2>${W.t}</h2><p>${W.d}</p></div>
        <div class="card"><strong>Rollar</strong>
          <div class="stack" style="gap:8px;margin-top:10px">
            ${S.players.map((p) => `<div class="player-row" style="background:var(--card2);${p.alive ? '' : 'opacity:.55'}">${avatar(p.name)}
              <span class="pname">${esc(p.name)}${p.alive ? '' : ' 💀'}</span><span class="nowrap">${roleLabel(p)}</span></div>`).join('')}
          </div></div>
        <div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
        <button class="btn" data-act="again">Yenidən oyna</button>
        <button class="btn secondary" data-act="home">Ana səhifə</button>
      </div>
    `, { ...common, again: deal, home: () => { S = null; App.home(); } }, { cls });
  }

  function rules() {
    sheet(`<h2>Necə oynanılır? 🌙</h2>
      <p><strong>Məqsəd:</strong> Şəhər mafiyanı (və manyakı) tapıb çıxarmalıdır. Mafiya isə sayca qalanlara bərabər olana qədər gizli qalmalıdır.</p>
      <p><strong>1. Rollar:</strong> Telefon əl-ələ ötürülür, hər kəs kartını gizlicə görür.</p>
      <p><strong>2. Gecə:</strong> Telefon hər sağ oyunçuya növbə ilə verilir. Hər kəs birini seçir: xüsusi rolu olanların seçimi işləyir, dinc sakinlərinki isə yox. Beləcə kimin rolu olduğu bilinmir.</p>
      <p><strong>3. Səhər:</strong> Gecə nə baş verdiyi elan olunur.</p>
      <p><strong>4. Gündüz:</strong> Müzakirə edin, sonra gizli səsvermə ilə birini çıxarın. Bərabər səs olarsa, heç kim çıxmır.</p>
      <p><strong>Ölülər</strong> danışmır və səs vermir! 🤐</p>
      <h3 style="margin-top:18px">Rollar</h3>
      ${Object.values(ROLES).map((r) => `<p>${r.emoji} <strong>${r.name}:</strong> ${r.desc}</p>`).join('')}
      <button class="btn" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  }

  App.register('mafia', { start });
})();
