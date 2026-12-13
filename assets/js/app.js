/* Aslida — prototip holat mashinasi (PLAN.md 6.4–6.6).
   Har beat: render(i) -> yakuniy DOM (pose), ENTER[i] -> faqat oldinga ketma-ket o'tishda animatsiya. */
(function () {
  const A = window.ASLIDA, D = A.data, E = A.ease;
  A.imgBase = '../assets/img/'; // ChatGPT'da yaratilgan suratlar; yo'q bo'lsa SVG chizma qoladi
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement;
  const EMBED = A.qs.get('embed') === '1';
  const PITCH = A.qs.get('pitch') === '1';
  const T = D.beats.length;
  if (EMBED) html.classList.add('mode-embed');
  if (PITCH) html.classList.add('pitch');

  /* ---------- Ikonkalar ---------- */
  const sv = (d, o = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o}>${d}</svg>`;
  const I = {
    search: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="3"'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M11 2l1.9 5.6L18.5 9.5l-5.6 1.9L11 17l-1.9-5.6L3.5 9.5l5.6-1.9z"/><path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9z"/></svg>',
    shield: sv('<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    camera: sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    chat: sv('<path d="M4 5h16v11H9l-5 4z"/>'),
    wallet: sv('<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12.5h2M6 6l9-3 1.5 3"/>'),
    arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    alert: sv('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.3"/>'),
    restart: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  };
  const CHECK_DRAW = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="draw ckp" pathLength="1" d="M7 16.5l6 6L25 10"/></svg>';

  /* ---------- Yordamchilar ---------- */
  const so = (n) => A.fmt(n) + ' so’m';
  const cls = (s) => (s == null ? 'new' : s >= 85 ? 'good' : s >= 70 ? 'mid' : 'low');
  const scoreChip = (v) => (v.score == null ? `<span class="score new">Yangi · ${v.n} tashrif</span>` : `<span class="score ${cls(v.score)}"><b>${v.score}%</b> va’da · ${v.n} tashrif</span>`);
  const fresh = (t, stale) => `<span class="fresh ${stale ? 'stale' : ''}">${I.clock}${t}</span>`;
  const QUERY = '2 bola bilan, hovuzli, 1,5 mln gacha, shanba';
  const hotIf = (c) => (c ? 'data-hot' : '');

  function qr(seed0 = 4821) {
    const n = 21, s = 5; let seed = seed0, r = '';
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const inF = (i, j) => (i < 8 && j < 8) || (i > 12 && j < 8) || (i < 8 && j > 12);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (!inF(i, j) && rnd() > 0.5) r += `<rect x="${i * s}" y="${j * s}" width="${s}" height="${s}"/>`;
    const f = (x, y) => `<rect x="${x * s}" y="${y * s}" width="${7 * s}" height="${7 * s}" fill="#0B1A15"/><rect x="${(x + 1) * s}" y="${(y + 1) * s}" width="${5 * s}" height="${5 * s}" fill="#fff"/><rect x="${(x + 2) * s}" y="${(y + 2) * s}" width="${3 * s}" height="${3 * s}" fill="#0B1A15"/>`;
    return `<svg class="qr" viewBox="0 0 ${n * s} ${n * s}" shape-rendering="crispEdges" aria-hidden="true"><g fill="#0B1A15">${r}</g>${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
  }
  const brackets = (sw = 5) => `<svg class="fr" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 32V19a13 13 0 0 1 13-13h13"/><path d="M88 6h13a13 13 0 0 1 13 13v13"/><path d="M114 88v13a13 13 0 0 1-13 13H88"/><path d="M32 114H19a13 13 0 0 1-13-13V88"/></svg>`;

  function prmRow(p, o = {}) {
    const n = o.n || D.N;
    const pct = Math.round((p.ok / n) * 100);
    return `<li class="prm ${o.bad ? 'bad' : ''}"><span class="ic">${o.bad ? I.x : I.check}</span><div><b>${p.text}</b><small>${o.small || `${p.ok}/${n} tasdiq · ${p.last}`}</small><i class="bar"><i style="transform:scaleX(${pct / 100})"></i></i></div><span class="pct">${pct}%</span></li>`;
  }

  /* ---------- Ekranlar (render) ---------- */
  const R = {};

  R.search = (b) => {
    const V = D.venues;
    let h = `<div class="body"><p class="muted" style="font-size:14px">Salom, Nodira</p>
      <h1 class="h1">Shu dam olish kuni<br>qayerga boramiz?</h1>
      <div class="search ${b >= 2 ? 'filled' : ''}" ${hotIf(b === 1)}>${I.search}<span class="q" data-ph="Masalan: 2 bola, hovuzli, shanba">${b >= 2 ? QUERY : ''}</span><button class="search-go" ${hotIf(b === 2)}>Topish</button></div>`;
    if (b === 1) h += `<div class="chips row quick">${['Hovuzli', 'Bolalar bilan', '1,5 mln gacha', 'Shu shanba'].map((c) => `<span class="chip">${c}</span>`).join('')}</div>`;
    else h += `<p class="ai-lbl">${I.spark} AI tushundi:</p><div class="chips aichips">${['2 bola', 'Hovuzli', '≤ 1 500 000 so’m', 'Shanba, 19-dekabr'].map((c) => `<span class="chip ai">${c}</span>`).join('')}</div>`;
    if (b < 3) {
      h += `<div class="sec-h"><span>Bugun jonli</span><small>5 maskan · 112 tasdiq</small></div><div class="hrow">` +
        [['A', 'pool', '13.12 11:20'], ['C', 'view', '13.12 09:05'], ['E', 'room', '13.12 08:40']].map(([id, t, tm]) => {
          const x = V[id];
          return `<div class="hcard">${A.photo(t, 'today', { time: tm })}<div class="in"><b>${x.name}</b><small>${x.place}</small>${scoreChip(x)}</div></div>`;
        }).join('') + `</div>`;
    } else {
      h += `<div class="sec-h"><span>3 ta mos maskan</span><small>va’da balli bo’yicha</small></div><div class="res">` +
        ['A', 'E', 'B'].map((id, i) => rcard(V[id], i === 0, id !== 'E')).join('') +
        `</div><p class="drop">${I.x} Chimyon Bog’i: hovuz yo’q · Xo’jakent Soyasi: hali 3 ta tashrif</p>`;
    }
    h += `</div>`;
    if (b === 3) h += `<div class="dock"><div class="cmpbar" style="flex:1"><span>2 ta tanlandi</span><button class="btn ink" data-hot>Solishtirish ${I.arrow}</button></div></div>`;
    return h;
  };
  function rcard(v, top, checked) {
    const ph = v.id === 'B' ? A.photo('room', 'ad', { ad: true, adLabel: 'REKLAMA' }) : A.photo(v.id === 'E' ? 'room' : 'pool', 'today', { stamp: false });
    const price = v.priceAd ? `${so(v.priceAd)} <small style="font-weight:500;color:var(--mut)">e’londa</small>` : so(v.price);
    return `<div class="rcard ${top ? 'top' : ''}">${top ? '<span class="tag-top">Tavsiya</span>' : ''}${ph}<div><h4>${v.name}</h4><p class="pl">${v.place}</p>${scoreChip(v)}<div class="meta"><span>${price}</span></div><div style="margin-top:4px">${fresh('bugungi surat: ' + v.fresh, v.id === 'B')}</div></div><span class="ck ${checked ? 'on' : ''}">${checked ? I.check : ''}</span></div>`;
  }

  R.compare = (b) => {
    const a = D.venues.A, bb = D.venues.B;
    const col = (v, type, todayVar, p, win, rows, hot) => `<div class="cc ${win ? 'win' : ''}" data-v="${v.id}">
      <div class="slider" style="--p:${p}%" data-slider ${hotIf(hot)} role="slider" aria-label="Reklama va bugungi surat" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" tabindex="0">
        ${A.photo(type, 'ad', { stamp: false })}${A.photo(type, todayVar, { cls: 'today', stamp: false })}
        <span class="lbl l">REKLAMA</span><span class="lbl r">BUGUN</span><i class="hd"></i></div>
      <div class="in"><h4>${v.name}</h4><div class="big-score"><b class="${win ? 'good-t' : 'low-t'}">${v.score}%</b><span>va’da<br>bajarilgan</span></div>
      <span class="gap ${win ? 'good' : 'low'}">Reality gap ${v.gap}%</span>
      ${rows.map((r) => `<div class="crow"><small>${r[0]}</small><p class="${r[2] || ''}">${r[1]}</p></div>`).join('')}</div></div>`;
    const ra = [['Hovuz', '✓ 42/47 tasdiq', 'good-t'], ['Xona', '✓ 45/47 rasmdagidek', 'good-t'], ['Narx', '1 500 000 ✓', 'good-t'], ['Surat pasporti', '✓ imzo to’g’ri', 'good-t'], ['Oxirgi tasdiq', '3 soat oldin']];
    const rb = [['Hovuz', '✗ 9/21 tasdiq', 'low-t'], ['Xona', '✗ 14/38 mos', 'low-t'], ['Narx', '<s>1 300 000</s> → 1 650 000', 'mid-t'], ['Reklama surati', '✗ AI bilan tahrirlangan', 'low-t'], ['Oxirgi tasdiq', '2 kun oldin', 'mid-t']];
    return `<div class="body"><p class="k">Solishtirish</p><h2 class="h2">Reklama ↔ bugun</h2><p class="muted" style="font-size:13px;margin-top:4px">Tutqichni suring: chapda reklama, o’ngda mehmon surati.</p>
      <div class="cmp">${col(a, 'pool', 'today', 50, true, ra, false)}${col(bb, 'room', 'bad', b === 4 ? 86 : 14, false, rb, b === 4)}</div>
      <div class="ai-note">${I.spark}<p><b>AI xulosa:</b> Ko’rfaz Oromgohi va’dalarini bajaradi. Moviy To’lqinda xona va narx bo’yicha shikoyat ko’p.</p></div></div>
      <div class="dock"><button class="btn primary" ${hotIf(b === 5)}>Ko’rfaz Oromgohini ochish ${I.arrow}</button></div>`;
  };

  R.venue = (b) => {
    const v = D.venues.A;
    const tiles = `
      <div class="tile"><span class="k">Gavjumlik</span><svg class="gauge" viewBox="0 0 100 56" aria-hidden="true"><path d="M8 50A42 42 0 0 1 92 50" fill="none" stroke="var(--paper-2)" stroke-width="9" stroke-linecap="round"/><path class="gv" d="M8 50A42 42 0 0 1 92 50" pathLength="1" fill="none" stroke="var(--amber)" stroke-width="9" stroke-linecap="round" stroke-dasharray="0.58 1"/></svg><small><b style="font-size:15px;color:var(--fg)">O’rtacha · 58%</b><br>shanba kunlari ko’proq</small></div>
      <div class="tile"><span class="k">Ob-havo</span><b>−2°C</b><small>Ochiq · shamol 3 m/s</small></div>
      <div class="tile"><span class="k">Yo’l</span><b>Ochiq</b><small>Chorvoq yo’li · zanjir shart emas</small></div>
      <div class="tile"><span class="k">Real narx</span><b>1,5 mln</b><small>6 mehmon tasdiqladi · yashirin to’lov yo’q</small></div>`;
    let h = `<div class="body venue-body">
      <div class="hero">${A.photo('pool', 'today', { time: '13.12.2026 11:20' })}
        <div class="vnotch tr"><span class="livechip"><i class="livedot"></i>BUGUN · 14:20</span></div>
        <div class="vnotch bl"><div class="vstats"><div><b class="tnum" data-n="94">94%</b><small>va’da</small></div><div><b class="tnum" data-n="47">47</b><small>tashrif</small></div><div><b>3 soat</b><small>oldin</small></div></div></div>
      </div>
      <div class="pad">
        <h1 class="h1 vh">${v.name}</h1><p class="muted" style="font-size:13.5px">${v.place} · ${so(v.price)} / kecha</p>
        <div class="ai-sum"><span class="k">${I.spark} AI · so’nggi 7 kun</span>9 tashrif. Xona va nonushta maqtalgan; hovuz bir marta kech ochilgan.</div>
        <div class="sec-h" id="vPromises" ${hotIf(b === 6)}><span>Va’da kartasi</span><small>30 kun · 47 tashrif</small></div>
        <ul class="prms">${D.promises.map((p) => prmRow(p)).join('')}</ul>
        <div class="sec-h"><span>Bugungi holat</span><small>14:20 holatiga</small></div>
        <div class="grid2">${tiles}</div>
      </div></div>
      <div class="dock"><button class="btn ghost" ${hotIf(b === 7 && !PITCH)}>${I.chat} Hozir so’ra</button><button class="btn primary sweep" ${hotIf(b === 7 && PITCH)}>Kafolat bilan band qilish</button></div>`;
    const beat = D.beats[b - 1];
    if (beat.sheet === 'ask') h += sheetAsk();
    if (beat.sheet === 'book') h += sheetBook(false);
    if (beat.sheet === 'paid') h += sheetPaid();
    return h;
  };
  const sheetAsk = () => `<div class="scrim"></div><div class="sheet" role="dialog" aria-label="Hozir so'ra"><div class="grab"></div><h3>Hozir so’ra</h3><p class="sub">Savol hozir maskanda turgan tasdiqlangan mehmonlarga boradi.</p>
    <div class="chat"><div class="bub me">Hovuz hozir ochiqmi? Suv iliqmi?</div><div class="sys"><i class="livedot"></i> Yuborildi · maskanda 3 tasdiqlangan mehmon</div>
    <div class="bub them">${A.photo('pool', 'today', { time: '13.12.2026 14:24' })}<p>Ha, ochiq, suv iliq. Hozirgina tushdik.</p><small>✓ Tasdiqlangan mehmon · 4 daqiqada javob</small></div></div>
    <button class="btn primary" data-hot>Band qilishga o’tish ${I.arrow}</button></div>`;
  const sheetBook = (loading) => `<div class="scrim"></div><div class="sheet" role="dialog" aria-label="Kafolat bilan band qilish"><div class="grab"></div><h3>Kafolat bilan band qilish</h3><p class="sub">Ko’rfaz Oromgohi · Chorvoq</p>
    <div class="kvs"><div class="kv"><span>Sana</span><b>Shanba, 19-dekabr · 1 kecha</b></div><div class="kv"><span>Mehmonlar</span><span class="stepper"><i aria-hidden="true">−</i><b>2 katta · 2 bola</b><i aria-hidden="true">+</i></span></div><div class="kv"><span>Narx</span><b>1 500 000 so’m</b></div></div>
    <div class="guar"><div class="gh">${I.shield}Va’da buzilsa, pul avtomatik qaytadi</div><ul><li><span>Hovuz yopiq</span><b>20%</b></li><li><span>Xona rasmdagidek emas</span><b>30%</b></li><li><span>Issiq suv yo’q</span><b>10%</b></li><li><span>Yashirin to’lov</span><b>farqi 100%</b></li></ul></div>
    <button class="btn primary pay ${loading ? 'loading' : ''}" data-hot>${loading ? '<i class="spin"></i>To’lanmoqda…' : '1 500 000 so’m to’lash'}</button><p class="tiny">Sinov rejimi · haqiqiy pul yechilmaydi</p></div>`;
  const sheetPaid = () => `<div class="scrim"></div><div class="sheet center" role="dialog" aria-label="To'landi"><div class="grab"></div><div class="okc">${CHECK_DRAW}</div><h3 style="margin-top:10px">To’landi</h3><p class="sub">Bron raqami ${D.booking.id}</p>
    <div class="ticket">${qr()}<div><span class="mono">QR chipta</span><b>Ko’rfaz Oromgohi</b><small>Shanba, 19-dekabr · 1 kecha<br>2 katta, 2 bola · 1 500 000 so’m</small></div></div>
    <p class="held">${I.shield} Pul kafolat hisobida ushlab turilibdi</p>
    <button class="btn primary" data-hot>Shanba: joyga yetib keldim ${I.arrow}</button></div>`;

  R.arrive = () => `<div class="body arrive-body"><p class="k">Shanba · 10:40 · Chorvoq</p><h2 class="h2">Xush kelibsiz,<br>Ko’rfaz Oromgohi</h2><p class="muted" style="font-size:13.5px;margin-top:8px">Qabulxonadagi QR kodni skaner qiling</p>
    <div class="scanner">${brackets()}${qr(1907)}<i class="scanline"></i></div>
    <div class="okchip">${I.check} Tashrif tasdiqlandi · QR + GPS mos</div></div>
    <div class="dock"><button class="btn primary" data-hot>Va’dalarni tekshirish ${I.arrow}</button></div>`;

  const VORDER = ['room', 'water', 'price', 'play', 'food', 'pool'];
  R.verify = () => `<div class="body"><p class="k">Joyida tekshiruv · 30 soniya</p><h2 class="h2">Va’dalar bajarildimi?</h2><p class="muted" style="font-size:13.5px;margin-top:6px">Har birini belgilang. Buzilgan va’da uchun surat kerak.</p>
    <ul class="vlist">${VORDER.map((id) => {
      const p = D.promises.find((x) => x.id === id), bad = id === 'pool';
      return `<li class="vrow ${bad ? 'bad' : ''}" data-id="${id}"><span>${p.text}</span><div class="yn"><button class="y ${bad ? '' : 'on'}" aria-label="Ha" aria-pressed="${!bad}">${I.check}</button><button class="n ${bad ? 'on' : ''}" aria-label="Yo'q" aria-pressed="${bad}">${I.x}</button></div>${bad ? `<p class="vnote">${I.camera} Isbot uchun surat kerak</p>` : ''}</li>`;
    }).join('')}</ul></div>
    <div class="dock"><button class="btn primary" data-hot>${I.camera} Hovuzni suratga olish</button></div>`;

  R.camera = () => `<div class="body cam-body"><div class="vf">${A.photo('pool', 'bad', { time: '19.12.2026 10:42' })}
    <div class="frame" aria-hidden="true"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i></div>
    <span class="rec"><i class="livedot" style="background:var(--coral);box-shadow:none"></i>ILOVA KAMERASI</span><i class="scanline"></i><i class="flash"></i></div>
    <div class="airesult"><span class="ic">${I.check}</span><div><b>Tasdiqlandi: hovuzda suv yo’q</b><small>AI ishonchi 97% · surat ilova kamerasida olingan</small></div></div>
    <div class="passport"><div class="pp-h"><span>SURAT PASPORTI · C2PA</span><b>${I.check} imzo to’g’ri</b></div>
      <div class="pp-g"><div><small>Vaqt</small><p>19.12.2026 · 10:42:07</p></div><div><small>Joy</small><p>Maskandan 40 m</p></div>
      <div><small>Qurilma</small><p>Galaxy A55 · ilova kamerasi</p></div><div><small>Tahrir</small><p>Yo’q · AI yaratmagan</p></div></div></div></div>
    <div class="dock"><button class="btn primary" data-hot>Isbotni yuborish ${I.arrow}</button></div>`;

  R.refund = () => `<div class="body refund-body"><div class="okc big">${CHECK_DRAW}</div><p class="k" style="margin-top:16px">Kafolat ishladi</p>
    <div class="amount">+<span class="num tnum">300 000</span> <small>so’m</small></div><p class="why">20% · 8 soniyada qaytarildi · maskan hisobidan</p>
    <div class="rtable kvs"><div class="kv"><span>Bron</span><b>1 500 000 so’m</b></div><div class="kv"><span>Buzilgan va’da</span><b>Hovuz yopiq → 20%</b></div><div class="kv"><span>Kim to’laydi</span><b>Maskan to’lovidan</b></div></div>
    <div class="wallet"><span class="wic">${I.wallet}</span><span>Kartangizga qaytdi</span><b>+300 000</b></div></div>
    <div class="dock"><button class="btn primary" data-hot>Sharh qoldirish ${I.arrow}</button></div>`;

  R.review = () => `<div class="body"><p class="k">Sharh · tasdiqlangan tashrif</p><h2 class="h2">Tashrifingiz qanday o’tdi?</h2>
    <article class="rv"><header><span class="av">N</span><div><b>Nodira</b><span class="badge">${I.check} Tasdiqlangan tashrif · 19.12.2026</span></div></header>
    <p class="ai-draft"><span class="ai-tag">${I.spark} AI qoralamasi</span><br>5 ta va’da bajarildi, 1 tasi buzildi (hovuz). Xona rasmdagidek, nonushta yaxshi.</p>
    <p class="me">Bolalar maydonchasi zo’r ekan, bolalar xursand bo’ldi.</p>
    <div class="thumbs">${A.photo('pool', 'bad', { stamp: false })}${A.photo('room', 'today', { stamp: false })}</div>
    <div class="tally"><span class="score good"><b>5</b> ✓ bajarildi</span><span class="score low"><b>1</b> ✗ buzildi</span></div></article></div>
    <div class="dock"><button class="btn primary" data-hot>Keyingi oila nimani ko’radi ${I.arrow}</button></div>`;

  R.after = () => {
    const pool = D.promises[0];
    return `<div class="body venue-body"><div class="hero sm">${A.photo('pool', 'bad', { time: '19.12.2026 10:42' })}<div class="vnotch tr"><span class="livechip bad"><i class="livedot"></i>BUGUN · 10:42</span></div></div>
    <div class="pad"><div class="row-b"><div><p class="k">Keyingi oila ko’radi · 10:51</p><h2 class="h2">Ko’rfaz Oromgohi</h2><p class="muted" style="font-size:13px">93% va’da · 48 tashrif · 1 daqiqa oldin</p></div>
      <div class="ring-mini"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="none" stroke="var(--paper-2)" stroke-width="6"/><circle class="rm" cx="32" cy="32" r="27" fill="none" stroke="var(--brand)" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="0.93 1" transform="rotate(-90 32 32)"/></svg><b class="tnum">93%</b></div></div>
      <ul class="prms" style="margin-top:12px">${prmRow(pool, { bad: true, n: 48, small: 'BUGUN YOPIQ · 1 daqiqa oldin tasdiqlandi · 42/48' })}</ul>
      <div class="sec-h"><span>Bugun</span><small>tasdiqlangan suratlar</small></div>
      <div class="feed">${A.photo('pool', 'bad', { stamp: false })}<div><small>✓ Nodira · tasdiqlangan tashrif</small><p>5 ta va’da bajarildi, hovuz yopiq. Bolalar maydonchasi zo’r ekan.</p></div></div>
      <div class="notice">${I.alert}<span>Maskanga xabar yuborildi: hovuzni tuzating, ball tiklanadi.</span></div></div></div>
    <div class="dock"><button class="btn ghost" style="flex:1" data-hot data-act="restart">${I.restart} Boshidan ko’rish</button></div>`;
  };

  /* ---------- Kirish animatsiyalari (faqat oldinga, ketma-ket) ---------- */
  const up = (s, els, o) => A.fadeUp(s, els, o);
  const ENTER = {};
  ENTER[1] = (s, el) => up(s, $$('.body > *', el), { stagger: 50, y: 14 });
  ENTER[2] = (s, el) => {
    const q = $('.q', el), speed = 34, dur = QUERY.length * speed;
    s.type(q, QUERY, { speed, jitter: 0 });
    A.fadeUp(s, [$('.ai-lbl', el)], { delay: dur + 150, y: 6 });
    A.popIn(s, $$('.aichips .chip', el), { delay: dur + 250, stagger: 60, from: 0.7 });
  };
  ENTER[3] = (s, el) => {
    up(s, [$('.sec-h', el)], { y: 8 });
    up(s, $$('.rcard', el), { delay: 80, stagger: 70, y: 18 });
    up(s, [$('.drop', el)], { delay: 330 });
    s.anim($('.dock', el), [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 280, delay: 200 });
  };
  ENTER[4] = (s, el) => { up(s, $$('.cc', el), { delay: 120, stagger: 90, y: 20 }); up(s, [$('.ai-note', el)], { delay: 360 }); };
  ENTER[5] = (s, el) => {
    const sl = $('.cc[data-v="B"] .slider', el);
    s.tween(1400, (t) => { const p = 86 + (14 - 86) * t; sl.style.setProperty('--p', p.toFixed(1) + '%'); }, { delay: 150, ease: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    A.popIn(s, [$('.cc[data-v="B"] .gap', el)], { delay: 1500, from: 0.7 });
    s.anim($('.ai-note', el), [{ boxShadow: '0 0 0 4px rgb(33 199 122 / .35)' }, { boxShadow: '0 0 0 0 rgb(33 199 122 / 0)' }], { delay: 1600, duration: 900 });
  };
  ENTER[6] = (s, el) => {
    s.anim($('.hero .photo', el), [{ transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 900 });
    A.popIn(s, [$('.vnotch.tr .livechip', el)], { delay: 250, from: 0.7 });
    $$('.vstats b[data-n]', el).forEach((b, i) => s.count(b, +b.dataset.n, { duration: 1100, delay: 300 + i * 80, format: (v) => Math.round(v) + (i === 0 ? '%' : '') }));
    up(s, $$('.pad > *', el).slice(0, 3), { delay: 200, stagger: 60 });
  };
  ENTER[7] = (s, el) => {
    const body = $('.body', el), target = body.scrollTop;
    body.scrollTop = 0;
    s.tween(700, (t) => { body.scrollTop = target * t; }, { ease: (t) => 1 - Math.pow(1 - t, 3) });
    s.stagger($$('.prm .bar i', el), [{ transform: 'scaleX(0)' }, {}], { delay: 450, stagger: 60, duration: 600 });
    s.anim($('.gv', el), [{ strokeDashoffset: 0.58 }, { strokeDashoffset: 0 }], { delay: 900, duration: 700, easing: E.out });
    s.later(1300, () => { const b = $('.sweep', el); b && b.classList.add('sweeping'); });
  };
  const sheetIn = (s, el, withScrim = true) => {
    if (withScrim) s.anim($('.scrim', el), [{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
    s.anim($('.sheet', el), [{ transform: 'translateY(100%)' }, { transform: 'translateY(-4px)', offset: 0.78 }, { transform: 'none' }], { duration: 340, easing: E.out });
  };
  ENTER[8] = (s, el) => {
    sheetIn(s, el);
    A.popIn(s, [$('.bub.me', el)], { delay: 300, from: 0.8 });
    up(s, [$('.sys', el)], { delay: 700, y: 6 });
    A.popIn(s, [$('.bub.them', el)], { delay: 2000, from: 0.85 });
    up(s, [$('.sheet > .btn', el)], { delay: 2300, y: 8 });
  };
  ENTER[9] = (s, el, o) => {
    if (o.from === 8) s.anim($('.sheet', el), [{ transform: 'translateY(24px)', opacity: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 280 });
    else sheetIn(s, el);
    up(s, $$('.guar li', el), { delay: 300, stagger: 60, y: 8 });
  };
  ENTER[10] = (s, el) => {
    const sh = $('.sheet', el), scrim = $('.scrim', el);
    const keep = sh.outerHTML;
    sh.outerHTML = sheetBook(true).replace('<div class="scrim"></div>', '');
    s.later(850, () => {
      const cur = $('.sheet', el); if (cur) cur.outerHTML = keep;
      const okc = $('.sheet .okc', el);
      A.popIn(s, [okc], { from: 0.4, duration: 420 });
      A.drawLine(s, [$('.ckp', okc)], { delay: 180, duration: 420 });
      s.later(200, () => A.burst(s, okc, { n: 8, r0: 38, r1: 58, width: 4 }));
      up(s, $$('.sheet h3, .sheet .sub, .ticket, .held, .sheet > .btn', el), { delay: 260, stagger: 80, y: 12 });
    });
    void scrim;
  };
  ENTER[11] = (s, el) => {
    const j = document.createElement('div');
    j.className = 'jump'; j.innerHTML = `<div><p>6 kundan keyin</p><b>Shanba<br>10:40</b><p>Chorvoq</p></div>`;
    el.appendChild(s.temp(j));
    s.anim(j, [{ clipPath: 'circle(0% at 50% 55%)' }, { clipPath: 'circle(75% at 50% 55%)' }], { duration: 520, easing: E.inOut });
    s.anim(j, [{ opacity: 1 }, { opacity: 0 }], { delay: 1350, duration: 260, easing: E.in, fill: 'forwards' });
    s.later(1620, () => j.remove());
    up(s, $$('.arrive-body > p, .arrive-body > h2', el), { delay: 1450, stagger: 60 });
    s.anim($('.scanner', el), [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 1500, duration: 380, easing: E.over });
    s.anim($('.scanline', el), [{ opacity: 1, transform: 'translateY(-90px)' }, { opacity: 1, transform: 'translateY(90px)' }], { delay: 1800, duration: 450, iterations: 2, easing: E.inOut, fill: 'none' });
    A.popIn(s, [$('.okchip', el)], { delay: 2750, from: 0.7 });
  };
  ENTER[12] = (s, el) => {
    up(s, $$('.vrow', el), { stagger: 40, y: 10 });
    const ys = $$('.vrow:not(.bad) .y', el);
    A.popIn(s, ys, { delay: 450, stagger: 90, from: 0.5, duration: 300 });
    const bad = $('.vrow.bad', el), base = 450 + ys.length * 90 + 250;
    A.popIn(s, [$('.n', bad)], { delay: base, from: 0.5, duration: 300 });
    s.anim(bad, [{ transform: 'translateX(0)', borderColor: 'var(--ln)', background: 'var(--cd)' }, { transform: 'translateX(-8px)', offset: 0.2 }, { transform: 'translateX(7px)', offset: 0.4 }, { transform: 'translateX(-5px)', offset: 0.6 }, { transform: 'translateX(3px)', offset: 0.8 }, { transform: 'none' }], { delay: base + 120, duration: 360, easing: E.out });
    up(s, [$('.vnote', bad)], { delay: base + 300, y: 6 });
  };
  ENTER[13] = (s, el) => {
    const stamp = $('.vf .stamp', el);
    s.anim($('.vf .flash', el), [{ opacity: 0 }, { opacity: 0.9 }, { opacity: 0 }], { delay: 500, duration: 240, fill: 'none' });
    s.anim($('.vf .photo', el), [{ transform: 'scale(1.03)' }, { transform: 'none' }], { delay: 500, duration: 400 });
    s.anim(stamp, [{ opacity: 0 }, { opacity: 1 }], { delay: 700, duration: 300 });
    s.anim($('.vf .scanline', el), [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 1, transform: 'translateY(298px)' }], { delay: 900, duration: 1200, easing: E.inOut, fill: 'none' });
    A.popIn(s, [$('.airesult', el)], { delay: 2150, from: 0.85 });
    up(s, [$('.passport', el)], { delay: 2450, y: 10 });
    up(s, $$('.passport .pp-g > div', el), { delay: 2650, stagger: 90, y: 6 });
  };
  ENTER[14] = (s, el) => {
    const okc = $('.okc', el);
    A.popIn(s, [okc], { from: 0.4, duration: 460 });
    A.drawLine(s, [$('.ckp', okc)], { delay: 200, duration: 450 });
    s.later(250, () => A.burst(s, okc, { n: 12, r0: 56, r1: 104, width: 5, color: 'var(--brand)', color2: 'var(--amber)', duration: 650 }));
    s.count($('.amount .num', el), 300000, { delay: 300, duration: 1400 });
    up(s, [$('.amount', el).previousElementSibling], { delay: 150 });
    up(s, [$('.why', el), $('.rtable', el), $('.wallet', el)], { delay: 1300, stagger: 120 });
    // Tanga yoy bo'ylab hamyonga uchadi (x: ease-out, y: ease-in)
    s.later(1900, () => {
      const scr = el, amt = $('.amount', el), w = $('.wallet .wic', el);
      if (!amt || !w || s.fast) return;
      const sr = scr.getBoundingClientRect(), k = sr.width / scr.offsetWidth || 1;
      const a = amt.getBoundingClientRect(), b = w.getBoundingClientRect();
      const x0 = (a.left + a.width / 2 - sr.left) / k - 15, y0 = (a.top + a.height / 2 - sr.top) / k - 15;
      const dx = (b.left + b.width / 2 - a.left - a.width / 2) / k, dy = (b.top + b.height / 2 - a.top - a.height / 2) / k;
      const cx = document.createElement('div'); cx.className = 'coin-x'; cx.style.left = x0 + 'px'; cx.style.top = y0 + 'px';
      cx.innerHTML = '<div class="coin-y">so’m</div>'; scr.appendChild(s.temp(cx));
      s.anim(cx, [{ transform: 'translateX(0)' }, { transform: `translateX(${dx}px)` }], { duration: 700, easing: E.out, fill: 'forwards' });
      s.anim(cx.firstChild, [{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${dy}px) scale(.6)` }], { duration: 700, easing: E.in, fill: 'forwards' });
      s.later(720, () => { cx.remove(); A.popIn(s, [w], { from: 0.8, duration: 300 }); });
    });
  };
  ENTER[15] = (s, el) => {
    up(s, [$('.rv', el)], { y: 14 });
    const me = $('.rv .me', el), text = me.textContent, speed = 32, t = 400 + text.length * speed + 350;
    s.type(me, text, { delay: 400, speed, jitter: 0 });
    const btn = $('.dock .btn', el), final = btn.innerHTML;
    btn.innerHTML = 'E’lon qilish';
    const badge = $('.badge', el);
    s.anim(badge, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { delay: t + 150, duration: 340, easing: E.over });
    s.later(t, () => {
      s.anim(btn, [{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 180 });
      btn.innerHTML = final;
      if (s.fast) return;
      const toast = document.createElement('div'); toast.className = 'toast'; toast.innerHTML = `${I.check}Sharh e’lon qilindi · tasdiqlangan`;
      el.appendChild(s.temp(toast));
      s.anim(toast, [{ transform: 'translateY(-120%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240 });
      s.anim(toast, [{ opacity: 1 }, { opacity: 0 }], { delay: 1900, duration: 200, easing: E.in, fill: 'forwards' });
      s.later(2120, () => toast.remove());
    });
  };
  ENTER[16] = (s, el) => {
    up(s, $$('.pad > *', el), { stagger: 70, y: 12 });
    s.count($('.ring-mini b', el), 93, { from: 94, delay: 500, duration: 900, format: (v) => Math.round(v) + '%' });
    s.anim($('.prm.bad', el), [{ boxShadow: '0 0 0 6px rgb(255 93 79 / .35)' }, { boxShadow: '0 0 0 0 rgb(255 93 79 / 0)' }], { delay: 600, duration: 1100 });
  };

  /* ---------- Holat va navigatsiya ---------- */
  let cur = 0, scope = new A.Scope();
  const screenEl = $('#screen'), scrs = $('#scrs');
  const nextIdx = (i) => { let j = i + 1; while (j <= T && PITCH && D.beats[j - 1].skipInPitch) j++; return j <= T ? j : null; };
  const prevIdx = (i) => { let j = i - 1; while (j >= 1 && PITCH && D.beats[j - 1].skipInPitch) j--; return j >= 1 ? j : null; };

  function paint(i, mode) {
    const b = D.beats[i - 1], key = b.screen;
    screenEl.classList.toggle('dark', key === 'arrive' || key === 'camera');
    const old = $('.scr.cur', scrs);
    let el;
    if (old && old.dataset.key === key) { el = old; el.innerHTML = R[key](i); }
    else {
      el = document.createElement('div');
      el.className = 'scr cur'; el.dataset.key = key; el.innerHTML = R[key](i);
      scrs.appendChild(el);
      if (old) {
        old.classList.remove('cur'); old.style.zIndex = 0; el.style.zIndex = 1;
        if (mode === 'jump') { old.remove(); scope.anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); }
        else {
          const d = mode === 'back' ? -1 : 1;
          scope.anim(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-16 * d}px)` }], { duration: 180, easing: E.in, fill: 'forwards' });
          scope.later(185, () => old.remove());
          scope.anim(el, [{ opacity: 0, transform: `translateX(${16 * d}px)` }, { opacity: 1, transform: 'none' }], { duration: 260, easing: E.out });
        }
      }
    }
    if (key === 'venue' && i >= 7) {
      const body = $('.body', el), h = $('#vPromises', el);
      body.scrollTop = Math.max(0, h.offsetTop - 10);
    }
    $$('[data-hot]', el).forEach((h) => { const d = document.createElement('i'); d.className = 'hot-dot'; d.setAttribute('aria-hidden', 'true'); h.appendChild(d); });
    $$('[data-slider]', el).forEach(initSlider);
    return el;
  }

  function go(i, mode = 'jump') {
    if (i < 1 || i > T) return;
    scope.kill();
    scope = new A.Scope();
    const prev = cur;
    cur = i;
    const animate = mode === 'fwd' && i === nextIdx(prev) && prev > 0;
    const el = paint(i, mode);
    if (animate && ENTER[i]) ENTER[i](scope, el, { from: prev });
    chrome(i, prev, animate);
    postBeat();
  }
  function next(fromKey) { const j = nextIdx(cur); if (j) go(j, 'fwd'); else if (fromKey) post({ type: 'aslida:exit', dir: 'next' }); }
  function prev(fromKey) { const j = prevIdx(cur); if (j) go(j, 'back'); else if (fromKey) post({ type: 'aslida:exit', dir: 'prev' }); }
  function goStep(n) { const i = D.beats.findIndex((b) => b.step === n) + 1; if (i > 0) go(i, 'jump'); }
  function restart() { stopAuto(); go(1, 'jump'); ENTER[1](scope, $('.scr.cur', scrs)); }

  /* Slayder: sudrash va klaviatura */
  function initSlider(sl) {
    const set = (p) => { p = Math.max(0, Math.min(100, p)); sl.style.setProperty('--p', p + '%'); sl.setAttribute('aria-valuenow', Math.round(p)); };
    sl.addEventListener('pointerdown', (e) => {
      if (sl.hasAttribute('data-hot')) return; // hotspot bosilganda keyingi beat
      sl.setPointerCapture(e.pointerId);
      const move = (ev) => { const r = sl.getBoundingClientRect(); set(((ev.clientX - r.left) / r.width) * 100); };
      move(e);
      sl.onpointermove = move;
      sl.onpointerup = sl.onpointercancel = () => { sl.onpointermove = null; };
    });
    sl.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.stopPropagation(); e.preventDefault();
      const p = parseFloat(getComputedStyle(sl).getPropertyValue('--p')) || 50;
      set(p + (e.key === 'ArrowRight' ? 8 : -8));
    });
  }

  /* ---------- Sahna paneli (P1–P4) va kapsula ---------- */
  const capsule = $('#capsule'), track = $('#track');
  capsule.innerHTML = D.steps.map((s, k) => `<button class="cap" data-step="${k + 1}"><b>${k + 1}</b><span>${s.uz}</span></button>`).join('') + '<i class="cap-ind" aria-hidden="true"></i>';
  track.innerHTML = `<svg class="track-line" viewBox="0 0 100 2" preserveAspectRatio="none" aria-hidden="true"><path d="M0 1H100" stroke="rgb(11 26 21 / .14)" stroke-width="2" vector-effect="non-scaling-stroke"/><path class="tl-p" d="M0 1H100" stroke="var(--brand)" stroke-width="2" vector-effect="non-scaling-stroke" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="transition:stroke-dashoffset 600ms var(--ease-in-out)"/></svg>` +
    D.steps.map((s, k) => `<div class="tk" style="z-index:1"><i>${k + 1}</i><span>${s.uz}</span></div>`).join('');
  capsule.addEventListener('click', (e) => { const c = e.target.closest('.cap'); if (c) { stopAuto(); goStep(+c.dataset.step); } });

  let shownScore = 94, logScope = null;
  function chrome(i, prevI, animate) {
    const b = D.beats[i - 1], pb = D.beats[prevI - 1];
    // kapsula
    const caps = $$('.cap', capsule);
    caps.forEach((c, k) => c.classList.toggle('on', k + 1 === b.step));
    const on = caps[b.step - 1], ind = $('.cap-ind', capsule);
    if (on) { ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`; }
    // P1
    $('#p1k').textContent = `Qadam ${b.step} / 6 · ${i}/${T}`;
    const h = $('#p1h'), c = $('#p1c');
    A.unsplit(h);
    h.textContent = D.steps[b.step - 1].uz;
    c.textContent = b.uz;
    if (animate) {
      if (!pb || pb.step !== b.step) A.riseWords(scope, h, { stagger: 60 });
      scope.anim(c, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    }
    $$('.tk', track).forEach((t, k) => { t.classList.toggle('done', k + 1 < b.step); t.classList.toggle('cur', k + 1 === b.step); });
    $('.tl-p', track).style.strokeDashoffset = String(1 - (b.step - 1) / 5);
    // P2 jurnal
    const lines = [];
    D.beats.slice(0, i).forEach((bb, k) => bb.log.forEach((l) => lines.push({ l, now: k === i - 1 })));
    const log = $('#log');
    log.innerHTML = lines.slice(-8).map((x) => `<li class="${x.now ? 'now' : 'old'}">${x.l}</li>`).join('');
    if (animate) A.fadeUp(scope, $$('li.now', log), { stagger: 140, y: 8, duration: 320 });
    // P3 ball
    const sc = D.scoreAt(i), n = D.nAt(i);
    $('#ringArc').style.strokeDasharray = `${sc / 100} 1`;
    $('#ringN').textContent = n;
    const num = $('#ringNum');
    if (animate && sc !== shownScore) {
      scope.count(num, sc, { from: shownScore, duration: 900, delay: 300 });
      const p3 = $('.p3'); p3.classList.add('hit'); scope.later(1500, () => p3.classList.remove('hit'));
    } else num.textContent = sc;
    shownScore = sc;
    // P4 maskan
    const ow = D.owner(i), list = $('#owner');
    const before = list.children.length;
    list.innerHTML = ow.map((o) => `<li class="${o.k || ''}"><b>${o.t}</b><span>${o.m}</span></li>`).join('');
    if (animate && ow.length > before) A.popIn(scope, [list.lastElementChild], { from: 0.9, delay: 400 });
    // orqaga tugmasi
    $('#tbBack').style.visibility = i === 1 ? 'hidden' : 'visible';
    void logScope;
  }

  /* ---------- Avto-ijro ---------- */
  let auto = false, autoT = 0;
  function toggleAuto(force) {
    const want = force === undefined ? !auto : !!force;
    clearTimeout(autoT);
    auto = false;
    if (want && nextIdx(cur) === null) { go(1, 'jump'); ENTER[1](scope, $('.scr.cur', scrs)); }
    auto = want;
    $('#btnAuto').classList.toggle('on', auto);
    if (auto) schedule();
    post({ type: 'aslida:auto', on: auto });
  }
  function schedule() {
    clearTimeout(autoT);
    if (!auto) return;
    autoT = setTimeout(() => {
      const j = nextIdx(cur);
      if (!j) { toggleAuto(false); return; }
      go(j, 'fwd'); schedule();
    }, D.beats[cur - 1].dur);
  }
  function stopAuto() { if (auto) toggleAuto(false); }

  /* ---------- Hodisalar ---------- */
  scrs.addEventListener('click', (e) => {
    const h = e.target.closest('[data-hot]');
    if (!h) return;
    stopAuto();
    if (h.dataset.act === 'restart') restart(); else next(false);
  });
  $('#tbBack').addEventListener('click', () => { stopAuto(); prev(false); });
  $('#btnRestart').addEventListener('click', restart);
  $('#btnAuto').addEventListener('click', () => toggleAuto());

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if ((k === ' ' || k === 'Enter') && e.target.closest && e.target.closest('button,[role=slider]')) return;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); stopAuto(); next(true); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); stopAuto(); prev(true); }
    else if (/^[1-6]$/.test(k)) { stopAuto(); goStep(+k); }
    else if (k === 'r' || k === 'R') restart();
    else if (k === 'a' || k === 'A') toggleAuto();
    else if (EMBED) post({ type: 'aslida:key', key: k });
  });

  function post(m) { if (EMBED && window.parent !== window) window.parent.postMessage(m, '*'); }
  function postBeat() {
    const b = D.beats[cur - 1];
    post({ type: 'aslida:beat', beat: cur, total: T, step: b.step, uz: b.uz, en: b.en, ru: b.ru, atEnd: nextIdx(cur) === null, atStart: prevIdx(cur) === null, score: D.scoreAt(cur), n: D.nAt(cur), auto });
  }
  addEventListener('message', (e) => {
    const m = e.data;
    if (!m || typeof m !== 'object') return;
    if (m.type === 'aslida:next') { stopAuto(); next(false); }
    else if (m.type === 'aslida:prev') { stopAuto(); prev(false); }
    else if (m.type === 'aslida:goto') { stopAuto(); go(m.beat || 1, 'jump'); }
    else if (m.type === 'aslida:restart') restart();
    else if (m.type === 'aslida:auto') toggleAuto(m.on);
    else if (m.type === 'aslida:hello') postBeat();
  });

  /* ---------- Rejim va o'lcham ---------- */
  function setMode() {
    if (EMBED) return;
    const w = innerWidth;
    html.classList.toggle('mode-phone', w < 768);
    html.classList.toggle('mode-stage', w >= 768);
    html.classList.toggle('narrow', w >= 768 && w < 1100);
    fitPhone();
  }
  function fitPhone() {
    const ph = $('#phone');
    if (!html.classList.contains('mode-stage')) { ph.style.transform = ''; return; }
    const r = $('#phoneCell').getBoundingClientRect();
    const s = Math.min(1.08, (r.height - 6) / 824, (r.width - 6) / 414);
    ph.style.transform = `scale(${s.toFixed(4)})`;
    const on = $('.cap.on', capsule), ind = $('.cap-ind', capsule);
    if (on) { ind.style.width = on.offsetWidth + 'px'; ind.style.transform = `translateX(${on.offsetLeft}px)`; }
  }
  addEventListener('resize', setMode);
  if ('ResizeObserver' in window) new ResizeObserver(fitPhone).observe($('#phoneCell'));

  /* ---------- Ishga tushirish ---------- */
  $('#backdrop').innerHTML = A.scene('view', 'today');
  A.logo.mount($('#pLogo'), { inline: true });
  $('#tbMark').innerHTML = A.logo.mark();
  // birinchi kadrlarda transition yo'q: kapsula va telefon joyiga "sirpanib" kelmasin
  html.classList.add('boot');
  const unboot = () => { fitPhone(); requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('boot'))); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(unboot);
  setMode();

  const qsBeat = parseInt(A.qs.get('beat'), 10), qsStep = parseInt(A.qs.get('step'), 10);
  let start = 1;
  if (qsBeat >= 1 && qsBeat <= T) start = qsBeat;
  else if (qsStep >= 1 && qsStep <= 6) start = D.beats.findIndex((b) => b.step === qsStep) + 1;

  const splash = $('#splash');
  if (EMBED || start !== 1 || A.qs.get('splash') === '0') {
    splash.hidden = true;
    go(start, 'jump');
  } else {
    go(1, 'jump');
    const sScope = new A.Scope();
    const root = A.logo.mount(splash, { tagline: 'Reklama emas. Haqiqat.' });
    A.logo.play(root, sScope, { short: true, delay: 150 });
    const close = (e) => {
      if (splash.hidden) return;
      if (e && e.type === 'keydown') e.stopPropagation();
      sScope.finish();
      splash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: A.reduce() ? 1 : 320, easing: E.in }).onfinish = () => { splash.hidden = true; };
      ENTER[1](scope, $('.scr.cur', scrs));
    };
    setTimeout(close, A.reduce() ? 300 : 2300);
    splash.addEventListener('click', close);
    addEventListener('keydown', close, { once: true, capture: true });
  }
  post({ type: 'aslida:ready' });
})();
