// Saxtakar — everyone but the impostor gets the secret word; give one-word hints, vote out the faker.
(() => {
  const { render, esc, shuffle, vibrate } = App;
  const { sheet } = App.ui;

  const MODES = {
    classic: { name: 'Klassik', emoji: '🕵️', desc: 'Bir oyunçu söz almır və blef etməlidir.', color: '#27272a' },
    sus: { name: 'Şübhəli', emoji: '🪥', desc: 'Hamı söz alır. Birinin sözü bir az fərqlidir.', color: '#c026d3', badge: 'YENİ' },
  };
  const RULES = [
    ['Gizli söz', 'Hamı eyni gizli sözü alır, saxtakar isə almır. Saxtakar olduğunu yalnız özü bilir.'],
    ['İpucu', 'Növbə ilə hər kəs sözə aid bir sözlük ipucu deyir. Çox asan demə: saxtakar dinləyir!'],
    ['Müzakirə', 'Kimin ipucu qəribə idi? Saxtakar başqalarının ipucularından sözü tapmağa çalışır.'],
    ['Səsvermə', 'Hamı birlikdə saxtakara səs verir. Saxtakar tutulsa, son şans kimi sözü təxmin edə bilər.'],
  ];

  const SKEY = 'og_impostor_v1';
  const CKEY = 'og_custom_words';
  const DEFAULTS = { mode: 'classic', packs: ['places'], impostors: 1, minutes: 8, hint: false, altWord: false, assistants: false };
  const load = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SKEY)) }; } catch (_) { return { ...DEFAULTS }; } };
  const save = () => localStorage.setItem(SKEY, JSON.stringify(S.st));
  const customWords = () => {
    try { return JSON.parse(localStorage.getItem(CKEY)) || []; } catch (_) { return []; }
  };
  const allPacks = () => {
    const cw = customWords();
    return cw.length ? [...WORD_PACKS, { id: 'custom', name: 'Öz sözlərim', emoji: '✏️', cat: 'custom', words: cw }] : WORD_PACKS;
  };
  const packById = (id) => allPacks().find((p) => p.id === id);

  let S = null;
  let timer = null;
  let explained = false;
  const stopTimer = () => { if (timer) clearInterval(timer); timer = null; };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const cls = 'imp-theme';

  const topbar = (title, back = 'back', extra = '') => `
    <div class="topbar"><button class="icon-btn" data-act="${back}">‹</button><div class="title">${esc(title)}</div>
      ${extra}<button class="icon-btn" data-act="help">?</button></div>`;
  const rulesHtml = () => RULES.map(([t, d], i) => `
    <div class="rule"><div class="rule-n">${i + 1}</div><div><strong>${t}</strong><div class="rule-d">${d}</div></div></div>`).join('');
  const help = () => sheet(`<h2>Necə oynanılır? 🕵️</h2><div class="stack" style="gap:10px">${rulesHtml()}</div>
    <h3 style="margin:18px 0 6px">Rejimlər</h3>
    ${Object.values(MODES).map((m) => `<p>${m.emoji} <strong>${m.name}:</strong> ${m.desc}</p>`).join('')}
    <h3 style="margin:18px 0 6px">Əlavə ayarlar</h3>
    <p>💡 <strong>İpucu:</strong> saxtakar sözə aid kiçik bir ipucu alır.</p>
    <p>🔀 <strong>Saxtakara alternativ söz:</strong> saxtakar başqa söz alır və özünün saxtakar olduğunu bilmir. Oyun bütün saxtakarlar tapılana qədər davam edir.</p>
    <p>🤝 <strong>Köməkçilər:</strong> sözü bilir, amma gizlicə saxtakarlara kömək edir. Köməkçi tapılsa, bütün saxtakarlar dərhal uduzur.</p>
    <button class="btn" style="margin-top:12px" data-close>Anladım</button>`, (el, close) => el.querySelector('[data-close]').onclick = close);
  const exit = () => { stopTimer(); S = null; App.home(); };

  // ---------- Intro ----------
  function start() { S = { st: load(), cat: 'popular', adv: false }; intro(); }

  function intro() {
    render(`
      ${topbar('Saxtakar', 'home')}
      <div class="stack grow">
        <div class="center" style="font-size:110px;line-height:1.1;margin-top:6px">🕵️</div>
        <div>
          <h1>Saxtakar</h1>
          <div class="muted" style="font-size:17px">Saxtakardan başqa hamı gizli sözü alır. Bir sözlük ipucu verin, sonra kimin blef etdiyinə səs verin.</div>
          <div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">
            <span class="pill">3–11 oyunçu</span><span class="pill">10 dəq</span><span class="pill">#Aldatma</span>
          </div>
        </div>
        <div class="stack" style="gap:10px">${rulesHtml()}</div>
        <button class="btn" data-act="go">Oyuna başla</button>
      </div>
    `, { home: exit, help, go: players }, { cls });
  }

  function players() {
    App.ui.players({
      title: 'Saxtakar', recommended: 3, cls,
      warnText: 'Saxtakar 3 və ya daha çox oyunçu ilə oynanılır',
      onBack: intro, onHelp: help,
      onNext: (list) => { S.players = list; modes(); },
    });
  }

  // ---------- Mode ----------
  function modes() {
    render(`
      ${topbar('Saxtakar')}
      <div class="stack grow">
        ${Object.entries(MODES).map(([id, m]) => `
          <button class="mode-card" style="background:${m.color}" data-act="pick:${id}">
            ${m.badge ? `<span class="pill" style="position:absolute;top:14px;right:14px;background:#fff;color:#000">${m.badge}</span>` : ''}
            <div class="mode-emoji">${m.emoji}</div>
            <div class="mode-name">${m.name}</div><div class="mode-desc">${m.desc}</div>
          </button>`).join('')}
      </div>
    `, { back: players, help, pick: (id) => { S.st.mode = id; save(); settings(); } }, { cls });
  }

  // ---------- Settings ----------
  function settings() {
    const st = S.st;
    const n = S.players.length;
    const maxImp = Math.max(1, n - 2);
    if (st.impostors !== 'random') st.impostors = Math.min(st.impostors, maxImp);
    st.packs = st.packs.filter((id) => packById(id));
    const packs = allPacks();
    const cats = [...WORD_CATS, { id: 'custom', name: 'Öz sözlərim', emoji: '✏️' }];
    const inCat = S.cat === 'popular'
      ? WORD_CATS[0].packs.map(packById).filter(Boolean)
      : packs.filter((p) => p.cat === S.cat);
    const countIn = (cid) => (cid === 'popular' ? WORD_CATS[0].packs : packs.filter((p) => p.cat === cid).map((p) => p.id))
      .filter((id) => st.packs.includes(id)).length;
    const sus = st.mode === 'sus';
    const sw = (key, title, desc) => `
      <div class="opt"><div class="grow"><div class="opt-t">${title}</div><div class="opt-d">${desc}</div></div>
        <button class="switch ${st[key] ? 'on' : ''}" data-act="t:${key}"></button></div>`;

    render(`
      ${topbar('Saxtakar · ' + MODES[st.mode].name)}
      <div class="stack grow">
        <div class="muted" style="font-size:18px">Kateqoriyalar</div>
        <div class="chips">
          ${cats.map((c) => { const k = countIn(c.id); return `<button class="chip ${S.cat === c.id ? 'on' : ''}" data-act="cat:${c.id}">${c.emoji} ${c.name}${k ? ` <span class="chip-n">${k}</span>` : ''}</button>`; }).join('')}
        </div>
        <div class="row"><div class="grow muted" style="font-size:18px">${st.packs.length} seçilib</div>
          ${S.cat !== 'custom' ? '<button class="link" data-act="all">Hamısını seç</button>' : ''}</div>
        ${S.cat === 'custom' ? `
          <div class="card stack" style="gap:8px">
            <div class="muted" style="font-size:14px">Hər sətirdə bir söz yaz. İstəsən, iki nöqtədən sonra oxşar söz əlavə et (ipucu və "Şübhəli" rejimi üçün), məsələn: <code>Kafe:Restoran</code></div>
            <textarea id="cw" rows="7" placeholder="Kafe:Restoran&#10;Çimərlik:Hovuz">${esc(customWords().map((x) => x.s ? `${x.w}:${x.s}` : x.w).join('\n'))}</textarea>
            <button class="btn small" data-act="savecw">Yadda saxla və seç</button>
          </div>` : `
          <div class="packs">
            ${inCat.map((p) => `<button class="pack ${st.packs.includes(p.id) ? 'on' : ''}" data-act="pack:${p.id}">
              ${st.packs.includes(p.id) ? '<span class="tick">✓</span>' : ''}<div class="pack-e">${p.emoji}</div><div class="pack-n">${p.name}</div></button>`).join('')}
          </div>`}
        <div class="card" style="padding:0 16px">
          <button class="opt opt-btn" data-act="imp"><div class="grow opt-t">Saxtakarlar</div><span class="muted">${st.impostors === 'random' ? '🎲 Təsadüfi' : st.impostors} ›</span></button>
          <button class="opt opt-btn" data-act="min"><div class="grow opt-t">Vaxt (dəqiqə)</div><span class="muted">${st.minutes} ›</span></button>
        </div>
        <button class="link center" data-act="adv">Əlavə ayarlar ${S.adv ? '˄' : '˅'}</button>
        ${S.adv ? `<div class="card" style="padding:0 16px">
          ${sus ? '' : sw('hint', 'İpucu', 'Saxtakarlar sözə aid bir ipucu alır.')}
          ${sus ? '' : sw('altWord', 'Saxtakara alternativ söz', 'Saxtakar başqa söz alır və saxtakar olduğunu bilmir. Oyun bütün saxtakarlar tapılana qədər davam edir.')}
          ${sw('assistants', 'Köməkçilər', 'Sözü bilir, amma gizlicə saxtakarlara kömək edir. Köməkçi tapılsa, bütün saxtakarlar dərhal uduzur.')}
        </div>` : ''}
        <div class="grow"></div>
        <button class="btn" data-act="go" ${st.packs.length ? '' : 'disabled'}>Oyuna başla</button>
      </div>
    `, {
      back: modes, help,
      cat: (c) => { S.cat = c; settings(); },
      pack: (id) => { st.packs = st.packs.includes(id) ? st.packs.filter((x) => x !== id) : [...st.packs, id]; save(); settings(); },
      all: () => {
        const ids = inCat.map((p) => p.id);
        const allOn = ids.every((id) => st.packs.includes(id));
        st.packs = allOn ? st.packs.filter((id) => !ids.includes(id)) : [...new Set([...st.packs, ...ids])];
        save(); settings();
      },
      savecw: () => {
        const list = document.getElementById('cw').value.split('\n').map((l) => l.trim()).filter(Boolean)
          .map((l) => { const [w, s] = l.split(':'); return { w: w.trim(), s: (s || '').trim() }; }).filter((x) => x.w);
        localStorage.setItem(CKEY, JSON.stringify(list));
        st.packs = st.packs.filter((x) => x !== 'custom');
        if (list.length >= 2) st.packs.push('custom');
        save(); settings();
        if (list.length < 2) App.toast('Ən azı 2 söz yazın');
      },
      imp: () => App.ui.numberSheet({ title: 'Saxtakarlar', value: st.impostors, min: 1, max: maxImp, random: true,
        onConfirm: (v) => { st.impostors = v; save(); settings(); } }),
      min: () => App.ui.numberSheet({ title: 'Vaxt', value: st.minutes, min: 1, max: 30, unit: 'dəqiqə',
        onConfirm: (v) => { st.minutes = v; save(); settings(); } }),
      adv: () => { S.adv = !S.adv; settings(); },
      t: (k) => { st[k] = !st[k]; save(); settings(); },
      go: () => { if (st.packs.length) deal(); },
    }, { cls });
  }

  // ---------- Deal ----------
  function deal() {
    const st = S.st;
    const n = S.players.length;
    const pool = st.packs.map(packById).filter(Boolean).flatMap((p) => p.words.map((w) => ({ ...w, pack: p })));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    // Impostor's word: similar word (Şübhəli) or another word from the same pack (alternativ söz)
    let impWord = null;
    if (st.mode === 'sus') impWord = pick.s || otherWord(pick);
    else if (st.altWord) impWord = otherWord(pick);
    const maxImp = Math.max(1, n - 2);
    const k = st.impostors === 'random' ? 1 + Math.floor(Math.random() * Math.max(1, Math.floor(n / 3))) : Math.min(st.impostors, maxImp);
    const roles = Array(n).fill('crew');
    const order = shuffle([...Array(n).keys()]);
    order.slice(0, k).forEach((i) => { roles[i] = 'imp'; });
    if (st.assistants && n - k >= 3) roles[order[k]] = 'assist';
    S.game = { word: pick.w, hint: pick.s, pack: pick.pack, impWord, roles, idx: 0,
      first: S.players[Math.floor(Math.random() * n)], left: st.minutes * 60 };
    if (!explained) {
      explained = true;
      cardScreen();
      sheet(`<div class="center" style="font-size:64px">🤫</div><h2>Kartına gizlicə bax</h2>
        <p class="muted">Qalanlar başqa tərəfə baxsın.<br>Saxtakardan başqa hamı sözü görür.</p>
        <button class="btn dark" data-ok>Anladım</button>`, (el, close) => el.querySelector('[data-ok]').onclick = close);
    } else cardScreen();
  }
  function otherWord(pick) {
    const others = pick.pack.words.filter((w) => w.w !== pick.w);
    return others.length ? others[Math.floor(Math.random() * others.length)].w : pick.s;
  }

  function cardContent(i) {
    const G = S.game;
    const role = G.roles[i];
    const imps = S.players.filter((_, j) => G.roles[j] === 'imp');
    if (role === 'imp' && !G.impWord) {
      return { color: '#18181b', html: `<div class="row" style="align-items:flex-start"><div class="grow">
          <div class="rname">Sən saxtakarsan</div>
          <div class="rdesc">Sözü bilmirsən. Başqalarını dinlə, uyğun ipucu de və blef et.</div>
          <div class="rdesc" style="margin-top:8px">Kateqoriya: <strong>${esc(G.pack.name)}</strong></div>
          ${S.st.hint && G.hint ? `<div class="rdesc" style="margin-top:6px">💡 İpucu: <strong>${esc(G.hint)}</strong></div>` : ''}
          ${imps.length > 1 ? `<div class="rdesc" style="margin-top:6px">Digər saxtakar: <strong>${imps.filter((p) => p !== S.players[i]).map(esc).join(', ')}</strong></div>` : ''}
        </div><div style="font-size:54px">🕵️</div></div>` };
    }
    const word = role === 'imp' ? G.impWord : G.word;
    const assist = role === 'assist' ? `<div class="rdesc" style="margin-top:10px;background:rgba(0,0,0,.25);padding:10px;border-radius:12px">
        🤝 <strong>Sən köməkçisən.</strong> Saxtakar${imps.length > 1 ? 'lar' : ''}: <strong>${imps.map(esc).join(', ')}</strong>.
        Ona gizlicə kömək et. Səni tapsalar, saxtakarlar dərhal uduzur.</div>` : '';
    return { color: '#ea7c2d', html: `<div class="muted" style="color:#fff;opacity:.8">Söz</div>
      <div class="rname" style="font-size:36px">${esc(word)}</div>
      <div class="rdesc">Kateqoriya: ${esc(G.pack.name)}</div>${assist}` };
  }

  function cardScreen() {
    const G = S.game;
    const i = G.idx;
    const last = i === S.players.length - 1;
    const c = cardContent(i);
    render(`
      ${topbar('Saxtakar')}
      <div class="stack grow">
        <div><div style="font-size:18px">Kartına gizlicə bax</div><div class="muted" style="font-size:13px">Qalanlar başqa tərəfə baxsın</div></div>
        ${App.ui.peekHtml(S.players[i], c.html, c.color)}
        <div class="grow"></div>
        <button class="btn" data-act="next" id="nextBtn" style="visibility:hidden">${last ? 'Oyuna başla' : 'Növbətiyə ver'}</button>
      </div>
    `, {
      back: () => { if (i > 0) { G.idx--; cardScreen(); } else settings(); },
      help,
      next: () => { if (last) play(true); else { G.idx++; cardScreen(); } },
    }, { cls });
    App.ui.bindPeek(() => { document.getElementById('nextBtn').style.visibility = 'visible'; });
  }

  // ---------- Play ----------
  function wordList() {
    const packs = S.st.packs.map(packById).filter(Boolean);
    sheet(`${packs.map((p) => `<h2>${p.emoji} ${esc(p.name)}</h2>
      <div class="stack" style="gap:6px;margin-bottom:14px">${p.words.map((w) => `<div class="word-row">${esc(w.w)}</div>`).join('')}</div>`).join('')}`);
  }

  function play(intro) {
    const G = S.game;
    stopTimer();
    render(`
      ${topbar('Saxtakar', 'back', '<button class="icon-btn" data-act="words" aria-label="Sözlər">👁</button>')}
      <div class="stack grow">
        <div><div style="font-size:18px"><strong>${esc(G.first)}</strong> <span class="muted">ilk ipucunu verir</span></div>
          <div class="muted" style="font-size:13px">Sonra hamı növbə ilə bir ipucu deyir</div></div>
        <div class="grow" style="display:flex;align-items:center;justify-content:center"><div class="big-timer" id="t">${fmt(G.left)}</div></div>
        <button class="btn stop-btn" data-act="stop">Dayandır</button>
      </div>
    `, {
      back: () => App.ask('Oyundan çıxıb ayarlara qayıdılsın?', () => { stopTimer(); settings(); }),
      help, words: wordList,
      stop: () => paused(false),
    }, { cls });
    timer = setInterval(() => {
      G.left = Math.max(0, G.left - 1);
      const t = document.getElementById('t');
      if (t) t.textContent = fmt(G.left);
      if (G.left === 0) { vibrate([300, 100, 300]); paused(true); }
    }, 1000);
    if (intro) {
      sheet(`<div class="center" style="font-size:64px">💬</div><h2>${esc(G.first)} ilk ipucunu verir</h2>
        <p class="muted">Sonra hamı növbə ilə bir ipucu deyir.<br>Çox asan demə: saxtakar dinləyir!</p>
        <button class="btn dark" data-ok>Anladım</button>`, (el, close) => el.querySelector('[data-ok]').onclick = close);
    }
  }

  function paused(timeUp) {
    stopTimer();
    const G = S.game;
    render(`
      ${topbar('Saxtakar', 'back', '<button class="icon-btn" data-act="words" aria-label="Sözlər">👁</button>')}
      <div class="stack grow">
        <div style="font-size:18px">Hamı saxtakarın kim olduğuna səs verir</div>
        <div class="grow center" style="display:flex;flex-direction:column;align-items:center;justify-content:center">
          <div class="big-timer" style="opacity:.6">${fmt(G.left)}</div>
          <div style="font-size:22px;font-weight:800;margin-top:6px">${timeUp ? 'Vaxt bitdi!' : 'Fasilə'}</div>
          <div class="muted">Pss… saxtakar hələ də aranızdadır.</div>
        </div>
        <div class="row">
          <button class="btn" data-act="who">Saxtakar kim idi?</button>
          ${G.left > 0 ? '<button class="btn round" data-act="resume" aria-label="Davam et">▶</button>' : ''}
        </div>
        <button class="btn dark" data-act="home">Başqa oyun kəşf et</button>
      </div>
    `, {
      back: () => App.ask('Oyundan çıxıb ayarlara qayıdılsın?', settings),
      help, words: wordList,
      resume: () => play(false),
      home: exit,
      who: () => sheet(`<p class="center" style="font-size:22px;margin:6px 0 16px">Hamı səs verdi?</p>
        <button class="btn" data-r>Açıqla</button><button class="btn ghost" data-c style="margin-top:6px">Ləğv et</button>`, (el, close) => {
        el.querySelector('[data-r]').onclick = () => { close(); reveal(); };
        el.querySelector('[data-c]').onclick = close;
      }),
    }, { cls });
  }

  // ---------- Reveal ----------
  function reveal() {
    const G = S.game;
    const imps = S.players.filter((_, j) => G.roles[j] === 'imp');
    const assists = S.players.filter((_, j) => G.roles[j] === 'assist');
    const plural = imps.length > 1;
    App.ui.suspense(plural ? 'Saxtakarlar bunlar idi' : 'Saxtakar bu idi', () => {
      render(`
        <div class="stack grow center" style="justify-content:center">
          <div class="grow"></div>
          <div style="font-size:96px">🕵️</div>
          <div class="stamp" style="font-size:46px">${plural ? 'SAXTAKARLAR' : 'SAXTAKAR'}</div>
          <div style="font-size:30px;font-weight:800">${imps.map(esc).join(', ')}</div>
          <div style="font-size:18px;font-weight:600;margin-top:4px">Söz: ${esc(G.word)}</div>
          ${G.impWord ? `<div style="font-size:15px;opacity:.85">Saxtakarın sözü: ${esc(G.impWord)}</div>` : ''}
          ${assists.length ? `<div style="font-size:15px;opacity:.85;margin-top:4px">🤝 Köməkçi: ${assists.map(esc).join(', ')}</div>` : ''}
          <div class="grow"></div>
          <button class="btn light" data-act="again" style="color:#9a3412">Yenidən oyna</button>
          <button class="btn dark" data-act="home">Başqa oyun kəşf et</button>
        </div>
      `, { again: deal, home: exit }, { cls: 'imp-reveal' });
    });
  }

  App.register('impostor', { start });
})();
