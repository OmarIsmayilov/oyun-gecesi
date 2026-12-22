// Bunker — screens. Draws only what this phone is allowed to know: the public view and its own hand.
(() => {
  const { esc, toast, ui, vibrate } = App;
  const N = BunkerNet, L = BunkerLogic, cls = 'bunk-theme';
  const ICON = { 'Peşə': '💼', Biologiya: '🧬', 'Sağlamlıq': '❤️‍🩹', Hobbi: '🎯', Fobiya: '😱', Baqaj: '🎒', Xarakter: '🎭', Fakt: '📌', 'Xüsusi': '🃏', 'Fəlakət': '☄️', Bunker: '🏚️', 'Təhlükə': '⚠️' };
  const NEG = L.specials.NEGATIVE;

  let V = null, shown = false, tab = 'game', pick = null, last = '', lastStep = null, openRow = null;
  let seenFlash = null, seenNote = null, closeSheet = null, timer = null, lock = null, audio = null, rang = null;

  const find = (k, id) => N.cards().cards[k].find((c) => c.id === id) || { title: '?' };
  const nm = (u) => (V.pub.players && V.pub.players[u] ? V.pub.players[u].name : (V.members[u] || {}).name || '…');
  const who = (u) => (u === V.uid ? 'Sən' : esc(nm(u)));
  const btn = (act, text, c = '') => `<button class="btn ${c}" data-act="${act}">${text}</button>`;

  // ---- Cards ----
  function sub(c, d) {
    if (!c.plus || !d.sub) return d.sub || '';
    const m = d.sub.match(/^(\d+)(.*)$/);
    if (!m) return `${d.sub} (+${c.plus} il)`;
    return (c.k === 'Biologiya' ? Math.max(18, +m[1] + c.plus) : +m[1] + c.plus) + m[2];
  }
  function card(c, o = {}) {
    if (!c) return '';
    const d = c.healed ? { title: 'Tam sağlam', text: 'Müalicə olunub.' } : find(c.k, c.id), s = sub(c, d);
    return `<div class="bk ${o.big ? 'big' : ''} ${c.k === 'Bunker' && NEG.includes(c.id) ? 'bad' : ''}">
      <div class="bk-i">${ICON[c.k]}</div><div class="grow"><div class="bk-k">${esc(c.k)}${o.tag ? ` · ${o.tag}` : ''}</div>
      <div class="bk-t">${esc(d.title)}${s && c.k !== 'Təhlükə' ? ` <span class="bk-s">${esc(s)}</span>` : ''}</div>
      ${d.text && !o.short ? `<div class="bk-d">${esc(d.text)}</div>` : ''}
      ${c.k === 'Təhlükə' && s && !o.short ? `<div class="bk-d">Kim lazımdır: <strong>${esc(s)}</strong></div>` : ''}</div></div>`;
  }
  function disaster() {
    const d = find('Fəlakət', V.pub.disaster), y = V.pub.half ? d.years / 2 : d.years;
    return `<div class="bk-disaster"><div class="bk-k">☄️ Fəlakət</div><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p>
      <div class="bk-facts"><div><b>${String(y).replace('.', ',')} il</b>bunkerdə</div><div><b>${esc(d.alive)}</b>sağ qalıb</div><div><b>${V.pub.seats} yer</b>bunkerdə</div></div>
      <p class="muted">Çöldə: ${esc(d.outside)}</p></div>`;
  }
  const bunkerCards = () => V.pub.bunker.map((id) => card({ k: 'Bunker', id })).join('');
  const threats = () => V.pub.threats.map((id) => card({ k: 'Təhlükə', id })).join('');
  function openCards(u, except) {
    const p = V.pub.players[u];
    const main = L.KINDS.filter((k) => p.slots[k] && k !== except).map((k) => {
      const s = p.slots[k];
      return s.open && s.card ? card(s.card, { short: true })
        : `<div class="bk closed"><div class="bk-i">${ICON[k]}</div><div class="bk-k grow">${k}: ${s.open ? 'yoxdur' : 'bağlıdır'}</div></div>`;
    }).join('');
    return main + p.extras.map((c) => card(c, { short: true, tag: 'əlavə' })).join('')
      + p.sp.map((c) => card({ k: 'Xüsusi', id: c.id }, { short: true, tag: c.used ? 'işlənib' : 'göstərilib' })).join('');
  }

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
      const label = (x) => (s.t === 'player' ? who(x) : s.t === 'bunker' ? esc(find('Bunker', x).title) : esc(x));
      closeSheet = ui.sheet(`${card({ k: 'Xüsusi', id }, { big: true })}
        ${s ? `<p class="center" style="font-weight:700">${s.label}</p><div class="stack" style="gap:8px">${list.map((x, i) => `<button class="group-btn" data-i="${i}"><span class="gb-text">${label(x)}</span><span>›</span></button>`).join('')}</div>`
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
  const waitLine = () => (V.pub.waiting.length ? `<div class="muted center">Gözlənilir: ${names(V.pub.waiting)}</div>` : '');
  const head = (emoji, title, text = '') => `<div class="center"><div class="bk-emoji">${emoji}</div><h2>${title}</h2>${text ? `<div class="muted">${text}</div>` : ''}</div>`;
  const passBox = () => {
    if (!V.hand || !V.pub.players[V.uid].alive) return '';
    const n = V.pub.passed.length, all = V.pub.order.filter((u) => V.pub.players[u].alive).length;
    return V.pub.passed.includes(V.uid) ? `<div class="muted center">Digərləri gözlənilir (${n}/${all})</div>`
      : `${useButtons()}${btn('pass', usable().length ? 'Kart işlətmirəm' : 'Davam', usable().length ? 'ghost' : '')}`;
  };

  const SCREEN = {
    setup: () => `${disaster()}<div class="section-title">Bunkerinizdə nə var</div>${bunkerCards()}
      <div class="card center">Hərənin gizli 2 Xüsusi kartı var: <button class="link" data-act="tab:mine">bax</button></div>
      ${V.isHost ? btn('next', '1-ci raundu başlat') : '<div class="muted center">Hamı oxuyandan sonra aparıcı başladacaq</div>'}`,
    deal: () => {
      const s = V.hand && V.hand.slots[V.pub.kind], fresh = [4, 7].includes(V.pub.round);
      return `${fresh ? `<div class="section-title">Yeni təhlükə</div>${card({ k: 'Təhlükə', id: V.pub.threats.at(-1) }, { big: true })}<div class="muted center">Müdafiəndə bu problemi necə həll edəcəyini də de</div>` : ''}
        <div class="section-title">Yeni kartın. Hələ yalnız sən görürsən</div>${s && !s.open ? card(s.card, { big: true }) : '<div class="card center muted">Bu raundda kartın yoxdur</div>'}
        ${clock()}<div class="muted center">İlk danışan: ${who(V.pub.next[0])}</div>`;
    },
    turn: () => {
      const u = V.pub.turn, me = u === V.uid, k = V.pub.kind, s = me && V.hand ? V.hand.slots[k] : V.pub.players[u].slots[k], mute = V.pub.fx.silent.includes(u);
      const next = V.pub.next.length ? `<div class="muted center">Sonra: ${names(V.pub.next.slice(0, 3))}</div>` : '';
      const none = `<div class="card center muted">${k} kartı yoxdur</div>`;
      const body = V.pub.speaking
        ? `${s.card ? card(s.card, { big: true }) : none}${mute ? '<div class="card center">🤐 Sükut: bu raundda danışmaq olmaz</div>' : ''}${clock()}${me ? btn('done', 'Bitdi') : ''}`
        : me ? `${s.card ? card(s.card, { big: true }) : none}${btn('open', mute ? 'Kartımı aç' : 'Kartımı aç və danış')}`
          : '<div class="card center muted">Kartını açması gözlənilir</div>';
      return `${head(me ? '🎤' : '👂', me ? 'Sənin növbən' : V.pub.speaking ? `${who(u)} danışır` : `Növbə: ${who(u)}`, me && !mute ? 'Niyə bunkerə məhz sən düşməlisən?' : '')}${body}${me ? useButtons() : ''}${next}${!me && V.pub.round > 1 ? `<div class="section-title">Digər kartları</div>${openCards(u, k)}` : ''}`;
    },
    talk: () => `${head('💬', 'Ümumi müzakirə', 'Kim faydalıdır, kim təhlükəlidir?')}${clock()}
      <div class="card center">${V.pub.willVote ? '🗳️ Sonra səsvermə olacaq' : 'Bu raundda səsvermə yoxdur'}</div>${btn('tab:all', 'Hamının kartlarına bax', 'secondary')}`,
    prevote: () => `${head('🗳️', 'Səsvermə başlayır', 'Əvvəl səsverməyə aid Xüsusi kartlar açılır')}${clock()}${passBox()}`,
    vote: () => {
      const o = (V.hand && V.hand.voteOptions) || [], done = V.pub.vote.voted;
      if (V.hand && V.hand.voted) return `${head('✅', 'Səsin qeydə alındı', `Sənin seçimin: ${who(V.hand.voted)}`)}${waitLine()}`;
      if (!o.length) return `${head('🗳️', V.pub.vote.re ? 'Yenidən səsvermə' : 'Səsvermə', V.hand && V.pub.players[V.uid].alive ? 'Bu dəfə səs verə bilmirsən' : 'Oyundakılar səs verir')}${waitLine()}`;
      return `${head('🗳️', V.pub.vote.re ? 'Yenidən səsvermə' : 'Kim kənarda qalsın?', `Səs verib: ${done.length}`)}
        <div class="targets">${o.map((u) => `<button class="target ${pick === u ? 'sel' : ''}" data-act="pick:${u}">${App.avatar(nm(u))}<span class="tname">${esc(nm(u))}</span></button>`).join('')}</div>
        <button class="btn" data-act="vote" ${pick ? '' : 'disabled'}>${pick ? `Səs ver: ${esc(nm(pick))}` : 'Bir nəfər seç'}</button>`;
    },
    reveal: () => {
      const t = V.pub.vote, num = (x) => String(x).replace('.', ',');
      const rows = t.cands.slice().sort((a, b) => t.sum[b] - t.sum[a]).filter((u) => t.sum[u] > 0 || t.list.some((x) => x.to === u));
      return `${head('📣', 'Səslər açıldı', t.tied.length > 1 ? `Bərabərlik: ${names(t.tied)}` : `Ən çox səs: ${who(t.tied[0])}`)}
        <div class="stack" style="gap:8px">${rows.map((u) => `<div class="card vote-row ${t.tied.includes(u) ? 'top' : ''}"><div class="row"><strong class="grow">${who(u)}</strong><span class="vote-n">${num(t.sum[u])}</span></div>
          <div class="muted">${t.list.filter((x) => x.to === u).map((x) => who(x.from) + (x.w === 1 ? '' : ` (${num(x.w)} səs)`)).join(', ')}</div></div>`).join('') || '<div class="card center muted">Heç kim səs almadı</div>'}</div>
        ${clock('timer small')}${passBox()}`;
    },
    tie: () => { const u = V.pub.tie.list[V.pub.tie.i], me = u === V.uid; return `${head('⚖️', 'Bərabərlik', `Əlavə müdafiə: ${names(V.pub.tie.list)}`)}<div class="card center"><strong>${who(u)}</strong> danışır</div>${clock()}${me ? btn('done', 'Bitdi') : ''}<div class="muted center">Sonra yalnız onlar arasında yenidən səs verilir</div>`; },
    out: () => { const u = V.pub.out.uid, me = u === V.uid; return `${head('🚪', me ? 'Sən kənarda qaldın' : `${who(u)} kənarda qaldı`, V.pub.out.also.length ? `Özü ilə apardı: ${names(V.pub.out.also)}` : 'Son söz')}${clock()}${me ? useButtons() + btn('done', 'Bitdi') : ''}<div class="section-title">Kartları</div>${openCards(u)}`; },
    final: () => { const t = V.pub.order.filter((u) => V.pub.players[u].alive); return `${head('🏚️', 'Final', `Bunkerdəkilər: ${names(t)}`)}${clock()}<div class="card center">3 təhlükənin hamısını necə dəf edəcəksiniz? Açıq kartlarınıza əsaslanın.</div>${threats()}${t.includes(V.uid) ? btn('done', 'İzahımız bitdi') : ''}`; },
    judge: () => judge('⚖️', 'Bunker komandası təhlükələri dəf etdi?', 'Bacardılar', 'Bacarmadılar'),
    future: () => judge('🌱', 'Bu qrup çölə çıxıb yeni həyat qura bilərmi?', 'Qura bilər', 'Qura bilməz'),
    end: () => {
      const { win, yes, no, future } = V.pub.verdict, t = V.pub.order.filter((u) => V.pub.players[u].alive);
      return `<div class="banner ${win ? 'bk-win' : 'bk-lose'}"><div class="emoji">${win ? '🏆' : '💀'}</div><h1>${win ? 'Bunker sağ qaldı!' : 'Bəşəriyyət məhv oldu'}</h1>
        <div>${win ? `Qaliblər: ${names(t)}` : 'Heç kim qalib deyil'}</div>${yes !== undefined ? `<div style="opacity:.85">Hakimlər: ${yes} lehinə, ${no} əleyhinə</div>` : ''}</div>
        ${future !== undefined ? `<div class="card center">${future ? '🌱 Hakimlər inanır ki, onlar yeni həyat quracaq' : '🥀 Hakimlərə görə, yeni həyat alınmayacaq'}</div>` : ''}
        ${btn('tab:all', 'Hamının kartlarına bax', 'secondary')}
        ${V.frozen ? btn('home', 'Ana səhifə') : V.isHost ? btn('again', 'Yenidən oyna') + btn('close', 'Otağı bağla', 'ghost') : '<div class="muted center">Yenidən oynamaq üçün aparıcını gözləyin</div>'}`;
    },
  };
  function judge(e, q, a, b) {
    const mine = V.pub.judges.includes(V.uid);
    return `${head(e, q)}${mine && !V.hand.judged ? btn('judge:1', a) + btn('judge:0', b, 'secondary') : `<div class="card center muted">${mine ? 'Cavabın qeydə alındı' : 'Qovulanlar qərar verir'}</div>`}${waitLine()}`;
  }

  // ---- Other tabs ----
  const TABS = {
    game: () => (V.pub.ask === V.uid ? askBox() : '') + SCREEN[V.pub.phase](),
    mine: () => {
      if (!V.hand) return '<div class="card center muted">Sən bu oyunda deyilsən</div>';
      const h = V.hand;
      return `<div class="section-title">Xüsusi kartlarım</div>${h.sp.map((c) => `<div class="bk-sp ${c.used ? 'used' : ''}">${card({ k: 'Xüsusi', id: c.id }, { tag: c.shown ? 'hamı görüb' : 'gizli' })}
          <button class="btn small ${c.why ? 'secondary' : ''}" data-act="use:${c.id}" ${c.why ? 'disabled' : ''}>${c.why ? esc(c.why) : 'İşlət'}</button></div>`).join('')}
        <div class="section-title">Kartlarım</div>${L.KINDS.filter((k) => h.slots[k]).map((k) => (h.slots[k].card ? card(h.slots[k].card, { tag: h.slots[k].open ? 'açıq' : '🔒 yalnız sən görürsən' }) : `<div class="bk closed"><div class="bk-i">${ICON[k]}</div><div class="bk-k">${k}: yoxdur</div></div>`)).join('') || '<div class="card center muted">Kartlar 1-ci raunddan paylanır</div>'}
        ${h.extras.map((c) => card(c, { tag: 'əlavə' })).join('')}
        ${h.notes.some((n) => !n.err) ? `<div class="section-title">Gizli qeydlərim</div>${h.notes.filter((n) => !n.err).map((n) => `<div class="card"><div>${esc(n.text)}</div>${n.cards.map((c) => card(c)).join('')}</div>`).join('')}` : ''}`;
    },
    all: () => V.pub.order.map((u) => {
      const p = V.pub.players[u], off = V.offline.includes(u), open = openRow === u;
      const state = p.alive ? (p.hidden ? `🃏 ${p.hidden} gizli` : '') : p.left ? 'oyundan çıxıb' : p.outRound ? `${p.outRound}-${L.ord(p.outRound)} raundda qovulub` : '';
      return `<div class="card bk-p ${p.alive ? '' : 'dead'}"><button class="bk-ph" data-act="row:${u}">${App.avatar(p.name)}<span class="grow"><strong>${who(u)}</strong>${off && !p.left ? ' <span class="pill">📵 xətdə deyil</span>' : ''}<br><span class="muted">${state}</span></span><span class="muted">${open ? '▴' : '▾'}</span></button>
        ${open ? openCards(u) : `<div class="bk-line">${L.KINDS.filter((k) => p.slots[k] && p.slots[k].open && p.slots[k].card).map((k) => { const c = p.slots[k].card; return `<span class="chip-name">${ICON[k]} ${c.healed ? 'Tam sağlam' : esc(find(k, c.id).title)}</span>`; }).join('')}</div>`}</div>`;
    }).join(''),
    bunker: () => `${disaster()}${V.pub.threats.length ? `<div class="section-title">Təhlükələr</div>${threats()}` : ''}<div class="section-title">Bunker</div>${bunkerCards()}
      ${V.pub.log.length ? `<div class="section-title">Nələr oldu</div>${V.pub.log.map((e) => `<div class="card bk-log">${e.icon} ${esc(e.text)}${e.cards.length ? `: <strong>${e.cards.map((c) => esc(c.healed ? 'Tam sağlam' : find(c.k, c.id).title)).join(', ')}</strong>` : ''}</div>`).join('')}` : ''}`,
  };
  const askBox = () => `<div class="card"><strong>👁️ İfşa: Xüsusi kartlarından birini hamıya göstər</strong><div class="stack" style="margin-top:10px">${V.hand.sp.filter((c) => !c.used && !c.shown).map((c) => btn('show:' + c.id, esc(find('Xüsusi', c.id).title), 'secondary')).join('')}</div></div>`;

  // ---- Frame ----
  function banners() {
    if (V.frozen) return '';
    if (!V.online) return '<div class="bk-ban">📡 Əlaqə kəsildi, qoşulur…</div>';
    if (V.hostLost) return `<div class="bk-ban">Aparıcının telefonu cavab vermir ${btn('take', 'Oyunu mən davam etdirim', 'small')}</div>`;
    return '';
  }
  function hostBar() {
    if (!V.isHost || V.frozen || V.pub.phase === 'end') return '';
    const p = V.pub, stuck = p.waiting.filter((u) => V.offline.includes(u)), gone = V.offline.filter((u) => !p.players[u].left);
    return `${[...new Set([...stuck, ...gone])].map((u) => `<div class="row bk-off"><span class="grow">📵 ${esc(nm(u))}</span>${stuck.includes(u) ? btn('skip:' + u, 'Ötür', 'small secondary') : ''}${btn('kick:' + u, 'Çıxar', 'small secondary')}</div>`).join('')}
      <div class="bk-host"><span class="muted">Aparıcı</span>
        ${p.paused ? btn('resume', '▶ Davam', 'small') : `${['deal', 'talk'].includes(p.phase) ? btn('next', 'Növbəti ›', 'small secondary') : ''}${btn('pause', '⏸', 'small secondary')}${p.endsAt ? btn('more', '+30 san', 'small secondary') : ''}`}</div>`;
  }
  function game() {
    const p = V.pub, n = p.order.filter((u) => p.players[u].alive).length;
    const t = p.phase === 'setup' ? 'Bunker' : ['final', 'judge', 'future', 'end'].includes(p.phase) ? 'Final' : `Raund ${p.round} · ${p.kind}`;
    const tabs = [['game', '🎲', 'Oyun'], ['mine', '🃏', 'Kartlarım'], ['all', '👥', 'Hamı'], ['bunker', '🏚️', 'Bunker']];
    return `<div class="topbar"><button class="icon-btn" data-act="menu" aria-label="Menyu">☰</button><div class="title">${t}</div><button class="icon-btn" data-act="help" aria-label="Qaydalar">?</button></div>
      <div class="bk-info"><span>🚪 ${p.seats} yer · 👥 ${n} nəfər</span><span data-mini></span></div>${banners()}
      ${p.paused ? '<div class="bk-ban">⏸ Fasilə</div>' : ''}<div class="stack grow bk-body">${TABS[tab]()}</div>
      <div class="bk-foot">${hostBar()}<div class="bk-tabs">${tabs.map(([id, i, s]) => `<button class="${tab === id ? 'on' : ''} ${id === 'game' && tab !== 'game' && p.waiting.includes(V.uid) ? 'due' : ''}" data-act="tab:${id}"><span>${i}</span>${s}</button>`).join('')}</div></div>`;
  }
  const link = () => `${location.origin}${location.pathname}?b=${V.code}`;
  function lobby() {
    const s = V.pub, list = s.order.filter((u) => V.members[u]);
    return `<div class="topbar"><button class="icon-btn" data-act="menu" aria-label="Menyu">☰</button><div class="title">Bunker</div><button class="icon-btn" data-act="help" aria-label="Qaydalar">?</button></div>${banners()}
      <div class="stack grow"><div class="card center"><div class="muted">Otaq kodu</div><div class="bk-code">${V.code}</div><div class="bk-qr" id="qr"></div>${btn('share', '📤 Linki paylaş', 'secondary')}</div>
      <div class="section-title" style="margin:6px 0 0">Oyunçular (${list.length})</div>
      ${V.isHost && list.length > 1 ? '<div class="muted" style="font-size:14px">Sıranı stolda oturduğunuz kimi düzün, saat əqrəbi istiqamətində</div>' : ''}
      <div class="stack" style="gap:8px">${list.map((u, i) => `<div class="player-row">${App.avatar(V.members[u].name)}<span class="pname">${esc(V.members[u].name)}${u === V.uid ? ' <span class="muted">(sən)</span>' : ''}${u === V.meta.host ? ' 👑' : ''}${V.members[u].on ? '' : ' 📵'}</span>
        ${V.isHost ? `${i ? `<button data-act="up:${u}" aria-label="Yuxarı">↑</button>` : ''}${i < list.length - 1 ? `<button data-act="down:${u}" aria-label="Aşağı">↓</button>` : ''}${u !== V.uid ? `<button data-act="drop:${u}" aria-label="Çıxar">✕</button>` : ''}` : ''}</div>`).join('')}</div>
      <div class="card">${V.isHost ? `<div class="opt"><div class="grow"><div class="opt-t">18+ kartlar</div><div class="opt-d">Uşaqlarla oynayanda söndür</div></div><button class="switch ${s.adult ? 'on' : ''}" data-act="adult" aria-label="18+ kartlar"></button></div>
        <div class="opt"><div class="grow opt-t">Müzakirə vaxtı</div><button class="btn small secondary" data-act="talk">${s.talk / 60} dəq</button></div>` : `<div class="muted">18+ kartlar: ${s.adult ? 'var' : 'yoxdur'} · Müzakirə: ${s.talk / 60} dəq</div>`}</div>
      <div class="grow"></div>${V.isHost ? `<button class="btn" data-act="start" ${list.length < L.MIN ? 'disabled' : ''}>${list.length < L.MIN ? `Ən azı ${L.MIN} oyunçu lazımdır` : 'Oyunu başlat'}</button>` : '<div class="muted center">Aparıcının başlatması gözlənilir…</div>'}</div>`;
  }

  // ---- Actions ----
  const send = (a) => N.send(a).catch(netFail);
  const ACT = {
    menu, help: () => rules(), home: () => goHome(),
    tab: (t) => { tab = t; paint(true); }, row: (u) => { openRow = openRow === u ? null : u; paint(); },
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
    el.innerHTML = `${secret ? '<div class="bk-k">🔒 Bunu yalnız sən görürsən</div>' : ''}<strong>${esc(e.text)}</strong>${e.cards.map((c) => card(c)).join('')}<div class="muted" style="font-size:13px">Bağlamaq üçün toxun</div>`;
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
