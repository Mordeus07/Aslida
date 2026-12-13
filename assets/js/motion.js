/* Aslida — harakat yordamchilari.
   Asosiy g'oya: DOM doim yakuniy holatda chiziladi, animatsiya esa faqat "qayerdan" kelishini ko'rsatadi
   (WAAPI, fill:'backwards'). Scope.finish() hamma narsani bir zumda yakuniy holatga keltiradi:
   shu sababli tez bosilganda ham holat buzilmaydi. */
(function () {
  const A = (window.ASLIDA = window.ASLIDA || {});
  // Bitta faylli (bundle) versiyada ilova blob: URL'da ochiladi, parametrlar ASLIDA_QS orqali keladi.
  const qs = new URLSearchParams(typeof window.ASLIDA_QS === 'string' ? window.ASLIDA_QS : location.search);
  const force = qs.get('motion') === 'force';
  if (force) document.documentElement.classList.add('force-motion');
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  A.qs = qs;
  A.reduce = () => !force && mq.matches;

  const E = (A.ease = {
    out: 'cubic-bezier(0.22,1,0.36,1)',
    in: 'cubic-bezier(0.55,0,1,0.45)',
    inOut: 'cubic-bezier(0.65,0,0.35,1)',
    over: 'cubic-bezier(0.34,1.56,0.64,1)',
    backIn: 'cubic-bezier(0.36,0,0.66,-0.56)',
    linear: 'linear',
  });

  /* Raqam formatlash: uz — "1 500 000", en — "1,500,000" */
  A.fmt = function (n, o = {}) {
    const dec = o.dec || 0;
    const lang = o.lang || 'uz';
    let s = Math.abs(n).toFixed(dec);
    let [i, f] = s.split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : ' ');
    const out = (n < 0 ? '−' : '') + i + (f ? (lang === 'en' ? '.' : ',') + f : '');
    return out;
  };

  class Scope {
    constructor() {
      this.timers = []; this.anims = []; this.jobs = []; this.temps = [];
      this.fast = A.reduce(); this.dead = false; this.seq = 0;
    }
    /* Kechiktirilgan qadam. fast rejimida darhol bajariladi. */
    later(ms, fn) {
      if (this.dead) return;
      if (this.fast || ms <= 0) { fn(); return; }
      const t = { fn, at: performance.now() + ms, seq: this.seq++ };
      t.id = setTimeout(() => {
        const i = this.timers.indexOf(t);
        if (i > -1) this.timers.splice(i, 1);
        if (!this.dead) fn();
      }, ms);
      this.timers.push(t);
    }
    /* WAAPI animatsiya. Tabiiy holat = oxirgi kadr bo'lishi kerak. */
    anim(el, kf, o = {}) {
      if (!el || this.dead) return null;
      const a = el.animate(kf, {
        duration: o.duration ?? 400,
        delay: o.delay ?? 0,
        easing: o.easing || E.out,
        fill: o.fill || 'backwards',
        iterations: o.iterations || 1,
      });
      this.anims.push(a);
      if (this.fast) { try { a.finish(); } catch (e) { a.cancel(); } }
      return a;
    }
    stagger(els, kf, o = {}) {
      const list = Array.from(els || []);
      const st = o.stagger ?? 60, d = o.delay ?? 0;
      return list.map((el, i) => this.anim(el, kf, Object.assign({}, o, { delay: d + i * st })));
    }
    /* Count-up: easeOutExpo */
    count(el, to, o = {}) {
      if (!el || this.dead) return;
      const from = o.from ?? 0, dur = o.duration ?? 1600;
      const fmt = o.format || ((v) => A.fmt(v, { dec: o.dec || 0, lang: o.lang }));
      const set = (v) => { el.textContent = fmt(v); };
      if (this.fast) { set(to); return; }
      set(from);
      let raf = 0, live = true;
      const job = { done: () => { live = false; cancelAnimationFrame(raf); set(to); } };
      this.jobs.push(job);
      const start = performance.now() + (o.delay || 0);
      const tick = (now) => {
        if (!live || this.dead) return;
        const t = Math.max(0, Math.min((now - start) / dur, 1));
        const e = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        set(from + (to - from) * e);
        if (t < 1) raf = requestAnimationFrame(tick); else live = false;
      };
      raf = requestAnimationFrame(tick);
    }
    /* Typewriter: har harf alohida qadam, finish() da to'liq matn */
    type(el, text, o = {}) {
      if (!el || this.dead) return;
      const speed = o.speed || 45;
      if (this.fast) { el.textContent = text; o.done && o.done(); return; }
      let i = 0;
      el.textContent = '';
      const step = () => {
        i++;
        el.textContent = text.slice(0, i);
        const j = o.jitter ?? 12;
        if (i < text.length) this.later(Math.max(12, speed + (Math.random() * 2 * j - j)), step);
        else if (o.done) o.done();
      };
      this.later(o.delay || 0, step);
    }
    /* Raqamli tween: fn(t) 0..1 oralig'ida chaqiriladi; finish() da fn(1) */
    tween(dur, fn, o = {}) {
      if (this.dead) return;
      if (this.fast) { fn(1); return; }
      const ease = o.ease || ((t) => 1 - Math.pow(1 - t, 3));
      let raf = 0, live = true;
      const job = { done: () => { live = false; cancelAnimationFrame(raf); fn(1); } };
      this.jobs.push(job);
      const start = performance.now() + (o.delay || 0);
      const tick = (now) => {
        if (!live || this.dead) return;
        const t = Math.max(0, Math.min((now - start) / dur, 1));
        fn(ease(t));
        if (t < 1) raf = requestAnimationFrame(tick); else live = false;
      };
      raf = requestAnimationFrame(tick);
    }
    /* Vaqtinchalik element (flash, burst): finish/kill da o'chiriladi */
    temp(el) { this.temps.push(el); return el; }
    finish() {
      if (this.dead) return;
      this.fast = true;
      let guard = 0;
      while (this.timers.length && guard++ < 5000) {
        this.timers.sort((a, b) => a.at - b.at || a.seq - b.seq);
        const t = this.timers.shift();
        clearTimeout(t.id);
        t.fn();
      }
      this.anims.forEach((a) => { try { a.finish(); } catch (e) { try { a.cancel(); } catch (_) {} } });
      this.jobs.forEach((j) => j.done());
      this.jobs = [];
      this.temps.forEach((el) => el.remove());
      this.temps = [];
    }
    kill() { this.finish(); this.dead = true; }
  }
  A.Scope = Scope;

  /* Matnni so'zlarga bo'lish. Ichki teglar (<em>, <br>, <span class>) saqlanadi. */
  A.split = function (el) {
    if (!el) return [];
    if (el.__orig === undefined) el.__orig = el.innerHTML;
    else el.innerHTML = el.__orig;
    const label = el.textContent.replace(/\s+/g, ' ').trim();
    const out = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((ch) => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi'; wi.textContent = p;
            w.appendChild(wi); frag.appendChild(w); out.push(wi);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.tagName !== 'BR') {
          walk(ch);
        }
      });
    };
    walk(el);
    el.setAttribute('aria-label', label);
    el.querySelectorAll('.w').forEach((w) => w.setAttribute('aria-hidden', 'true'));
    return out;
  };
  /* Bo'lingan matnni asl holatiga qaytarish (til almashganda) */
  A.unsplit = function (el) { if (el && el.__orig !== undefined) { el.innerHTML = el.__orig; delete el.__orig; } };

  /* Sarlavha: so'zlar niqob ostidan ko'tariladi */
  A.riseWords = function (scope, el, o = {}) {
    const words = A.split(el);
    scope.stagger(words, [
      { transform: 'translateY(110%)', filter: 'blur(8px)', opacity: 0 },
      { transform: 'none', filter: 'blur(0px)', opacity: 1 },
    ], { duration: o.duration || 600, stagger: o.stagger || 70, delay: o.delay || 0, easing: E.out });
    return words;
  };
  A.fadeUp = function (scope, els, o = {}) {
    const y = o.y ?? 16;
    return scope.stagger(els, [
      { transform: `translateY(${y}px)`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], { duration: o.duration || 400, stagger: o.stagger ?? 60, delay: o.delay || 0, easing: E.out });
  };
  A.popIn = function (scope, els, o = {}) {
    return scope.stagger(els, [
      { transform: `scale(${o.from ?? 0.6})`, opacity: 0 },
      { transform: 'none', opacity: 1 },
    ], { duration: o.duration || 340, stagger: o.stagger ?? 50, delay: o.delay || 0, easing: E.over });
  };
  /* SVG chiziq chizilishi (pathLength="1" va .draw klassi kerak) */
  A.drawLine = function (scope, els, o = {}) {
    return scope.stagger(els, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
      duration: o.duration || 900, stagger: o.stagger ?? 120, delay: o.delay || 0, easing: o.easing || E.inOut,
    });
  };

  /* Burst: element atrofida qisqa nurlar */
  A.burst = function (scope, host, o = {}) {
    if (!host || scope.fast) return;
    const n = o.n || 8, color = o.color || 'var(--brand)';
    const r0 = o.r0 || 30, r1 = o.r1 || 54, sw = o.width || 4;
    const size = (r1 + 10) * 2;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', `${-size / 2} ${-size / 2} ${size} ${size}`);
    svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, {
      position: 'absolute', left: (o.x ?? 50) + '%', top: (o.y ?? 50) + '%', width: size + 'px', height: size + 'px',
      transform: 'translate(-50%,-50%)', pointerEvents: 'none', overflow: 'visible', zIndex: 5,
    });
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 - Math.PI / 2 + (o.rot || 0);
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      const c = Math.cos(ang), s = Math.sin(ang);
      l.setAttribute('x1', (c * r0).toFixed(1)); l.setAttribute('y1', (s * r0).toFixed(1));
      l.setAttribute('x2', (c * r1).toFixed(1)); l.setAttribute('y2', (s * r1).toFixed(1));
      l.setAttribute('stroke', i % 2 && o.color2 ? o.color2 : color);
      l.setAttribute('stroke-width', sw); l.setAttribute('stroke-linecap', 'round');
      l.setAttribute('pathLength', '1');
      l.style.strokeDasharray = '0.35 1';
      svg.appendChild(l);
      scope.anim(l, [
        { strokeDashoffset: 0.35, opacity: 1 },
        { strokeDashoffset: -0.65, opacity: 1, offset: 0.85 },
        { strokeDashoffset: -0.65, opacity: 0 },
      ], { duration: o.duration || 520, delay: o.delay || 0, easing: E.out, fill: 'both' });
    }
    host.appendChild(scope.temp(svg));
    scope.later((o.delay || 0) + (o.duration || 520) + 40, () => svg.remove());
  };

  /* Uzluksiz animatsiyalar (marquee kabi) faqat ko'rinib turganda */
  A.whenVisible = function (el, on, off) {
    if (!('IntersectionObserver' in window)) { on(); return; }
    new IntersectionObserver((ents) => ents.forEach((e) => (e.isIntersecting ? on() : off && off()))).observe(el);
  };
})();
