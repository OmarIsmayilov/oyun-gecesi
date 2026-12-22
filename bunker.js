// Bunker — screens. Draws only what this phone is allowed to know: the public view and its own hand.
(() => {
  const { esc, toast, ui, vibrate } = App;
  const N = BunkerNet, L = BunkerLogic, cls = 'bunk-theme';
  const ICON = { 'Peşə': '💼', Biologiya: '🧬', 'Sağlamlıq': '❤️‍🩹', Hobbi: '🎯', Fobiya: '😱', Baqaj: '🎒', Xarakter: '🎭', Fakt: '📌', 'Xüsusi': '🃏', 'Fəlakət': '☄️', Bunker: '🏚️', 'Təhlükə': '⚠️' };
  const NEG = L.specials.NEGATIVE;

  let V = null, shown = false, tab = 'game', pick = null, last = '', lastStep = null;
  const opened = new Set(); // cards whose description is unfolded
  let seenFlash = null, seenNote = null, closeSheet = null, timer = null, lock = null, audio = null, rang = null;

  const find = (k, id) => N.cards().cards[k].find((c) => c.id === id) || { title: '?' };
  const nm = (u) => (V.pub.players && V.pub.players[u] ? V.pub.players[u].name : (V.members[u] || {}).name || '…');
  const who = (u) => (u === V.uid ? 'Sən' : esc(nm(u)));
  const btn = (act, text, c = '') => `<button class="btn ${c}" data-act="${act}">${text}</button>`;

  // ---- People: one colour per seat, the same on every screen ----
  const COLORS = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#9333ea', '#0891b2', '#db2777', '#4d7c0f', '#ea580c', '#4f46e5', '#0f766e', '#a16207', '#9f1239', '#475569', '#7c2d12', '#a21caf'];
  function av(u, c = '') {
    const o = V.pub.order, n = nm(u).trim(), same = o.some((x) => x !== u && nm(x).trim()[0] === n[0]);
    return `<span class="av ${c}" style="background:${COLORS[Math.max(0, o.indexOf(u)) % COLORS.length]}">${esc((n.slice(0, same ? 2 : 1) || '?').toLocaleUpperCase('az'))}</span>`;
  }
  const faces = (l) => `<div class="faces">${l.map((u) => `<div>${av(u, 'mid')}<span>${who(u)}</span></div>`).join('')}</div>`;
  const face = (u, text) => `<div class="face">${av(u, 'big')}<h2>${text}</h2></div>`;
  // Everyone at a glance: who speaks, who is out, who has voted. A tap shows that player's cards
  function strip() {
    const p = V.pub, voted = p.phase === 'vote' ? p.vote.voted : p.judges ? p.judges.filter((u) => !p.waiting.includes(u)) : p.passed || [];
    const now = p.turn || (p.tie && p.tie.list[p.tie.i]) || (p.out && p.out.uid);
    return `<div class="strip" style="grid-template-columns:repeat(${p.order.length > 8 ? Math.ceil(p.order.length / 2) : p.order.length},1fr)">${p.order.map((u) => {
      const x = p.players[u], b = x.alive && V.offline.includes(u) ? '📵' : voted.includes(u) ? '✅' : !x.alive ? '' : p.fx.immune.includes(u) ? '🛡️' : p.fx.silent.includes(u) ? '🤐' : p.fx.mute.includes(u) ? '🚫' : '';
      return `<button data-act="person:${u}" class="${u === now ? 'now' : ''} ${x.alive ? '' : 'dead'}" aria-label="${esc(x.name)}">${av(u)}${b ? `<i>${b}</i>` : ''}<span>${who(u)}</span></button>`;
    }).join('')}</div>`;
  }

  // ---- Cards ----
  function sub(c, d) {
    if (!c.plus || !d.sub) return d.sub || '';
    const m = d.sub.match(/^(\d+)(.*)$/);
    if (!m) return `${d.sub} (+${c.plus} il)`;
    return (c.k === 'Biologiya' ? Math.max(18, +m[1] + c.plus) : +m[1] + c.plus) + m[2];
  }
  const data = (c) => (c.healed ? { title: 'Tam sağlam', text: 'Müalicə olunub.' } : find(c.k, c.id));
  const more = (c, d, s) => `${d.text ? esc(d.text) : ''}${c.k === 'Təhlükə' && s ? `${d.text ? '<br>' : ''}Lazımdır: <strong>${esc(s)}</strong>` : ''}`;
  // One card in full: the one being talked about right now
  function card(c, tag = '') {
    if (!c) return '';
    const d = data(c), s = sub(c, d);
    return `<div class="bk big"><div class="bk-i">${ICON[c.k]}</div><div class="grow"><div class="bk-k">${esc(c.k)}${tag && ` · ${tag}`}</div>
      <div class="bk-t">${esc(d.title)}${s && c.k !== 'Təhlükə' ? ` <span class="bk-s">${esc(s)}</span>` : ''}</div><div class="bk-d">${more(c, d, s)}</div></div></div>`;
  }
  // Everything else: a small tile with the name only; a tap unfolds the description
  function tile(c, tag = '') {
    const d = data(c), s = sub(c, d), key = `${c.k}-${c.healed ? 'h' : c.id}`, t = more(c, d, s);
    return `<button class="tl ${opened.has(key) ? 'open' : ''} ${c.k === 'Bunker' && NEG.includes(c.id) ? 'bad' : ''}" data-act="info:${key}"><span class="tl-i">${ICON[c.k]}</span><span class="tl-b">
      <b>${esc(d.title)}</b>${s && c.k !== 'Təhlükə' ? ` <em>${esc(s)}</em>` : ''}${tag ? ` <small>${tag}</small>` : ''}${t ? `<span class="tl-d">${t}</span>` : ''}</span></button>`;
  }
  const tiles = (l) => (l.length ? `<div class="tls">${l.join('')}</div>` : '');
  function disaster(full) {
    const d = find('Fəlakət', V.pub.disaster), y = V.pub.half ? d.years / 2 : d.years, open = full || opened.has('dis');
    return `<button class="bk-disaster ${open ? 'open' : ''}" data-act="info:dis"><h2>☄️ ${esc(d.title)}</h2>
      <span class="bk-facts"><span><b>${String(y).replace('.', ',')} il</b>bunkerdə</span><span><b>${esc(d.alive)}</b>sağ qalıb</span><span><b>${V.pub.seats}</b>yer var</span></span>
      ${open ? `<p>${esc(d.text)}</p>` : ''}${opened.has('dis') ? `<p>🌍 ${esc(d.outside)}</p>` : ''}</button>`;
  }
  const bunkerCards = () => tiles(V.pub.bunker.map((id) => tile({ k: 'Bunker', id })));
  const threats = () => tiles(V.pub.threats.map((id) => tile({ k: 'Təhlükə', id })));
  function openCards(u, except) {
    const p = V.pub.players[u];
    return tiles([...L.KINDS.filter((k) => k !== except && p.slots[k] && p.slots[k].open && p.slots[k].card).map((k) => tile(p.slots[k].card)),
      ...p.extras.map((c) => tile(c, 'əlavə')), ...p.sp.map((c) => tile({ k: 'Xüsusi', id: c.id }, c.used ? 'işlənib' : ''))]) || '<div class="muted center">Hələ açıq kart yoxdur</div>';
  }
  function person(u) {
    const p = V.pub.players[u];
    ui.sheet(`<div class="${cls}">${face(u, who(u))}<div class="muted center" style="margin:-4px 0 14px">${status(p)}</div>${openCards(u)}</div>`, (el) => el.querySelectorAll('.tl').forEach((t) => { t.onclick = () => t.classList.toggle('open'); }));
  }
  const status = (p) => (p.left ? 'oyundan çıxıb' : p.alive ? (p.hidden ? `🃏 ${p.hidden} gizli Xüsusi kart` : '') : `🚪 ${p.outRound}-${L.ord(p.outRound)} raundda qovulub`);

  // ---- Specials ----
  const usable = () => (V.hand ? V.hand.sp.filter((c) => !c.why) : []);
  const useButtons = () => usable().map((c) => btn('use:' + c.id, `🃏 ${esc(find('Xüsusi', c.id).title)}`, 'secondary')).join('');
  function useCard(id) {
    const c = V.hand.sp.find((x) => x.id === id), step0 = V.pub.step;
    if (!c || c.why) return toast(c ? c.why : 'Kart yoxdur');
    const args = [];
    const ask = () => {
      const s = c.steps[args.length];
      const list = !s ? null : (s.by ? s.by[args[0]] : s.list).filter((x) => !s.not || x !== args[0]);
      const label = (x) => (s.t === 'player' ? `${av(x)} ${who(x)}` : s.t === 'bunker' ? esc(find('Bunker', x).title) : esc(x));
      closeSheet = ui.sheet(`${card({ k: 'Xüsusi', id })}
        ${s ? `<p class="center" style="font-weight:700">${s.label}</p><div class="stack picks" style="gap:8px">${list.map((x, i) => `<button class="group-btn" data-i="${i}"><span class="gb-text">${label(x)}</span><span>›</span></button>`).join('')}</div>`
          : '<button class="btn" data-go style="margin-top:12px">İşlət</button>'}`, (el, close) => {
        const send = () => { close(); N.send({ type: 'use', id, args, step: step0 }).catch(netFail); };
        if (!s) { el.querySelector('[data-go]').onclick = send; return; }
        el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { args.push(list[+b.dataset.i]); if (args.length < c.steps.length) { close(); ask(); } else send(); }; });
      });
    };
    ask();
  }
  const netFail = () => toast('Göndərilmədi, internetə bax');

  // ---- Game tab, by phase ----
  const clock = (c = 'timer') => (V.pub.endsAt || V.pub.paused ? `<div class="${c}" data-timer></div>` : '');
  const names = (l) => l.map(who).join(', ');
  const head = (emoji, title, text = '') => `<div class="center"><div class="bk-emoji">${emoji}</div><h2>${title}</h2>${text ? `<div class="muted">${text}</div>` : ''}</div>`;
  const wait = (text) => `<div class="muted center">${text}</div>`;
  const alive = () => V.pub.order.filter((u) => V.pub.players[u].alive);
  const passBox = () => {
    if (!V.hand || !V.pub.players[V.uid].alive) return '';
    return V.pub.passed.includes(V.uid) ? wait('Digərləri gözlənilir') : `${useButtons()}${btn('pass', usable().length ? 'İşlətmirəm' : 'Davam', usable().length ? 'ghost' : '')}`;
  };

  const SCREEN = {
    setup: () => `${disaster(true)}${V.isHost ? btn('next', 'Başla') : wait('Aparıcı başladacaq')}<div class="section-title">Bunkerdə</div>${bunkerCards()}`,
    deal: () => {
      const s = V.hand && V.hand.slots[V.pub.kind];
      return `${[4, 7].includes(V.pub.round) ? card({ k: 'Təhlükə', id: V.pub.threats.at(-1) }, 'yeni') : ''}
        ${s && !s.open && s.card ? card(s.card, '🔒 yalnız sən görürsən') : head('👀', 'Yeni kartlar paylandı')}${clock()}${wait(`İlk danışan: <b>${who(V.pub.next[0])}</b>`)}`;
    },
    turn: () => {
      const u = V.pub.turn, me = u === V.uid, k = V.pub.kind, s = me && V.hand ? V.hand.slots[k] : V.pub.players[u].slots[k], mute = V.pub.fx.silent.includes(u);
      const c = s.card ? card(s.card) : V.pub.speaking || me ? `<div class="card center muted">${k} kartı yoxdur</div>` : '';
      return `${face(u, me ? (V.pub.speaking ? 'Danış!' : 'Sənin növbən') : V.pub.speaking ? `${who(u)} danışır` : `Növbə: ${who(u)}`)}${c}
        ${V.pub.speaking ? `${mute ? wait('🤐 Bu raundda danışa bilməz') : ''}${clock()}${me ? btn('done', 'Bitdi') : ''}` : me ? btn('open', 'Kartımı aç') : ''}
        ${me ? useButtons() : V.pub.round > 1 ? openCards(u, k) : ''}`;
    },
    talk: () => `${head('💬', 'Müzakirə', V.pub.willVote ? '🗳️ sonra səsvermə' : '')}${clock()}${TABS.all()}`,
    prevote: () => `${head('🗳️', 'Səsvermə başlayır')}${clock('timer small')}${passBox()}`,
    vote: () => {
      const o = (V.hand && V.hand.voteOptions) || [];
      if (V.hand && V.hand.voted) return `${face(V.hand.voted, `Səsin: ${who(V.hand.voted)}`)}${wait('Digərləri seçir')}`;
      if (!o.length) return `${head('🗳️', 'Səsvermə gedir')}`;
      return `${head('🗳️', V.pub.vote.re ? 'Yenidən: kim qalmasın?' : 'Kim qalmasın?')}
        <div class="targets">${o.map((u) => `<button class="target ${pick === u ? 'sel' : ''}" data-act="pick:${u}">${av(u, 'mid')}<span class="tname">${esc(nm(u))}</span></button>`).join('')}</div>
        <button class="btn" data-act="vote" ${pick ? '' : 'disabled'}>${pick ? `Səs ver: ${esc(nm(pick))}` : 'Seç'}</button>`;
    },
    reveal: () => {
      const t = V.pub.vote, num = (x) => String(x).replace('.', ',');
      const rows = t.cands.slice().sort((a, b) => t.sum[b] - t.sum[a]).filter((u) => t.sum[u] > 0 || t.list.some((x) => x.to === u));
      return `<h2 class="center">${t.tied.length > 1 ? '⚖️ Bərabərlik' : '📣 Nəticə'}</h2>${passBox()}
        <div class="stack" style="gap:8px">${rows.map((u) => `<div class="card vote-row ${t.tied.includes(u) ? 'top' : ''}">${av(u, 'mid')}<div class="grow"><strong>${who(u)}</strong>
          <div class="voters">${t.list.filter((x) => x.to === u).map((x) => `<span class="${x.w ? '' : 'off'}">${av(x.from, 'mini')}${x.w === 1 ? '' : `<small>×${num(x.w)}</small>`}</span>`).join('')}</div></div><span class="vote-n">${num(t.sum[u])}</span></div>`).join('') || wait('Heç kim səs almadı')}</div>
        `;
    },
    tie: () => { const u = V.pub.tie.list[V.pub.tie.i], me = u === V.uid; return `${face(u, me ? 'Özünü müdafiə et' : `${who(u)} müdafiə olunur`)}${clock()}${me ? btn('done', 'Bitdi') : ''}${wait('⚖️ Bərabərlik, sonra yenidən səs')}`; },
    out: () => { const u = V.pub.out.uid, me = u === V.uid, also = V.pub.out.also; return `${face(u, me ? 'Sən qovuldun' : `${who(u)} qovuldu`)}${also.length ? wait(`Özü ilə apardı: <b>${names(also)}</b>`) : wait('Son söz')}${clock()}${me ? useButtons() + btn('done', 'Bitdi') : ''}${openCards(u)}`; },
    final: () => `<h2 class="center">3 təhlükəni necə dəf edəcəksiniz?</h2>${threats()}${clock()}${alive().includes(V.uid) ? btn('done', 'Bitdi') : ''}`,
    judge: () => judge('⚖️', 'Təhlükələri dəf etdilər?'),
    future: () => judge('🌱', 'Yeni həyat qura bilərlər?'),
    end: () => {
      const { win, yes, no, future } = V.pub.verdict;
      return `<div class="banner ${win ? 'bk-win' : 'bk-lose'}"><div class="emoji">${win ? '🏆' : '💀'}</div><h1>${win ? 'Bunker sağ qaldı!' : 'Hamı məhv oldu'}</h1>
        ${yes !== undefined ? `<div>👍 ${yes} · 👎 ${no}</div>` : ''}</div>${faces(alive())}
        ${future !== undefined ? wait(future ? '🌱 Yeni həyat quracaqlar' : '🥀 Yeni həyat alınmayacaq') : ''}
        ${V.frozen ? btn('home', 'Ana səhifə') : V.isHost ? btn('again', 'Yenidən oyna') + btn('close', 'Otağı bağla', 'ghost') : wait('Aparıcını gözlə')}`;
    },
  };
  function judge(e, q) {
    const mine = V.pub.judges.includes(V.uid);
    return `${head(e, q)}${faces(alive())}${mine && !V.hand.judged ? `<div class="row">${btn('judge:1', '👍 Hə')}${btn('judge:0', '👎 Yox', 'secondary')}</div>` : wait(mine ? 'Cavabın qeydə alındı' : 'Qovulanlar qərar verir')}`;
  }

  // ---- Other tabs ----
  const TABS = {
    game: () => (V.pub.ask === V.uid ? askBox() : '') + SCREEN[V.pub.phase](),
    mine: () => {
      if (!V.hand) return wait('Sən bu oyunda deyilsən');
      const h = V.hand, notes = h.notes.filter((n) => !n.err);
      return `${h.sp.map((c) => `<div class="bk-sp ${c.used ? 'used' : ''}"><div class="grow"><b>🃏 ${esc(find('Xüsusi', c.id).title)}</b>${c.shown && !c.used ? ' <small>👁️ hamı görüb</small>' : ''}<div class="bk-d">${esc(find('Xüsusi', c.id).text)}</div></div>
          ${c.why ? `<small class="bk-why">${esc(c.why)}</small>` : btn('use:' + c.id, 'İşlət', 'small')}</div>`).join('')}
        ${tiles([...L.KINDS.filter((k) => h.slots[k] && h.slots[k].card).map((k) => tile(h.slots[k].card, h.slots[k].open ? '' : '🔒')), ...h.extras.map((c) => tile(c, 'əlavə'))])}
        ${notes.length ? `<div class="section-title">🔒 Qeydlərim</div>${notes.map((n) => `<div class="card"><div>${esc(n.text)}</div>${tiles(n.cards.map((c) => tile(c)))}</div>`).join('')}` : ''}`;
    },
    all: () => V.pub.order.map((u) => {
      const p = V.pub.players[u], t = L.KINDS.filter((k) => p.slots[k] && p.slots[k].open && p.slots[k].card).map((k) => `<span>${ICON[k]} ${esc(data(p.slots[k].card).title)}</span>`).join('');
      return `<button class="bk-p ${p.alive ? '' : 'dead'}" data-act="person:${u}">${av(u, 'mid')}<span class="grow"><b>${who(u)}</b>${p.alive ? '' : ' 🚪'}<span class="bk-line">${t}</span></span></button>`;
    }).join(''),
    bunker: () => `${disaster()}${V.pub.threats.length ? `<div class="section-title">Təhlükələr</div>${threats()}` : ''}<div class="section-title">Bunkerdə</div>${bunkerCards()}
      ${V.pub.log.length ? `<div class="section-title">Nələr oldu</div><div class="bk-log">${V.pub.log.slice(0, 15).map((e) => `<div>${e.icon} ${esc(e.text)}${e.cards.length ? `: <b>${e.cards.map((c) => esc(data(c).title)).join(', ')}</b>` : ''}</div>`).join('')}</div>` : ''}`,
  };
  const askBox = () => `<div class="card"><strong>👁️ Hansı Xüsusi kartını göstərirsən?</strong><div class="stack" style="margin-top:10px">${V.hand.sp.filter((c) => !c.used && !c.shown).map((c) => btn('show:' + c.id, esc(find('Xüsusi', c.id).title), 'secondary')).join('')}</div></div>`;

  // ---- Frame ----
  function banners() {
    if (V.frozen) return '';
    if (!V.online) return '<div class="bk-ban">📡 Əlaqə kəsildi, qoşulur…</div>';
    if (V.hostLost) return `<div class="bk-ban">👑 Aparıcı itdi ${btn('take', 'Mən davam etdirim', 'small')}</div>`;
    return '';
  }
  function hostBar() {
    if (!V.isHost || V.frozen || V.pub.phase === 'end') return '';
    const p = V.pub, stuck = p.waiting.filter((u) => V.offline.includes(u)), gone = V.offline.filter((u) => !p.players[u].left);
    return `${[...new Set([...stuck, ...gone])].map((u) => `<div class="row bk-off"><span class="grow">📵 ${esc(nm(u))}</span>${stuck.includes(u) ? btn('skip:' + u, 'Ötür', 'small secondary') : ''}${btn('kick:' + u, 'Çıxar', 'small secondary')}</div>`).join('')}
      <div class="bk-host"><span class="muted">👑</span>
        ${p.paused ? btn('resume', '▶ Davam', 'small') : `${['deal', 'talk'].includes(p.phase) ? btn('next', 'Növbəti ›', 'small secondary') : ''}${btn('pause', '⏸', 'small secondary')}${p.endsAt ? btn('more', '+30 san', 'small secondary') : ''}`}</div>`;
  }
  function game() {
    const p = V.pub, n = p.order.filter((u) => p.players[u].alive).length;
    const t = p.phase === 'setup' ? 'Bunker' : ['final', 'judge', 'future', 'end'].includes(p.phase) ? 'Final' : `${ICON[p.kind]} ${p.kind} <span class="muted">${p.round}/8</span>`;
    const tabs = [['game', '🎲', 'Oyun'], ['mine', '🃏', 'Mənim'], ['all', '👥', 'Hamı'], ['bunker', '🏚️', 'Bunker']];
    return `<div class="topbar"><button class="icon-btn" data-act="menu" aria-label="Menyu">☰</button><div class="title">${t}</div><button class="icon-btn" data-act="help" aria-label="Qaydalar">?</button></div>
      <div class="bk-info"><span>👥 ${n} nəfər → 🏚️ ${p.seats} yer</span><span data-mini></span></div>${strip()}${banners()}
      ${p.paused ? '<div class="bk-ban">⏸ Fasilə</div>' : ''}<div class="stack grow bk-body">${TABS[tab]()}</div>
      <div class="bk-foot">${hostBar()}<div class="bk-tabs">${tabs.map(([id, i, s]) => `<button class="${tab === id ? 'on' : ''} ${id === 'game' && tab !== 'game' && p.waiting.includes(V.uid) ? 'due' : ''}" data-act="tab:${id}"><span>${i}</span>${s}</button>`).join('')}</div></div>`;
  }
  const link = () => `${location.origin}${location.pathname}?b=${V.code}`;
  function lobby() {
    const s = V.pub, list = s.order.filter((u) => V.members[u]);
    return `<div class="topbar"><button class="icon-btn" data-act="menu" aria-label="Menyu">☰</button><div class="title">Bunker</div><button class="icon-btn" data-act="help" aria-label="Qaydalar">?</button></div>${banners()}
      <div class="stack grow"><div class="card center"><div class="muted">Otaq kodu</div><div class="bk-code">${V.code}</div><div class="bk-qr" id="qr"></div>${btn('share', '📤 Linki paylaş', 'secondary')}</div>
      <div class="section-title" style="margin:6px 0 0">Oyunçular (${list.length})</div>
      ${V.isHost && list.length > 1 ? '<div class="muted" style="font-size:14px">Stolda oturduğunuz sıra ilə düzün ↻</div>' : ''}
      <div class="stack" style="gap:8px">${list.map((u, i) => `<div class="player-row">${av(u)}<span class="pname">${esc(V.members[u].name)}${u === V.uid ? ' <span class="muted">(sən)</span>' : ''}${u === V.meta.host ? ' 👑' : ''}${V.members[u].on ? '' : ' 📵'}</span>
        ${V.isHost ? `${i ? `<button data-act="up:${u}" aria-label="Yuxarı">↑</button>` : ''}${i < list.length - 1 ? `<button data-act="down:${u}" aria-label="Aşağı">↓</button>` : ''}${u !== V.uid ? `<button data-act="drop:${u}" aria-label="Çıxar">✕</button>` : ''}` : ''}</div>`).join('')}</div>
      <div class="card">${V.isHost ? `<div class="opt"><div class="grow"><div class="opt-t">18+ kartlar</div><div class="opt-d">Uşaqlarla oynayanda söndür</div></div><button class="switch ${s.adult ? 'on' : ''}" data-act="adult" aria-label="18+ kartlar"></button></div>
        <div class="opt"><div class="grow opt-t">Müzakirə vaxtı</div><button class="btn small secondary" data-act="talk">${s.talk / 60} dəq</button></div>` : `<div class="muted">18+ kartlar: ${s.adult ? 'var' : 'yoxdur'} · Müzakirə: ${s.talk / 60} dəq</div>`}</div>
      <div class="grow"></div>${V.isHost ? `<button class="btn" data-act="start" ${list.length < L.MIN ? 'disabled' : ''}>${list.length < L.MIN ? `Ən azı ${L.MIN} oyunçu lazımdır` : 'Oyunu başlat'}</button>` : '<div class="muted center">Aparıcının başlatması gözlənilir…</div>'}</div>`;
  }

  // ---- Actions ----
  const send = (a) => N.send(a).catch(netFail);
  const ACT = {
    menu, help: () => rules(), home: () => goHome(),
    tab: (t) => { tab = t; paint(true); }, person, info: (k) => { if (opened.has(k)) opened.delete(k); else opened.add(k); paint(); },
    pick: (u) => { pick = u; paint(); }, vote: () => pick && send({ type: 'vote', to: pick }),
    judge: (x) => send({ type: 'judge', yes: x === '1' }), use: (id) => useCard(+id), show: (id) => send({ type: 'show', id: +id }),
    skip: (uid) => send({ type: 'skip', uid }), kick: (uid) => App.ask(`${nm(uid)} oyundan çıxarılsın? Qayıda bilməyəcək.`, () => send({ type: 'kick', uid })),
    take: () => N.takeOver().catch(() => toast('Aparıcı qayıtdı və ya başqası davam etdirir')),
    up: (uid) => send({ type: 'move', uid, by: -1 }), down: (uid) => send({ type: 'move', uid, by: 1 }), drop: (u) => N.removeMember(u).catch(netFail),
    adult: () => send({ type: 'set', adult: !V.pub.adult, talk: V.pub.talk }), talk: () => send({ type: 'set', adult: V.pub.adult, talk: V.pub.talk === 180 ? 120 : 180 }),
    share: async () => {
      const text = `Bunker oynayırıq! Otaq kodu: ${V.code}`;
      try { if (navigator.share) await navigator.share({ text, url: link() }); else { await navigator.clipboard.writeText(link()); toast('Link kopyalandı'); } } catch (_) {}
    },
    start: () => { sound(); const no = N.startGame(); if (no) toast(no); },
    close: () => App.ask('Otaq bağlansın?', () => N.close().catch(netFail)),
  };
  ['open', 'done', 'pass', 'next', 'pause', 'resume', 'more', 'again'].forEach((t) => { ACT[t] = () => send({ type: t }); });

  function menu() {
    const inGame = V.pub.phase !== 'lobby', others = Object.keys(V.members).filter((u) => u !== V.uid && V.members[u].on);
    if (V.frozen) return goHome();
    closeSheet = ui.sheet(`<div class="stack"><div class="center muted">Otaq ${V.code}</div>
      ${V.isHost && others.length ? '<button class="btn secondary" data-g>👑 Aparıcılığı başqasına ver</button>' : ''}
      <button class="btn secondary" data-h>Ana səhifə (otaqda qal)</button><button class="btn danger" data-l>${inGame ? 'Oyundan çıx' : 'Otaqdan çıx'}</button></div>`, (el, close) => {
      const g = el.querySelector('[data-g]');
      if (g) g.onclick = () => { close(); closeSheet = ui.sheet(`<h2>Kim aparsın?</h2><div class="stack" style="gap:8px">${others.map((u, i) => `<button class="group-btn" data-i="${i}"><span class="gb-text">${esc(V.members[u].name)}</span><span>›</span></button>`).join('')}</div>`, (e2, c2) => e2.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { c2(); N.giveHost(others[+b.dataset.i]).catch(netFail); }; })); };
      el.querySelector('[data-h]').onclick = () => { close(); goHome(); };
      el.querySelector('[data-l]').onclick = () => { close(); App.ask(inGame && V.pub.phase !== 'end' ? 'Oyundan çıxsan, kartların hamıya açılacaq və qayıda bilməyəcəksən. Çıxırsan?' : 'Otaqdan çıxırsan?', async () => { await N.leave(); goHome(); }); };
    });
  }
  function rules() {
    const r = N.cards() ? N.cards().rules : [];
    ui.sheet(`<h2>Bunker qaydaları</h2><div class="stack">${r.map((x) => `<div><strong>${esc(x.section)}</strong><div class="muted">${esc(x.text)}</div></div>`).join('') || '<div class="muted">Fəlakət baş verib, bunkerdə hamıya yer yoxdur. Hər raundda yeni kartını açıb niyə sağ qalmalı olduğunu sübut et. Sonda ən az faydalı olanlar kənarda qalır.</div>'}</div>`);
  }
  function goHome() { shown = false; stopClock(); if (lock) { lock.release().catch(() => {}); lock = null; } App.home(); }

  // ---- Painting ----
  function paint(top) {
    if (!shown || !V || !V.pub || !V.meta) return;
    const isLobby = V.pub.phase === 'lobby', html = isLobby ? lobby() : game();
    if (html === last && !top) return;
    last = html;
    const el = document.getElementById('app'), y = window.scrollY;
    el.className = `${cls}${top ? ' fade-in' : ''}`; el.innerHTML = html;
    el.querySelectorAll('[data-act]').forEach((n) => {
      const i = n.dataset.act.indexOf(':'), name = i < 0 ? n.dataset.act : n.dataset.act.slice(0, i), arg = i < 0 ? undefined : n.dataset.act.slice(i + 1);
      n.addEventListener('click', () => {
        if (!n.disabled && n.classList.contains('btn')) { n.disabled = true; setTimeout(() => { n.disabled = false; }, 900); } // no double taps
        ACT[name](arg);
      });
    });
    window.scrollTo(0, top ? 0 : y);
    if (isLobby) drawQr();
    drawClock();
  }
  async function drawQr() {
    if (!window.qrcode) await new Promise((ok) => { const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
    const el = document.getElementById('qr');
    if (!el || !window.qrcode) return;
    const q = window.qrcode(0, 'M'); q.addData(link()); q.make();
    el.innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
  }
  function drawClock() {
    if (!shown || !V || !V.pub) return;
    const p = V.pub, ms = p.paused ? p.paused.left : p.endsAt ? p.endsAt - N.now() : null;
    const s = ms === null || ms === undefined ? null : Math.max(0, Math.ceil(ms / 1000)), text = s === null ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    document.querySelectorAll('[data-timer]').forEach((e) => { e.textContent = text; e.classList.toggle('low', s !== null && s <= 10); });
    const m = document.querySelector('[data-mini]'); if (m) m.textContent = text && `⏱ ${text}`;
    if (s === 0 && V.isHost && rang !== p.step && ['turn', 'talk', 'tie', 'out', 'final'].includes(p.phase)) { rang = p.step; beep(); }
  }
  function startClock() { stopClock(); timer = setInterval(drawClock, 250); }
  function stopClock() { clearInterval(timer); timer = null; }
  // Only the host's phone makes a sound, otherwise ten phones ring at once
  function sound() { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (_) {} }
  function beep() {
    if (!audio) return;
    [0, 0.22].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + d; o.frequency.value = 660; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.2); });
  }
  async function awake() { if (shown && navigator.wakeLock && document.visibilityState === 'visible') try { lock = await navigator.wakeLock.request('screen'); } catch (_) {} }
  document.addEventListener('visibilitychange', awake);
  document.addEventListener('pointerdown', () => { if (shown && V && V.isHost) sound(); });

  // A strip from the top: what somebody just played, or something only you were told
  function pop(e, secret) {
    const el = document.createElement('button');
    el.className = `bk-pop ${secret ? 'secret' : ''}`;
    el.innerHTML = `${secret ? '<div class="bk-k">🔒 Yalnız sən görürsən</div>' : ''}<strong>${esc(e.text)}</strong>${e.cards.map((c) => card(c)).join('')}`;
    document.querySelectorAll('.bk-pop').forEach((x) => { if (x.classList.contains('secret') === !!secret) x.remove(); });
    el.onclick = () => el.remove(); document.body.appendChild(el);
    if (!secret) setTimeout(() => el.remove(), 8000);
  }
  function news() {
    const f = V.pub.flash ? V.pub.flash.n : 0, notes = V.hand ? V.hand.notes : [], top = notes.length ? notes[0].n : 0;
    if (V.pub.phase === 'lobby') { seenFlash = seenNote = 0; return; }
    if (seenFlash === null) seenFlash = f;
    if (V.hand && seenNote === null) seenNote = top;
    if (f > seenFlash) { seenFlash = f; if (shown) { pop(V.pub.flash); vibrate(60); } }
    if (V.hand && top > seenNote) { const n = notes.filter((x) => x.n > seenNote); seenNote = top; if (shown) n.reverse().forEach((x) => (x.err ? toast(x.text) : pop(x, true))); }
  }

  N.on((v) => {
    if (v.closed) {
      if (!shown) { V = null; return; }
      if (v.last && v.last.phase === 'end' && V) { V = { ...V, frozen: true, isHost: false }; paint(); return; }
      toast(v.closed); V = null; return entry();
    }
    if (!v.code) return;
    V = v;
    if (!V.pub || !V.meta) return;
    news();
    if (V.pub.step !== lastStep) {
      const first = lastStep === null; lastStep = V.pub.step; pick = null;
      if (closeSheet && !first) { closeSheet(); closeSheet = null; }
      const mine = V.pub.phase !== 'lobby' && (V.pub.waiting.includes(V.uid) || ['setup', 'deal', 'prevote', 'reveal', 'out', 'final', 'end'].includes(V.pub.phase));
      if (mine || V.pub.phase === 'lobby') tab = 'game';
      if (shown && !first && V.pub.phase === 'turn' && V.pub.turn === V.uid) vibrate([80, 60, 80]);
      return paint(tab === 'game');
    }
    if (V.pub.ask === V.uid && tab !== 'game') tab = 'game';
    paint();
  });

  // ---- Getting in ----
  const NAME = 'og_bunker_name';
  const getName = () => { try { return localStorage.getItem(NAME) || ''; } catch (_) { return ''; } };
  function message(text, actions = '') {
    App.render(`<div class="topbar"><button class="icon-btn" data-act="back">‹</button><div class="title">Bunker</div><span style="width:40px"></span></div><div class="pass"><div class="bk-emoji">🏚️</div><div class="who" style="font-size:20px">${text}</div>${actions}</div>`, { back: goHome, retry: () => open() }, { cls });
  }
  function entry(code = '') {
    last = '';
    App.render(`<div class="topbar"><button class="icon-btn" data-act="back">‹</button><div class="title">Bunker</div><button class="icon-btn" data-act="help">?</button></div>
      <div class="stack grow"><div class="center"><div class="bk-emoji">🏚️</div><h2>${code ? `Otaq ${esc(code)}` : 'Bunkerdə hamıya yer yoxdur'}</h2><div class="muted">4–16 nəfər, hərə öz telefonundan</div></div>
      <input type="text" id="bname" placeholder="Adını yaz" maxlength="16" autocomplete="off" value="${esc(getName())}" />
      ${code ? '' : `${btn('create', 'Otaq yarat')}<div class="center muted">və ya dostunun otağına qoşul</div>`}
      <form id="jf" class="stack">${code ? '' : '<input type="text" id="bcode" class="bk-codein" placeholder="0000" inputmode="numeric" maxlength="4" autocomplete="off" aria-label="Otaq kodu" />'}<button class="btn ${code ? '' : 'secondary'}" type="submit" id="jb">Qoşul</button></form></div>`, {
      back: goHome, help: () => rules(),
      create: () => go(async (n) => { sound(); await N.create(n); }),
    }, { cls });
    const go = async (fn) => {
      const n = document.getElementById('bname').value.trim().replace(/\s+/g, ' ');
      if (!n) { toast('Əvvəl adını yaz'); return document.getElementById('bname').focus(); }
      try { localStorage.setItem(NAME, n); } catch (_) {}
      const all = document.querySelectorAll('#app .btn'); all.forEach((b) => { b.disabled = true; });
      lastStep = null; seenFlash = seenNote = null; V = null;
      try { await fn(n); } catch (e) { toast(friendly(e)); all.forEach((b) => { b.disabled = false; }); }
    };
    document.getElementById('jf').addEventListener('submit', (e) => {
      e.preventDefault();
      const c = code || document.getElementById('bcode').value.trim();
      if (!/^\d{4}$/.test(c)) return toast('Kod 4 rəqəmdir');
      go((n) => N.join(c, n));
    });
  }
  const friendly = (e) => (/[əıöüğşç]/i.test(e.message) && !/firebase/i.test(e.message) ? e.message : 'Qoşulmaq alınmadı, internetə bax və yenə yoxla');

  async function open(code) {
    shown = true; last = ''; tab = 'game'; lastStep = null; seenFlash = seenNote = null;
    if (!N.ready()) return message('Bunker hələ internetə qoşulmayıb');
    startClock(); awake();
    if (!N.saved() || (code && N.saved().code !== code)) { N.connect().catch(() => {}); return entry(code); }
    message('Otağa qayıdılır…');
    try {
      if (!(await N.resume())) return entry(code);
      const v = N.view(); if (v.pub && v.meta) { V = v; news(); lastStep = v.pub.step; paint(true); }
    } catch (e) { message(friendly(e), btn('retry', 'Yenə yoxla')); }
  }

  App.register('bunker', { start: () => open() });
  window.addEventListener('DOMContentLoaded', () => {
    const c = new URLSearchParams(location.search).get('b');
    if (!c || !/^\d{4}$/.test(c)) return;
    history.replaceState(null, '', location.pathname);
    open(c);
  });
})();
