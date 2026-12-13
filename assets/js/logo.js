/* Truvi — logotip va ochilish animatsiyasi (PLAN.md 5-bo'lim).
   ASLIDA.logo.html({tagline, inline, light}) -> HTML
   ASLIDA.logo.mount(el, opts); ASLIDA.logo.play(root, scope, {delay, flash, short}) */
(function () {
  const A = (window.ASLIDA = window.ASLIDA || {});
  const E = A.ease;

  /* Truvi belgisi: ko'z (true + view). Qovoqlar yuqoridan va pastdan keladi, qorachiq yashil chiziladi, markazda jonli nuqta. */
  const mark = (cls = '') => `<svg class="lg-mark ${cls}" viewBox="0 0 120 120" aria-hidden="true">
    <g class="lg-br" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
      <path d="M9 60C25 31 44 22 60 22s35 9 51 38"/>
      <path d="M111 60C95 89 76 98 60 98S25 89 9 60"/>
    </g>
    <path class="lg-check draw" pathLength="1" d="M60 41a19 19 0 1 1 0 38a19 19 0 1 1 0-38" fill="none" stroke="var(--brand)" stroke-width="9" stroke-linecap="round"/>
    <circle class="lg-dot" cx="60" cy="60" r="7" fill="var(--brand)"/>
  </svg>`;

  const word = () => {
    const letters = ['t', 'r', 'u', 'v', 'ı']
      .map((c) => (c === 'ı' ? `<span class="lg-l lg-i">ı<span class="lg-idot"></span></span>` : `<span class="lg-l">${c}</span>`))
      .join('');
    return `<span class="lg-word" role="img" aria-label="Truvi">${letters}</span>`;
  };

  A.logo = {
    mark,
    html(o = {}) {
      const tag = o.tagline ? `<p class="lg-tag" ${o.taglineUz ? `data-uz="${o.taglineUz}"` : ''} ${o.taglineRu ? `data-ru="${o.taglineRu}"` : ''}>${o.tagline}</p>` : '';
      return `<div class="lg ${o.inline ? 'lg--inline' : ''} ${o.light ? 'lg--light' : ''}">
        <span class="lg-flash" aria-hidden="true"></span>
        <div class="lg-row"><span class="lg-markwrap">${mark()}</span>${o.noWord ? '' : word()}</div>${tag}</div>`;
    },
    mount(el, o = {}) { el.innerHTML = this.html(o); return el.firstElementChild; },

    /* 2.4 s ketma-ketlik. short: true -> ~1.4 s (ilova splash'i uchun) */
    play(root, scope, o = {}) {
      if (!root) return;
      const k = o.short ? 0.6 : 1;
      const t0 = o.delay || 0;
      const svg = root.querySelector('.lg-mark');
      const br = root.querySelectorAll('.lg-br path');
      const ck = root.querySelector('.lg-check');
      const dot = root.querySelector('.lg-dot');
      const letters = root.querySelectorAll('.lg-l');
      const idot = root.querySelector('.lg-idot');
      const tag = root.querySelector('.lg-tag');
      const off = [[0, -34], [0, 34]];

      // 1) Burchak qavslari o'z burchagidan keladi (overshoot)
      br.forEach((p, i) => scope.anim(p, [
        { transform: `translate(${off[i][0]}px,${off[i][1]}px)`, opacity: 0 },
        { transform: 'translate(0px,0px)', opacity: 1 },
      ], { duration: 450 * k, delay: t0 + i * 60 * k, easing: E.over }));
      // 2) "Fokus"
      scope.anim(svg, [{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 240 * k, delay: t0 + 450 * k, easing: E.out });
      // 3) ✓ chiziladi
      A.drawLine(scope, [ck], { duration: 500 * k, delay: t0 + 600 * k, easing: E.inOut });
      // 4) Deklanshor chaqnashi — faqat bir marta
      const flash = o.flash || root.querySelector('.lg-flash');
      if (flash && !o.noFlash) scope.anim(flash, [{ opacity: 0 }, { opacity: 0.35 }, { opacity: 0 }], { duration: 220, delay: t0 + 1050 * k, easing: E.out, fill: 'none' });
      // 5) Jonli nuqta + burst
      scope.anim(dot, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 340, delay: t0 + 1100 * k, easing: E.over });
      scope.later(t0 + 1100 * k, () => A.burst(scope, root.querySelector('.lg-markwrap'), { n: 8, x: 50, y: 50, r0: 10, r1: 26, width: 3, duration: 480 }));
      // 6) Harflar niqob ostidan ko'tariladi
      scope.stagger(letters, [{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }], { duration: 520 * k, stagger: 35 * k, delay: t0 + 1200 * k, easing: E.out });
      if (idot) scope.anim(idot, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 320, delay: t0 + 1200 * k + 35 * 3 * k + 360 * k, easing: E.over });
      // 7) Shior so'zma-so'z
      if (tag) {
        const words = A.split(tag);
        scope.stagger(words, [{ opacity: 0, filter: 'blur(8px)', transform: 'translateY(30%)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
          { duration: 520, stagger: 70, delay: t0 + 1900 * k, easing: E.out });
      }
    },
  };
})();
