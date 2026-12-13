/* Aslida — pitch deck dvigateli (PLAN.md 9.2–9.4).
   Sahna 1920×1080 · "kadr" o'tishi · klavishlar · hash · HUD · taymer · umumiy ko'rinish · til (EN/UZ) · S4 iframe. */
(function () {
  const A = window.ASLIDA, E = A.ease, D = A.data;
  A.imgBase = 'assets/img/'; // ChatGPT'da yaratilgan suratlar; yo'q bo'lsa SVG chizma qoladi
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const html = document.documentElement;
  const stage = $('#stage'), viewport = $('#viewport');
  const slides = $$('.slide', stage);
  const MAIN = slides.filter((s) => !s.classList.contains('ap')).length;
  const idx = (id) => slides.findIndex((s) => s.dataset.id === id);
  let cur = -1, scope = null, trans = null, lang = 'en';

  /* ---------- sahna o'lchami ---------- */
  function fit() {
    const s = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${s})`;
    stage.style.transformOrigin = '50% 50%';
    if (html.classList.contains('ov')) layoutOverview();
  }
  addEventListener('resize', fit);

  /* ---------- statik to'ldirish ---------- */
  $$('.sh-logo').forEach((el) => A.logo.mount(el, { inline: true }));
  const s1Root = A.logo.mount($('#s1Logo'), { tagline: 'Not the ad. The reality.', taglineUz: 'Reklamada emas. Aslida qanday.', taglineRu: 'Не как в рекламе. Как на самом деле.' });
  const s10Root = A.logo.mount($('#s10Logo'), { inline: true });
  $('#pvToday').innerHTML = A.photo('pool', 'bad', { time: '13.12.2026 10:42', alt: 'Pool today: closed for repairs' });
  $('#pvAd').innerHTML = A.photo('pool', 'ad', { ad: true, alt: 'Pool in the advert' });
  $('#s5photo').innerHTML = A.photo('pool', 'today', { time: '13.12.2026 14:24', alt: 'Live photo of the pool' });
  $('.cht-h .tb-mk').innerHTML = A.logo.mark();

  // S8 diagramma
  const fin = [{ y: 'Y1', yu: '1-yil', yr: 'Год 1', r: 60, c: 90 }, { y: 'Y2', yu: '2-yil', yr: 'Год 2', r: 348, c: 330 }, { y: 'Y3', yu: '3-yil', yr: 'Год 3', r: 1320, c: 1050 }];
  const money = (k) => (k >= 1000 ? '$' + (k / 1000).toFixed(2).replace(/0$/, '') + 'M' : '$' + k + 'k');
  const moneyL = (k, mln) => (k >= 1000 ? '$' + (k / 1000).toFixed(2).replace(/0$/, '').replace('.', ',') + ' ' + mln : '$' + k + 'k');
  const mv = (k) => `data-uz="${moneyL(k, 'mln')}" data-ru="${moneyL(k, 'млн')}"`;
  $('#chart').innerHTML =
    `<div class="ch-legend"><span><i style="background:var(--brand)"></i><span data-uz="Daromad" data-ru="Выручка">Revenue</span></span><span><i style="background:rgb(11 26 21 / .16)"></i><span data-uz="Xarajat" data-ru="Расходы">Costs</span></span></div>
     <div class="ch-plot">${fin.map((f) => `<div class="ch-g"><div class="ch-b rev" style="height:${(f.r / 1320) * 86}%"><span ${mv(f.r)}>${money(f.r)}</span></div><div class="ch-b cost" style="height:${(f.c / 1320) * 86}%"><span ${mv(f.c)}>${money(f.c)}</span></div></div>`).join('')}</div>
     <div class="ch-x">${fin.map((f) => `<span data-uz="${f.yu}" data-ru="${f.yr}">${f.y}</span>`).join('')}</div>`;

  // S4 treker
  $('#journey').innerHTML = D.steps.map((s, k) => `<li data-step="${k + 1}"><i>${k + 1}</i><span data-uz="${s.uz}" data-ru="${s.ru}">${s.en}</span></li>`).join('');

  /* ---------- til ---------- */
  const LANGS = ['uz', 'en', 'ru'];
  const nextLang = () => LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length];
  function setLang(l) {
    if (scope) scope.finish();
    lang = l;
    html.lang = l;
    $$('[data-uz]').forEach((el) => {
      A.unsplit(el);
      if (el.__en === undefined) el.__en = el.innerHTML;
      el.innerHTML = l === 'en' ? el.__en : (el.dataset[l] ?? el.__en);
    });
    $$('.num').forEach((el) => { el.textContent = A.fmt(+el.dataset.count, { dec: +(el.dataset.dec || 0), lang: l }); });
    $('#bLang').textContent = l.toUpperCase();
    renderS4();
    try { localStorage.setItem('aslida-til', l); } catch (e) {}
    counter();
  }

  /* ---------- slayd kirish animatsiyalari (9.4) ---------- */
  const SIG = {
    s1(sc, s, d) {
      A.logo.play(s1Root, sc, { delay: d + 150, flash: $('.flash', s) });
      A.fadeUp(sc, $$('.s1-top span', s), { delay: d, y: 12, duration: 300 });
      A.fadeUp(sc, [$('.s1-team', s)], { delay: d + 2400 });
    },
    s2(sc, s, d) {
      const t = d + 900, w = 1400;
      sc.anim($('#pvAd'), [{ clipPath: 'inset(0 0 0 0%)' }, { clipPath: 'inset(0 0 0 100%)' }], { duration: w, delay: t, easing: E.inOut });
      sc.anim($('.pv-line', s), [{ left: '0%', opacity: 1 }, { left: '100%', opacity: 1, offset: .96 }, { left: '100%', opacity: 0 }], { duration: w, delay: t, easing: E.inOut });
      sc.anim($('.pchip.ad', s), [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: w, delay: t, easing: E.out });
      A.popIn(sc, [$('.pchip.today', s)], { delay: t + w - 100 });
      A.popIn(sc, [$('.closed', s)], { delay: t + w + 150, from: 1.6, duration: 380 });
    },
    s3(sc, s, d) {
      A.drawLine(sc, [$('.strike path', s)], { delay: d + 700, duration: 600 });
      sc.anim($('.sw-old', s), [{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: .5 }], { duration: 1300, delay: d });
      A.popIn(sc, [$('.sw-arrow', s)], { delay: d + 1000 });
      sc.anim($('.sw-new', s), [{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: d + 1050 });
    },
    s4(sc, s, d) {
      A.fadeUp(sc, $$('#journey li', s), { delay: d + 250, stagger: 60 });
    },
    s5(sc, s, d) {
      const q = $('#s5q', s), text = q.textContent;
      sc.type(q, text, { delay: d + 500, speed: 55 });
      const t = d + 500 + text.length * 55 + 300;
      A.fadeUp(sc, [$('.cs', s)], { delay: t });
      A.popIn(sc, [$('.cb.them', s)], { delay: t + 500, from: .8 });
      A.fadeUp(sc, [$('.c-ans', s)], { delay: t + 1000 });
      const n = $('.c-ans .num', s); sc.count(n, 4, { delay: t + 1000, duration: 700, from: 0, lang });
    },
    s6(sc, s, d) {
      $$('.fb', s).forEach((b, k) => {
        const w = getComputedStyle(b).getPropertyValue('--w').trim() || '1';
        sc.anim(b, [{ transform: 'scaleX(0)' }, { transform: `scaleX(${w})` }], { duration: 700, delay: d + 700 + k * 120, easing: E.out });
      });
    },
    s7(sc, s, d) {
      sc.anim($('.rule-sweep', s), [{ transform: 'translateX(-101%)' }, { transform: 'translateX(101%)' }], { duration: 900, delay: d + 900, easing: E.inOut });
    },
    s8(sc, s, d) {
      sc.stagger($$('.ch-b', s), [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 650, stagger: 90, delay: d + 500, easing: E.out });
      sc.stagger($$('.ch-b span', s), [{ opacity: 0 }, { opacity: 1 }], { duration: 300, stagger: 90, delay: d + 900 });
    },
    s9(sc, s, d) {
      const dur = 1400;
      A.drawLine(sc, [$('.tl-p', s)], { delay: d + 400, duration: dur, easing: E.out });
      $$('.tl-n', s).forEach((n, k) => {
        const p = n.offsetLeft / 1696;
        A.popIn(sc, [$('i', n)], { delay: d + 400 + dur * Math.min(1, p * .75) });
        A.fadeUp(sc, $$(':scope > :not(i)', n), { delay: d + 480 + dur * p * .75, stagger: 50 });
      });
    },
    s10(sc, s, d) {
      A.logo.play(s10Root, sc, { delay: d, short: true, noFlash: true });
    },
  };

  function enter(s, d) {
    if (scope) scope.kill();
    scope = new A.Scope();
    const sc = scope;
    const id = s.dataset.id;
    const kick = $('.kicker', s), title = $('.title', s);
    if (kick) A.fadeUp(sc, [kick], { delay: d, y: 12, duration: 300 });
    if (title) A.riseWords(sc, title, { delay: d + 80 });
    const ups = $$('.fx-up', s).filter((el) => !el.closest('#journey'));
    A.fadeUp(sc, ups, { delay: d + 380, stagger: 60 });
    $$('.fx-vis', s).forEach((el) => sc.anim(el, [{ transform: 'scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: d + 300 }));
    $$('.num', s).forEach((el) => {
      if (el.closest('.c-ans')) return;
      sc.count(el, +el.dataset.count, { dec: +(el.dataset.dec || 0), lang, duration: +(el.dataset.dur || 1500), delay: d + +(el.dataset.delay || 500) });
    });
    if (SIG[id]) SIG[id](sc, s, d);
  }

  /* ---------- "kadr" o'tishi (9.3) ---------- */
  const FRAME = 'inset(44% 42% 44% 42% round 40px)';
  const frameUi = $('#frameUi');
  stage.appendChild(frameUi);
  const brackets = $$('i', frameUi);
  function finishTrans() { if (trans) { const t = trans; trans = null; t.anims.forEach((a) => { try { a.finish(); } catch (e) {} }); t.done(); } }

  function go(to, o = {}) {
    if (to < 0 || to >= slides.length) return;
    if (html.classList.contains('ov')) closeOverview();
    finishTrans();
    if (to === cur) return;
    const from = cur, next = slides[to], prev = from >= 0 ? slides[from] : null;
    const back = from > to;
    cur = to;
    if (location.hash.slice(1) !== next.dataset.id) history.replaceState(null, '', '#' + next.dataset.id);
    counter();
    if (next.dataset.id === 's4' && !back) post({ type: 'aslida:goto', beat: 1 });

    if (!prev || o.instant) {
      if (prev) { prev.classList.remove('is-cur', 'is-under'); if (scope) scope.kill(); }
      next.classList.add('is-cur');
      enter(next, o.instant ? 0 : 200);
      return;
    }
    const reduce = A.reduce();
    const anims = [];
    if (reduce) {
      prev.classList.remove('is-cur'); prev.classList.add('is-under');
      next.classList.add('is-cur');
      anims.push(next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: E.out }));
    } else if (!back) {
      prev.classList.remove('is-cur'); prev.classList.add('is-under');
      next.classList.add('is-cur');
      anims.push(next.animate([{ clipPath: FRAME }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }], { duration: 700, easing: E.inOut }));
      anims.push(prev.animate([{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(.96)', filter: 'brightness(.6)' }], { duration: 700, easing: E.inOut, fill: 'forwards' }));
      corners(anims);
    } else {
      // orqaga: joriy slayd kadrga yopiladi, ostidan oldingisi ochiladi
      next.classList.add('is-under');
      prev.style.zIndex = 3;
      anims.push(prev.animate([{ clipPath: 'inset(0% 0% 0% 0% round 0px)', opacity: 1 }, { clipPath: FRAME, opacity: 0 }], { duration: 600, easing: E.inOut, fill: 'forwards' }));
      anims.push(next.animate([{ transform: 'scale(.96)', filter: 'brightness(.6)' }, { transform: 'none', filter: 'brightness(1)' }], { duration: 600, easing: E.inOut }));
    }
    if (scope) scope.kill();
    const t = {
      anims,
      done() {
        prev.classList.remove('is-cur', 'is-under'); prev.style.zIndex = '';
        next.classList.remove('is-under'); next.classList.add('is-cur');
        anims.forEach((a) => { try { a.cancel(); } catch (e) {} });
      },
    };
    trans = t;
    Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => { if (trans === t) { trans = null; t.done(); } });
    enter(next, reduce ? 0 : back ? 250 : 350);
  }

  function corners(anims) {
    const W = 1920, H = 1080, x0 = W * .42, x1 = W * .58, y0 = H * .44, y1 = H * .56, s = 64, m = 28;
    const from = [[x0, y0], [x1 - s, y0], [x1 - s, y1 - s], [x0, y1 - s]];
    const to = [[m, m], [W - s - m, m], [W - s - m, H - s - m], [m, H - s - m]];
    brackets.forEach((b, k) => anims.push(b.animate([
      { transform: `translate(${from[k][0]}px,${from[k][1]}px)`, opacity: 0 },
      { transform: `translate(${from[k][0]}px,${from[k][1]}px)`, opacity: 1, offset: .2 },
      { transform: `translate(${to[k][0]}px,${to[k][1]}px)`, opacity: 0 },
    ], { duration: 700, easing: E.inOut })));
  }

  const nextSlide = () => go(Math.min(cur + 1, slides.length - 1));
  const prevSlide = () => go(Math.max(cur - 1, 0));

  /* ---------- S4 ↔ ilova ---------- */
  const frame = $('#demo');
  const forceQ = A.qs.get('motion') === 'force' ? '&motion=force' : '';
  if (window.ASLIDA_APP) {
    // bitta faylli versiya: ilova shu fayl ichida, blob: URL orqali ochiladi
    frame.src = window.ASLIDA_APP('embed=1&pitch=1' + forceQ);
    const open = document.querySelector('.sc-open');
    if (open) open.href = window.ASLIDA_APP(forceQ.slice(1));
  } else if (forceQ) frame.src = 'app/index.html?embed=1&pitch=1' + forceQ;
  const s4 = { beat: 1, total: 16, step: 1, uz: '', en: '', ru: '', atEnd: false, atStart: true, score: 94, n: 47, auto: false, ready: false };
  function post(m) { try { frame.contentWindow.postMessage(m, '*'); } catch (e) {} }
  function renderS4() {
    $$('#journey li').forEach((li) => {
      const k = +li.dataset.step;
      li.classList.toggle('done', k < s4.step);
      li.classList.toggle('on', k === s4.step);
    });
    $('#s4beat').textContent = ({ uz: 'QADAM ', ru: 'ШАГ ' }[lang] || 'STEP ') + s4.step + ' / 6';
    const cap = s4[lang] || s4.en;
    if (cap) $('#s4cap').textContent = cap;
    $('#s4score').textContent = s4.score;
    $('#s4n').textContent = s4.n;
    const arc = $('#s4arc');
    arc.style.strokeDasharray = `${(s4.score / 100).toFixed(3)} 1`;
  }
  addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow) return;
    const m = e.data;
    if (!m || typeof m !== 'object' || typeof m.type !== 'string') return;
    if (m.type === 'aslida:ready') { s4.ready = true; post({ type: 'aslida:hello' }); }
    else if (m.type === 'aslida:beat') { Object.assign(s4, m); renderS4(); }
    else if (m.type === 'aslida:auto') s4.auto = !!m.on;
    else if (m.type === 'aslida:exit') { stage.focus(); if (m.dir === 'next') nextSlide(); else prevSlide(); }
    else if (m.type === 'aslida:key') { stage.focus(); onKey({ key: m.key, preventDefault() {}, target: stage }); }
  });
  frame.addEventListener('load', () => post({ type: 'aslida:hello' }));

  /* ---------- HUD, hisoblagich, progress ---------- */
  function counter() {
    const s = slides[cur]; if (!s) return;
    const ap = s.classList.contains('ap');
    const n = ap ? cur - MAIN + 1 : cur + 1;
    const pad = (x) => String(x).padStart(2, '0');
    $('#counter').textContent = ap ? `A${n} / A${slides.length - MAIN}` : `${pad(n)} / ${MAIN}`;
    $('#prog').style.transform = `scaleX(${ap ? 1 : (cur + 1) / MAIN})`;
  }
  const hud = $('#hud');
  let idleT = 0;
  const wake = () => { hud.classList.remove('idle'); clearTimeout(idleT); idleT = setTimeout(() => hud.classList.add('idle'), 3000); };
  addEventListener('mousemove', wake); wake();
  $('#bPrev').addEventListener('click', (e) => { e.stopPropagation(); keyPrev(); });
  $('#bNext').addEventListener('click', (e) => { e.stopPropagation(); keyNext(); });
  $('#bFull').addEventListener('click', (e) => { e.stopPropagation(); toggleFull(); });
  $('#bLang').addEventListener('click', (e) => { e.stopPropagation(); setLang(nextLang()); });
  function toggleFull() {
    try {
      const p = document.fullscreenElement ? document.exitFullscreen()
        : (document.documentElement.requestFullscreen || function () {}).call(document.documentElement);
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }

  /* ---------- taymer (T) ---------- */
  const timerEl = $('#timer');
  let tLeft = 120, tRun = false, tInt = 0;
  function renderTimer() {
    const m = Math.floor(tLeft / 60), s = tLeft % 60;
    timerEl.textContent = `${m}:${String(s).padStart(2, '0')}`;
    timerEl.classList.toggle('warn', tLeft <= 30 && tLeft > 10);
    timerEl.classList.toggle('hot', tLeft <= 10);
  }
  function toggleTimer() {
    timerEl.hidden = false;
    if (tRun) { clearInterval(tInt); tRun = false; return; }
    if (tLeft <= 0) tLeft = 120;
    tRun = true; renderTimer();
    tInt = setInterval(() => { tLeft = Math.max(0, tLeft - 1); renderTimer(); if (!tLeft) { clearInterval(tInt); tRun = false; } }, 1000);
  }

  /* ---------- umumiy ko'rinish (O) ---------- */
  function layoutOverview() {
    const cols = 4, sc = .235, gx = (1920 - cols * 1920 * sc) / (cols + 1), gy = (1080 - 4 * 1080 * sc) / 5;
    slides.forEach((s, k) => {
      const c = k % cols, r = Math.floor(k / cols);
      s.style.transform = `translate(${gx + c * (1920 * sc + gx)}px, ${gy + r * (1080 * sc + gy)}px) scale(${sc})`;
    });
  }
  function openOverview() { finishTrans(); if (scope) scope.finish(); html.classList.add('ov'); layoutOverview(); }
  function closeOverview() { html.classList.remove('ov'); slides.forEach((s) => (s.style.transform = '')); }
  stage.addEventListener('click', (e) => {
    if (!html.classList.contains('ov')) return;
    const s = e.target.closest('.slide'); if (!s) return;
    e.stopPropagation();
    const k = slides.indexOf(s);
    closeOverview();
    if (k === cur) return;
    go(k, { instant: true });
  }, true);

  /* ---------- klavishlar ---------- */
  const isS4 = () => slides[cur] && slides[cur].dataset.id === 's4';
  function keyNext() {
    if (isS4() && s4.ready && !s4.atEnd) { post({ type: 'aslida:next' }); return; }
    nextSlide();
  }
  function keyPrev() {
    if (isS4() && s4.ready && !s4.atStart) { post({ type: 'aslida:prev' }); return; }
    prevSlide();
  }
  function onKey(e) {
    const k = e.key;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (html.classList.contains('ov') && k !== 'o' && k !== 'O' && k !== 'Escape') { if (k === 'Enter') closeOverview(); return; }
    switch (k) {
      case 'ArrowRight': case 'PageDown': case ' ': case 'Enter': e.preventDefault(); keyNext(); break;
      case 'ArrowLeft': case 'PageUp': case 'Backspace': e.preventDefault(); keyPrev(); break;
      case 'Home': go(0); break;
      case 'End': go(MAIN - 1); break;
      case 'f': case 'F': toggleFull(); break;
      case 'o': case 'O': if (html.classList.contains('ov')) closeOverview(); else openOverview(); break;
      case 'Escape': if (html.classList.contains('ov')) closeOverview(); break;
      case 't': case 'T': toggleTimer(); break;
      case 'l': case 'L': setLang(nextLang()); break;
      case 'q': case 'Q': go(idx('a1')); break;
      case 'a': case 'A': if (isS4()) post({ type: 'aslida:auto' }); break;
      case 'r': case 'R': if (isS4()) post({ type: 'aslida:restart' }); break;
      default:
        if (/^[0-9]$/.test(k) && !isS4()) go(k === '0' ? 9 : +k - 1);
    }
  }
  addEventListener('keydown', (e) => { if (e.repeat && (e.key === ' ' || e.key === 'Enter')) return; onKey(e); wake(); });

  /* ---------- sichqoncha va touch ---------- */
  viewport.addEventListener('click', (e) => {
    if (html.classList.contains('ov')) return;
    if (e.target.closest('a, button, iframe, .bezel, .hud')) return;
    const r = viewport.getBoundingClientRect();
    if ((e.clientX - r.left) / r.width > .3) keyNext(); else keyPrev();
  });
  let tx = null;
  viewport.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) (dx < 0 ? keyNext : keyPrev)();
  });

  /* ---------- hash ---------- */
  addEventListener('hashchange', () => { const k = idx(location.hash.slice(1)); if (k > -1 && k !== cur) go(k); });

  /* ---------- ishga tushirish ---------- */
  fit();
  let saved = null;
  try { saved = localStorage.getItem('aslida-til'); } catch (e) {}
  const qLang = A.qs.get('lang');
  // standart til — o'zbekcha; L yoki ?lang=en inglizchaga o'tkazadi
  // <html data-lang="ru"> — ruscha versiya fayli (index_ru.html) uchun standart til
  const pageLang = html.dataset.lang;
  setLang(LANGS.includes(qLang) ? qLang : LANGS.includes(pageLang) ? pageLang : LANGS.includes(saved) ? saved : 'uz');
  const start = Math.max(0, idx(location.hash.slice(1)));
  const begin = () => go(start, { instant: start !== 0 });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(begin); else begin();
  stage.focus();

  // chop etishdan oldin hamma animatsiya yakuniy holatga
  addEventListener('beforeprint', () => { finishTrans(); if (scope) scope.finish(); });
  window.ASLIDA.deck = { go, setLang, finish() { finishTrans(); if (scope) scope.finish(); }, get cur() { return cur; } };
})();
