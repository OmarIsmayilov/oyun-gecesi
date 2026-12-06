// Mafiya — pass-the-phone night/day / social deduction game
(() => {
  const { render, esc, avatar, shuffle, vibrate, Players } = App;

  const ROLES = {
    killer: { name: 'Qatil', emoji: '🔪', color: 'linear-gradient(135deg,#7f1d1d,#dc2626)',
      desc: 'Hər gecə bir nəfəri öldür. Gündüz özünü günahsız kimi göstər. Qatillər sayca qalanlara bərabər olanda qalib gəlirsiniz.' },
    detective: { name: 'Detektiv', emoji: '🔍', color: 'linear-gradient(135deg,#1e3a8a,#3b82f6)',
      desc: 'Hər gecə bir nəfəri yoxla və onun qatil olub-olmadığını öyrən. Şəhərə kömək et, amma özünü çox erkən açma.' },
    doctor: { name: 'Həkim', emoji: '💉', color: 'linear-gradient(135deg,#065f46,#10b981)',
      desc: 'Hər gecə bir nəfəri qoru. Qatil həmin şəxsi seçsə, o sağ qalacaq. Özünü də qoruya bilərsən.' },
    civilian: { name: 'Vətəndaş', emoji: '🙂', color: 'linear-gradient(135deg,#374151,#6b7280)',
      desc: 'Xüsusi gücün yoxdur, amma səsin var. Müzakirədə qatili tap və gündüz səsvermədə onu çıxar.' },
  };

  const DEFAULTS = { killers: 1, randomKillers: false, detective: true, doctor: true, revealRole: true, discussSec: 180 };
  const loadSettings = () => {
    try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('og_mafia_settings')) }; } catch (_) { return { ...DEFAULTS }; }
  };
  const saveSettings = () => localStorage.setItem('og_mafia_settings', JSON.stringify(S.settings));

  let S = null;       // game state
  let timer = null;   // discussion countdown
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };

  const alive = () => S.players.filter((p) => p.alive);
  const maxKillers = (n) => Math.max(1, Math.floor((n - 1) / 3));
  const roleCount = (r) => alive().filter((p) => p.role === r).length;

  const topbar = (title, back = true) => `
    <div class="topbar">
      ${back ? '<button class="icon-btn" data-act="exit">✕</button>' : '<span style="width:40px"></span>'}
      <div class="title">${esc(title)}</div>
      <button class="icon-btn" data-act="rules">?</button>
    </div>`;
  const common = {
    exit: () => {
      const leave = () => { stopTimer(); S = null; App.home(); };
      if (!S || S.phase === 'setup' || S.phase === 'over') leave();
      else App.ask('Oyundan çıxmaq istəyirsiniz?', leave, 'Çıx');
    },
    rules: () => rules(),
  };

  // ---------- Setup ----------
  function start() {
    S = { phase: 'setup', players: Players.get().map((name) => ({ name })), settings: loadSettings() };
    setup();
  }

  function setup() {
    S.phase = 'setup';
    const n = S.players.length;
    const st = S.settings;
    st.killers = Math.min(st.killers, maxKillers(n));
    const civ = n - (st.randomKillers ? maxKillers(n) : st.killers) - (st.detective ? 1 : 0) - (st.doctor ? 1 : 0);
    const canStart = n >= 4 && civ >= 0;

    render(`
      ${topbar('Mafiya 🌙')}
      <div class="stack">
        <div class="card">
          <div class="row" style="margin-bottom:10px"><strong class="grow">Oyunçular (${n})</strong><span class="muted" style="font-size:13px">min. 4</span></div>
          <form id="addForm" class="row">
            <input type="text" id="pname" placeholder="Ad yaz…" maxlength="16" autocomplete="off" />
            <button class="btn small" type="submit">Əlavə et</button>
          </form>
          <div class="stack" style="margin-top:10px;gap:8px">
            ${S.players.map((p, i) => `
              <div class="player-row">${avatar(p.name)}<span class="pname">${esc(p.name)}</span>
                <button data-act="remove:${i}" aria-label="Sil">✕</button></div>`).join('')}
          </div>
        </div>

        <div class="card">
          <strong>Rollar</strong>
          <div class="stepper">
            <div class="label">🔪 Qatil sayı<small>${st.randomKillers ? `Təsadüfi: 1–${maxKillers(n)} (heç kim bilmir neçə)` : `Maksimum ${maxKillers(n)}`}</small></div>
            <div class="ctrl" style="${st.randomKillers ? 'opacity:.35;pointer-events:none' : ''}">
              <button data-act="killers:-1">−</button><span class="val">${st.killers}</span><button data-act="killers:1">+</button>
            </div>
          </div>
          <div class="stepper"><div class="label">🎲 Təsadüfi qatil sayı<small>Qatillərin sayı gizli qalır</small></div>
            <button class="switch ${st.randomKillers ? 'on' : ''}" data-act="toggle:randomKillers"></button></div>
          <div class="stepper"><div class="label">🔍 Detektiv<small>Gecə birini yoxlayır</small></div>
            <button class="switch ${st.detective ? 'on' : ''}" data-act="toggle:detective"></button></div>
          <div class="stepper"><div class="label">💉 Həkim<small>Gecə birini qoruyur</small></div>
            <button class="switch ${st.doctor ? 'on' : ''}" data-act="toggle:doctor"></button></div>
        </div>

        <div class="card">
          <strong>Qaydalar</strong>
          <div class="stepper"><div class="label">⏱️ Müzakirə vaxtı</div>
            <div class="ctrl"><button data-act="time:-30">−</button><span class="val" style="min-width:56px">${fmt(st.discussSec)}</span><button data-act="time:30">+</button></div></div>
          <div class="stepper"><div class="label">👁️ Çıxanın rolu açılsın<small>Ölən/çıxarılan oyunçunun rolu göstərilir</small></div>
            <button class="switch ${st.revealRole ? 'on' : ''}" data-act="toggle:revealRole"></button></div>
        </div>

        ${n >= 4 && civ < 0 ? '<div class="muted center">Rollar üçün oyunçu azdır — rol sayını azaldın.</div>' : ''}
        <button class="btn" data-act="go" ${canStart ? '' : 'disabled'}>Oyuna başla</button>
      </div>
    `, {
      ...common,
      remove: (i) => { S.players.splice(+i, 1); persist(); setup(); },
      killers: (d) => { st.killers = Math.max(1, Math.min(maxKillers(n), st.killers + +d)); saveSettings(); setup(); },
      toggle: (k) => { st[k] = !st[k]; saveSettings(); setup(); },
      time: (d) => { st.discussSec = Math.max(30, Math.min(900, st.discussSec + +d)); saveSettings(); setup(); },
      go: () => canStart && deal(),
    });

    const form = document.getElementById('addForm');
    const input = document.getElementById('pname');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) return;
      if (S.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) { App.toast('Bu ad artıq var'); return; }
      S.players.push({ name });
      persist();
      setup();
      document.getElementById('pname').focus();
    });
  }
  const persist = () => Players.set(S.players.map((p) => p.name));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  // ---------- Deal roles ----------
  function deal() {
    const st = S.settings;
    const n = S.players.length;
    let k = st.randomKillers ? 1 + Math.floor(Math.random() * maxKillers(n)) : st.killers;
    const roles = [];
    for (let i = 0; i < k; i++) roles.push('killer');
    if (st.detective) roles.push('detective');
    if (st.doctor) roles.push('doctor');
    while (roles.length < n) roles.push('civilian');
    const dealt = shuffle(roles);
    S.players = S.players.map((p, i) => ({ name: p.name, role: dealt[i], alive: true }));
    S.round = 0;
    S.log = [];
    S.revealIdx = 0;
    S.phase = 'reveal';
    passTo(S.players[0], 'Rolunu görmək üçün', revealRole);
  }

  // Generic "hand the phone to X" screen
  function passTo(player, why, next) {
    render(`
      ${topbar(S.phase === 'reveal' ? 'Rollar' : S.phase === 'night' ? `Gecə ${S.round}` : `Səsvermə`)}
      <div class="pass">
        <div class="muted">Telefonu ver:</div>
        ${avatar(player.name, 'big-avatar')}
        <div class="who">${esc(player.name)}</div>
        <div class="muted">Başqaları ekrana baxmasın 👀</div>
      </div>
      <button class="btn" data-act="ready">Mən ${esc(player.name)}-am — ${esc(why)}</button>
    `, { ...common, ready: () => { vibrate(); next(player); } }, { cls: S.phase === 'night' ? 'night-bg' : '' });
  }

  function roleCardHtml(p) {
    const r = ROLES[p.role];
    let extra = '';
    if (p.role === 'killer') {
      const others = S.players.filter((q) => q.role === 'killer' && q !== p).map((q) => q.name);
      extra = others.length
        ? `<p style="margin-top:14px"><strong>Digər qatil${others.length > 1 ? 'lər' : ''}:</strong> ${others.map(esc).join(', ')}</p>`
        : '<p style="margin-top:14px"><strong>Sən tək qatilsən.</strong></p>';
    }
    return `<div class="role-card" style="background:${r.color}">
      <div class="emoji">${r.emoji}</div><div class="rname">${r.name}</div><div class="rdesc">${r.desc}</div>${extra}</div>`;
  }

  function revealRole(p) {
    render(`
      ${topbar('Rollar')}
      <div class="pass">
        <div class="hold" id="hold">
          <div style="font-size:48px">🃏</div>
          <strong>Rolunu görmək üçün toxun</strong>
          <span class="muted">${esc(p.name)}</span>
        </div>
      </div>
      <button class="btn secondary" data-act="done" id="doneBtn" disabled>Gördüm, gizlət</button>
    `, {
      ...common,
      done: () => {
        S.revealIdx++;
        if (S.revealIdx < S.players.length) passTo(S.players[S.revealIdx], 'Rolunu görmək üçün', revealRole);
        else nightIntro();
      },
    });
    document.getElementById('hold').addEventListener('click', function () {
      vibrate(60);
      this.outerHTML = roleCardHtml(p);
      document.getElementById('doneBtn').disabled = false;
    });
  }

  // ---------- Night ----------
  function nightIntro() {
    S.round++;
    S.phase = 'night';
    S.night = { order: shuffle(alive()), idx: 0, killVotes: {}, save: null, check: null };
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass">
        <div style="font-size:80px">🌙</div>
        <h2>Gecə düşdü</h2>
        <p class="muted">Telefon hər kəsə növbə ilə veriləcək. Hər kəs ekranda nəsə seçəcək —
        belə ki, kimin xüsusi rolu olduğu bilinməsin. Səssiz olun!</p>
      </div>
      <button class="btn" data-act="go">Başla</button>
    `, { ...common, go: () => nextNight() }, { cls: 'night-bg' });
  }

  function nextNight() {
    const N = S.night;
    if (N.idx >= N.order.length) return morning();
    passTo(N.order[N.idx], 'Davam et', nightAction);
  }

  function nightAction(p) {
    const prompts = {
      killer: { title: 'Kimi öldürürsən? 🔪', sub: 'Qatillər fərqli seçsə, ən çox seçilən (bərabərlikdə təsadüfi) ölür.', self: false, others: (q) => q.role !== 'killer' },
      doctor: { title: 'Kimi qoruyursan? 💉', sub: 'Qatil bu şəxsi seçsə, xilas olacaq.', self: true },
      detective: { title: 'Kimi yoxlayırsan? 🔍', sub: 'Onun qatil olub-olmadığını öyrənəcəksən.', self: false },
      civilian: { title: 'Kimdən şübhələnirsən? 🤔', sub: 'Sənin seçimin heç nəyə təsir etmir — sadəcə hamı eyni vaxt ekrana baxsın deyə.', self: false },
    };
    const pr = prompts[p.role];
    let sel = null;
    const candidates = alive().filter((q) => (pr.self || q !== p) && (!pr.others || pr.others(q)));

    const draw = () => render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="stack">
        <div class="center"><span class="muted">${ROLES[p.role].emoji} ${ROLES[p.role].name}</span>
          <h2>${pr.title}</h2><div class="muted" style="font-size:14px">${pr.sub}</div></div>
        <div class="targets">
          ${candidates.map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">
            ${avatar(q.name)}${esc(q.name)}${q === p ? ' (sən)' : ''}</button>`).join('')}
        </div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Təsdiqlə</button>
      </div>
    `, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      confirm: () => {
        const N = S.night;
        if (p.role === 'killer') N.killVotes[sel] = (N.killVotes[sel] || 0) + 1;
        if (p.role === 'doctor') N.save = sel;
        if (p.role === 'detective') {
          const target = S.players.find((q) => q.name === sel);
          return detectiveResult(target);
        }
        hideAndPass();
      },
    }, { cls: 'night-bg' });
    draw();
  }

  function detectiveResult(target) {
    const guilty = target.role === 'killer';
    render(`
      ${topbar(`Gecə ${S.round}`)}
      <div class="pass">
        <div class="banner" style="background:${guilty ? 'var(--red)' : 'var(--green)'};width:100%">
          <div class="emoji">${guilty ? '🔪' : '😇'}</div>
          <h2>${esc(target.name)}</h2>
          <div style="font-size:18px;font-weight:700">${guilty ? 'QATİLDİR!' : 'Qatil deyil'}</div>
        </div>
        <p class="muted">Bunu yadda saxla və heç kimə göstərmə.</p>
      </div>
      <button class="btn" data-act="ok">Gizlət</button>
    `, { ...common, ok: hideAndPass }, { cls: 'night-bg' });
  }

  function hideAndPass() {
    S.night.idx++;
    nextNight();
  }

  // ---------- Morning ----------
  function morning() {
    const N = S.night;
    S.phase = 'morning';
    const entries = Object.entries(N.killVotes);
    let victim = null;
    if (entries.length) {
      const max = Math.max(...entries.map((e) => e[1]));
      const top = entries.filter((e) => e[1] === max).map((e) => e[0]);
      victim = top[Math.floor(Math.random() * top.length)];
    }
    let html;
    if (victim && victim === N.save) {
      S.log.push(`Gecə ${S.round}: hücum oldu, amma həkim xilas etdi`);
      html = `<div class="banner" style="background:var(--green)"><div class="emoji">💉</div>
        <h2>Hamı sağdır!</h2><p>Gecə kimsə hücuma məruz qaldı, amma həkim onu xilas etdi.</p></div>`;
    } else if (victim) {
      const v = S.players.find((q) => q.name === victim);
      v.alive = false;
      S.log.push(`Gecə ${S.round}: ${v.name} öldürüldü${S.settings.revealRole ? ` (${ROLES[v.role].name})` : ''}`);
      html = `<div class="banner" style="background:var(--red)"><div class="emoji">💀</div>
        <h2>${esc(v.name)} öldürüldü</h2>
        ${S.settings.revealRole ? `<p>O, <strong>${ROLES[v.role].emoji} ${ROLES[v.role].name}</strong> idi.</p>` : ''}</div>`;
    } else {
      S.log.push(`Gecə ${S.round}: heç kim ölmədi`);
      html = `<div class="banner" style="background:var(--card2)"><div class="emoji">🌅</div><h2>Sakit gecə</h2></div>`;
    }
    render(`
      ${topbar('Səhər')}
      <div class="pass">
        <div style="font-size:60px">☀️</div>
        <h2>Hamı oyanır…</h2>
        <div style="width:100%">${html}</div>
      </div>
      <button class="btn" data-act="next">Davam et</button>
    `, { ...common, next: () => checkWin() || discussion() });
  }

  // ---------- Day ----------
  function discussion() {
    S.phase = 'day';
    let left = S.settings.discussSec;
    stopTimer();
    render(`
      ${topbar(`Gün ${S.round}`)}
      <div class="stack grow">
        <div class="center"><h2>Müzakirə 🗣️</h2><div class="muted">Kim qatildir? Danışın, şübhələrinizi deyin.</div></div>
        <div class="timer" id="t">${fmt(left)}</div>
        <div class="row"><button class="btn secondary" data-act="add">+30 san</button><button class="btn secondary" data-act="pause" id="pz">Dayandır</button></div>
        <div class="card">
          <strong>Sağ qalanlar (${alive().length})</strong>
          <div class="targets" style="margin-top:10px">${alive().map((q) => `<div class="target">${avatar(q.name)}${esc(q.name)}</div>`).join('')}</div>
        </div>
        ${S.log.length ? `<div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>` : ''}
        <div class="grow"></div>
        <button class="btn" data-act="vote">Səsverməyə keç</button>
      </div>
    `, {
      ...common,
      add: () => { left += 30; paint(); },
      pause: (_, __, btn) => {
        if (timer) { stopTimer(); btn.textContent = 'Davam et'; } else { tick(); btn.textContent = 'Dayandır'; }
      },
      vote: () => { stopTimer(); voteIntro(); },
    });
    const paint = () => { const t = document.getElementById('t'); if (t) t.textContent = fmt(left); };
    const tick = () => {
      timer = setInterval(() => {
        left = Math.max(0, left - 1);
        paint();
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
        <p class="muted">Telefon növbə ilə hər sağ oyunçuya veriləcək. Kimin çıxarılmasını istəyirsən, onu seç.
        Ən çox səs alan çıxarılır. Bərabər səs olarsa, heç kim çıxmır.</p>
      </div>
      <button class="btn" data-act="go">Başla</button>
    `, { ...common, go: nextVote });
  }

  function nextVote() {
    const V = S.vote;
    if (V.idx >= V.order.length) return voteResult();
    passTo(V.order[V.idx], 'Səs ver', castVote);
  }

  function castVote(p) {
    let sel = null;
    const draw = () => render(`
      ${topbar('Səsvermə')}
      <div class="stack">
        <div class="center"><h2>Kimi çıxarırsan?</h2><div class="muted">${esc(p.name)}, səsin gizlidir</div></div>
        <div class="targets">
          ${alive().filter((q) => q !== p).map((q) => `<button class="target ${sel === q.name ? 'sel' : ''}" data-act="pick:${encodeURIComponent(q.name)}">${avatar(q.name)}${esc(q.name)}</button>`).join('')}
          <button class="target ${sel === '__skip' ? 'sel' : ''}" data-act="pick:__skip"><div class="avatar" style="background:var(--card2)">🚫</div>Heç kim</button>
        </div>
        <button class="btn" data-act="confirm" ${sel ? '' : 'disabled'}>Səs ver</button>
      </div>
    `, {
      ...common,
      pick: (n) => { sel = decodeURIComponent(n); vibrate(15); draw(); },
      confirm: () => { S.vote.votes[sel] = (S.vote.votes[sel] || 0) + 1; S.vote.idx++; nextVote(); },
    });
    draw();
  }

  function voteResult() {
    const entries = Object.entries(S.vote.votes).sort((a, b) => b[1] - a[1]);
    const [topName, topVotes] = entries[0];
    const tie = entries.length > 1 && entries[1][1] === topVotes;
    let out = null;
    if (!tie && topName !== '__skip') out = S.players.find((q) => q.name === topName);

    const tally = entries.map(([n, c]) => `<div class="player-row">${n === '__skip' ? '<div class="avatar" style="background:var(--card2)">🚫</div>' : avatar(n)}
      <span class="pname">${n === '__skip' ? 'Heç kim' : esc(n)}</span><strong>${c} səs</strong></div>`).join('');

    let banner;
    if (out) {
      out.alive = false;
      S.log.push(`Gün ${S.round}: ${out.name} səsvermə ilə çıxarıldı${S.settings.revealRole ? ` (${ROLES[out.role].name})` : ''}`);
      banner = `<div class="banner" style="background:${S.settings.revealRole ? ROLES[out.role].color : 'var(--card2)'}">
        <div class="emoji">⚖️</div><h2>${esc(out.name)} çıxarıldı</h2>
        ${S.settings.revealRole ? `<p>O, <strong>${ROLES[out.role].emoji} ${ROLES[out.role].name}</strong> idi.</p>` : ''}</div>`;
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
    `, { ...common, next: () => checkWin() || nightIntro() });
  }

  // ---------- End ----------
  function checkWin() {
    const k = roleCount('killer');
    const others = alive().length - k;
    if (k === 0) { gameOver('town'); return true; }
    if (k >= others) { gameOver('killers'); return true; }
    return false;
  }

  function gameOver(winner) {
    stopTimer();
    S.phase = 'over';
    const town = winner === 'town';
    render(`
      ${topbar('Oyun bitdi')}
      <div class="stack grow">
        <div class="banner" style="background:${town ? 'linear-gradient(135deg,#065f46,#22c55e)' : 'linear-gradient(135deg,#7f1d1d,#ef4444)'}">
          <div class="emoji">${town ? '🏆' : '🔪'}</div>
          <h2>${town ? 'Şəhər qalib gəldi!' : 'Qatillər qalib gəldi!'}</h2>
          <p>${town ? 'Bütün qatillər tapıldı.' : 'Qatillər şəhəri ələ keçirdi.'}</p>
        </div>
        <div class="card"><strong>Rollar</strong>
          <div class="stack" style="gap:8px;margin-top:10px">
            ${S.players.map((p) => `<div class="player-row" style="background:var(--card2);${p.alive ? '' : 'opacity:.55'}">${avatar(p.name)}
              <span class="pname">${esc(p.name)}${p.alive ? '' : ' 💀'}</span><span>${ROLES[p.role].emoji} ${ROLES[p.role].name}</span></div>`).join('')}
          </div></div>
        <div class="card"><strong>Tarixçə</strong><ul class="log">${S.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
        <button class="btn" data-act="again">Yenidən oyna</button>
        <button class="btn secondary" data-act="home">Ana səhifə</button>
      </div>
    `, {
      ...common,
      again: () => { S.players = S.players.map((p) => ({ name: p.name })); setup(); },
      home: () => { S = null; App.home(); },
    });
  }

  // ---------- Rules ----------
  function rules() {
    const prev = document.getElementById('app').innerHTML;
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:10;display:flex;align-items:flex-end;justify-content:center';
    overlay.innerHTML = `
      <div class="card fade-in" style="max-width:520px;width:100%;max-height:85vh;overflow:auto;border-radius:24px 24px 0 0;padding:22px 20px calc(env(safe-area-inset-bottom) + 22px)">
        <h2>Necə oynanılır? 🔪</h2>
        <p><strong>Məqsəd:</strong> Şəhər qatilləri tapıb çıxarmalıdır. Qatillər isə sayca qalanlara bərabər olana qədər gizli qalıb öldürməlidir.</p>
        <p><strong>1. Rollar:</strong> Telefon əl-ələ ötürülür, hər kəs gizlicə rolunu görür.</p>
        ${Object.values(ROLES).map((r) => `<p>${r.emoji} <strong>${r.name}:</strong> ${r.desc}</p>`).join('')}
        <p><strong>2. Gecə:</strong> Telefon hər sağ oyunçuya növbə ilə verilir. Hər kəs birini seçir — xüsusi rolu olanların seçimi işləyir, vətəndaşlarınkı isə yox. Beləcə heç kim kimin rolu olduğunu bilmir.</p>
        <p><strong>3. Səhər:</strong> Gecə kimin öldüyü elan olunur.</p>
        <p><strong>4. Gündüz:</strong> Müzakirə edin, sonra gizli səsvermə ilə birini çıxarın. Bərabər səs olarsa, heç kim çıxmır.</p>
        <p><strong>Ölülər</strong> danışmır və səs vermir! 🤐</p>
        <button class="btn" id="closeRules">Anladım</button>
      </div>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#closeRules').addEventListener('click', close);
    void prev;
  }

  App.register('mafia', { start });
})();
