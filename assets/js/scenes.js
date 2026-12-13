/* Aslida — kod bilan chizilgan "suratlar" (PLAN.md 7.2).
   ASLIDA.scene(type, variant) -> SVG satr (viewBox 400x300).
   type: pool | room | view | playground | breakfast
   variant: ad | today | bad */
(function () {
  const A = (window.ASLIDA = window.ASLIDA || {});
  let uid = 0;
  const nid = (p) => `${p}${++uid}`;
  const lg = (id, c1, c2, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`;
  const wrap = (inner, defs = '') =>
    `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;

  /* Tog' tizmasi + qor qalpoqlari */
  function range(pts, base, fill, snow) {
    const d = `M${pts[0][0]} ${base} ` + pts.map((p) => `L${p[0]} ${p[1]}`).join(' ') + ` L${pts[pts.length - 1][0]} ${base}Z`;
    let caps = '';
    if (snow) {
      pts.forEach((p, i) => {
        if (i === 0 || i === pts.length - 1) return;
        const prev = pts[i - 1], next = pts[i + 1];
        if (p[1] >= prev[1] || p[1] >= next[1]) return; // faqat cho'qqilar
        const [x, y] = p;
        caps += `<path d="M${x} ${y} L${x - 13} ${y + 13} L${x - 6} ${y + 10} L${x - 1} ${y + 15} L${x + 5} ${y + 10} L${x + 13} ${y + 13}Z" fill="${snow}"/>`;
      });
    }
    return `<path d="${d}" fill="${fill}"/>${caps}`;
  }
  const FAR = [[0, 118], [44, 84], [82, 102], [130, 62], [176, 98], [214, 76], [262, 106], [306, 68], [350, 96], [400, 80]];
  const NEAR = [[0, 136], [52, 104], [98, 126], [150, 96], [204, 128], [250, 110], [300, 134], [352, 112], [400, 128]];
  const sparkle = (x, y, s, o = 0.9) =>
    `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="#fff" opacity="${o}"/>`;
  const pine = (x, y, h, c, snow) =>
    `<path d="M${x} ${y - h} L${x - h * 0.32} ${y - h * 0.38} L${x - h * 0.16} ${y - h * 0.4} L${x - h * 0.4} ${y} L${x + h * 0.4} ${y} L${x + h * 0.16} ${y - h * 0.4} L${x + h * 0.32} ${y - h * 0.38}Z" fill="${c}"/>` +
    (snow ? `<path d="M${x} ${y - h} L${x - h * 0.16} ${y - h * 0.62} L${x + h * 0.16} ${y - h * 0.62}Z" fill="${snow}"/>` : '') +
    `<rect x="${x - 2}" y="${y}" width="4" height="${h * 0.12}" fill="#5B4636"/>`;

  /* Fasl palitralari: ad = yoz (reklama), today = qish (haqiqat), bad = bulutli */
  const SEASON = {
    ad: { sky1: '#1FA8FF', sky2: '#A8EBFF', far: '#7FD39A', near: '#3DAE6A', lake: '#29A3EE', snow: null, sun: true },
    today: { sky1: '#B9CAD6', sky2: '#EEF2F5', far: '#8EA2B0', near: '#66808F', lake: '#9DB8C5', snow: '#FFFFFF', sun: false },
    bad: { sky1: '#AEB7BD', sky2: '#D9DDDF', far: '#98A2A8', near: '#7B878E', lake: '#A7B4BA', snow: '#EEF0F0', sun: false },
  };

  function windowView(v, clipId, x, y, w, h) {
    const S = SEASON[v];
    const skyId = nid('sky');
    const sx = w / 400, sy = h / 150;
    const t = `translate(${x} ${y}) scale(${sx} ${sy})`;
    const defs = lg(skyId, S.sky1, S.sky2) + `<clipPath id="${clipId}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/></clipPath>`;
    const sun = S.sun ? `<circle cx="318" cy="42" r="34" fill="#FFF3B0" opacity=".45"/><circle cx="318" cy="42" r="18" fill="#FFE36E"/>` : '';
    const body =
      `<g clip-path="url(#${clipId})"><g transform="${t}">` +
      `<rect width="400" height="150" fill="url(#${skyId})"/>${sun}` +
      range(FAR, 150, S.far, S.snow) + range(NEAR, 150, S.near, S.snow ? 'rgba(255,255,255,.85)' : null) +
      `<rect y="134" width="400" height="16" fill="${S.lake}"/>` +
      (v === 'ad' ? `<path d="M30 140h60M150 144h80M280 140h70" stroke="#fff" stroke-width="2" opacity=".6"/>` : '') +
      `</g></g>`;
    return { defs, body };
  }

  /* ---------- HOVUZ (yopiq, isitiladigan) ---------- */
  function pool(v) {
    const clip = nid('win');
    const win = windowView(v, clip, 28, 22, 344, 130);
    const wall = { ad: '#F7E9D6', today: '#E6E8E4', bad: '#D7D6CF' }[v];
    const floor = { ad: '#EFDCC2', today: '#D8DCD7', bad: '#C8CAC4' }[v];
    const coping = { ad: '#FFFFFF', today: '#F1F3F1', bad: '#E0E1DC' }[v];
    const wId = nid('water');
    let defs = win.defs;
    let s = `<rect width="400" height="300" fill="${wall}"/>` + win.body;
    // rom ramkasi
    s += `<g fill="none" stroke="${v === 'ad' ? '#FFFFFF' : '#C9CDCA'}" stroke-width="5"><rect x="28" y="22" width="344" height="130" rx="3"/><path d="M114 22v130M200 22v130M286 22v130"/></g>`;
    if (v === 'bad') s += `<path d="M300 8c10 4 18 2 26 8s4 14 12 18" stroke="#B9B4A6" stroke-width="3" fill="none"/><ellipse cx="62" cy="12" rx="22" ry="6" fill="#C7C2B4" opacity=".7"/>`;
    // pol va plitka chiziqlari
    s += `<rect y="152" width="400" height="148" fill="${floor}"/>`;
    s += `<g stroke="${v === 'ad' ? '#E2CBAE' : '#C5C9C4'}" stroke-width="1.2">`;
    [-260, -140, -40, 60, 140, 260, 340, 440, 560, 660].forEach((xb) => { s += `<line x1="${200 + (xb - 200) * 0.32}" y1="152" x2="${xb}" y2="300"/>`; });
    [166, 186, 214, 252, 296].forEach((y) => { s += `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`; });
    s += `</g>`;
    if (v === 'ad') {
      // quyosh nurlari
      s += `<g fill="#FFFFFF" opacity=".22"><path d="M210 152 L250 152 L330 300 L250 300Z"/><path d="M120 152 L150 152 L170 300 L110 300Z"/></g>`;
    }
    // hovuz qirg'og'i
    s += `<path d="M56 176 H344 L392 300 H8 Z" fill="${coping}"/>`;
    if (v === 'bad') {
      const tId = nid('tile'), tape = nid('tape');
      defs += `<pattern id="${tId}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#B7C0C4"/><path d="M14 0H0V14" fill="none" stroke="#9FA9AE" stroke-width="1.2"/></pattern>`;
      defs += `<pattern id="${tape}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="#FFC93C"/><rect width="11" height="22" fill="#1E1E1E"/></pattern>`;
      s += `<path d="M68 184 H332 L374 300 H26 Z" fill="url(#${tId})"/>`;
      s += `<path d="M68 184 H332 L338 200 H62 Z" fill="#8E999E" opacity=".55"/>`;
      s += `<ellipse cx="214" cy="284" rx="78" ry="12" fill="#86A3AD" opacity=".85"/><ellipse cx="196" cy="282" rx="30" ry="3" fill="#fff" opacity=".35"/>`;
      s += `<g fill="#8A8273" opacity=".45"><ellipse cx="120" cy="246" rx="14" ry="5"/><ellipse cx="300" cy="232" rx="10" ry="4"/><ellipse cx="248" cy="212" rx="7" ry="3"/></g>`;
      // narvon
      s += `<g stroke="#9AA3A8" stroke-width="4" stroke-linecap="round"><path d="M318 170v60M336 170v60"/><path d="M318 186h18M318 202h18M318 218h18"/></g>`;
      // chelak
      s += `<path d="M78 160h26l-4 22H82Z" fill="#2E86C1"/><path d="M78 160c2-8 24-8 26 0" fill="none" stroke="#1F5F8B" stroke-width="2"/>`;
      // ogohlantirish lentasi
      s += `<g><path d="M0 222 L400 186 L400 204 L0 240Z" fill="url(#${tape})"/>` +
        `<rect x="150" y="196" width="104" height="24" rx="3" fill="#FFC93C" transform="rotate(-5.1 202 208)"/>` +
        `<text x="202" y="214" transform="rotate(-5.1 202 208)" text-anchor="middle" font-family="JetBrains Mono, Consolas, monospace" font-weight="700" font-size="15" fill="#1E1E1E" letter-spacing="1.5">TA’MIRDA</text></g>`;
      s += `<path d="M0 258 L400 232 L400 244 L0 270Z" fill="url(#${tape})" opacity=".95"/>`;
    } else {
      const c1 = v === 'ad' ? '#46F2E1' : '#7CC6D1', c2 = v === 'ad' ? '#0596D0' : '#2D8AA3';
      defs += lg(wId, c1, c2);
      s += `<path d="M68 184 H332 L374 300 H26 Z" fill="url(#${wId})"/>`;
      s += `<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="${v === 'ad' ? 0.65 : 0.35}">` +
        `<path d="M96 206q12-6 24 0t24 0"/><path d="M210 222q12-6 24 0t24 0"/><path d="M120 258q14-7 28 0t28 0"/><path d="M262 270q12-6 24 0t24 0"/><path d="M168 194q10-5 20 0"/></g>`;
      if (v === 'ad') {
        s += sparkle(132, 226, 9) + sparkle(250, 248, 7) + sparkle(304, 210, 6) + sparkle(84, 270, 6, 0.7) + sparkle(196, 282, 8, 0.8);
        // soyabonlar va o'simliklar
        s += `<g><path d="M70 150v26" stroke="#8A6A4F" stroke-width="3"/><path d="M40 152 Q70 126 100 152Z" fill="#FF6B5A"/><path d="M60 152 Q70 130 80 152Z" fill="#fff"/></g>`;
        s += `<g><path d="M330 150v26" stroke="#8A6A4F" stroke-width="3"/><path d="M300 152 Q330 126 360 152Z" fill="#FFB23E"/><path d="M320 152 Q330 130 340 152Z" fill="#fff"/></g>`;
      } else {
        // bolalar suvda
        s += `<g><circle cx="168" cy="236" r="9" fill="#E7B48C"/><path d="M159 233a9 9 0 0 1 18 0" fill="#3A2A20"/><path d="M156 246q12 6 24 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>`;
        s += `<g><circle cx="214" cy="252" r="8" fill="#D9A27A"/><path d="M206 249a8 8 0 0 1 16 0" fill="#6B4A2B"/><path d="M203 261q11 5 22 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>`;
        // qutqaruv halqasi (oq-to'q sariq bo'laklar)
        s += `<ellipse cx="284" cy="228" rx="15" ry="8" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="284" cy="228" rx="15" ry="8" fill="none" stroke="#FFB23E" stroke-width="6" stroke-dasharray="9 9"/>`;
      }
    }
    // gullar (har uchalasida)
    s += `<g><path d="M8 152 h22 l-3 22 h-16Z" fill="${v === 'bad' ? '#9C8F7C' : '#C9825B'}"/><path d="M19 152c-10-14-6-26 0-30c6 4 10 16 0 30M19 150c-14-4-18-14-16-20c8 0 16 8 16 20M19 150c14-4 18-14 16-20c-8 0-16 8-16 20" fill="${v === 'bad' ? '#8A9A7C' : '#3E9B5F'}"/></g>`;
    return wrap(s, defs);
  }

  /* ---------- XONA ---------- */
  function room(v) {
    const clip = nid('rw');
    let defs = '';
    let s = '';
    if (v === 'bad') {
      const win = windowView('bad', clip, 286, 56, 74, 70);
      defs += win.defs;
      s += `<rect width="400" height="300" fill="#C9BEAD"/>`;
      s += `<path d="M18 30c18-6 30 8 44 2s22-14 34 0 8 26-8 30-30 6-44-4-34-16-26-28z" fill="#B3A68F" opacity=".55"/>`;
      s += win.body + `<rect x="286" y="56" width="74" height="70" fill="none" stroke="#8F8574" stroke-width="5"/><path d="M323 56v70" stroke="#8F8574" stroke-width="4"/>`;
      s += `<path d="M200 0v34" stroke="#555" stroke-width="2"/><circle cx="200" cy="40" r="7" fill="#F5E9B8"/>`;
      s += `<rect y="214" width="400" height="86" fill="#A68F6C"/><ellipse cx="170" cy="262" rx="70" ry="14" fill="#8F7A58" opacity=".6"/>`;
      // eski karavot
      s += `<rect x="84" y="132" width="132" height="64" rx="4" fill="#7A5C42"/>`;
      s += `<path d="M78 192 H222 L236 252 H64 Z" fill="#D8D2C4"/>`;
      const chk = nid('chk');
      defs += `<pattern id="${chk}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#9B3B32"/><rect width="8" height="8" fill="#6E2A24"/><rect x="8" y="8" width="8" height="8" fill="#6E2A24"/></pattern>`;
      s += `<path d="M82 206 H218 L232 252 H68 Z" fill="url(#${chk})"/>`;
      s += `<rect x="98" y="176" width="44" height="18" rx="6" fill="#ECE6D8"/><rect x="156" y="176" width="44" height="18" rx="6" fill="#ECE6D8"/>`;
      s += `<path d="M66 252v14M234 252v14" stroke="#5C4532" stroke-width="5"/>`;
      // eski televizor
      s += `<rect x="262" y="196" width="96" height="40" fill="#7B6A55"/><rect x="276" y="150" width="68" height="46" rx="5" fill="#3B3B38"/><rect x="284" y="157" width="52" height="32" rx="3" fill="#596B70"/>`;
      return wrap(s, defs);
    }
    const ad = v === 'ad';
    const win = windowView(ad ? 'ad' : 'today', clip, 262, 36, 114, 124);
    defs += win.defs;
    const wl = ad ? '#F5E6D3' : '#E6E1D8';
    const fl = ad ? '#C8955F' : '#B79572';
    s += `<rect width="400" height="300" fill="${wl}"/>`;
    s += win.body + `<rect x="262" y="36" width="114" height="124" fill="none" stroke="#FFFFFF" stroke-width="6"/><path d="M319 36v124" stroke="#fff" stroke-width="4"/>`;
    if (ad) s += `<path d="M262 160 L376 160 L400 300 L230 300Z" fill="#FFF7D6" opacity=".35"/>`;
    // pardalar
    s += `<path d="M246 26 h14 v150 h-18 q6-70 4-150z" fill="${ad ? '#E9C7A0' : '#D8CBB8'}"/><path d="M378 26 h14 q-4 80 4 150 h-18z" fill="${ad ? '#E9C7A0' : '#D8CBB8'}"/>`;
    s += `<rect y="206" width="400" height="94" fill="${fl}"/>`;
    s += `<g stroke="${ad ? '#B98552' : '#A88763'}" stroke-width="1.4"><path d="M0 226h400M0 252h400M0 282h400"/></g>`;
    // devordagi rasm
    s += ad
      ? `<rect x="96" y="34" width="96" height="58" rx="3" fill="#fff"/><rect x="102" y="40" width="84" height="46" fill="#FFB23E"/><circle cx="126" cy="60" r="10" fill="#FF6B5A"/><path d="M102 86 L140 58 L186 86Z" fill="#21C77A"/>`
      : `<rect x="96" y="34" width="96" height="58" rx="3" fill="#F7F5F0"/><rect x="102" y="40" width="84" height="46" fill="#CFC7B8"/><path d="M102 86 L140 62 L186 86Z" fill="#A9B5A8"/>`;
    // gilam
    s += `<ellipse cx="160" cy="270" rx="140" ry="22" fill="${ad ? '#F2D8C2' : '#DCCFBE'}"/>`;
    // karavot
    s += `<rect x="56" y="112" width="208" height="88" rx="10" fill="${ad ? '#8E6B4E' : '#7E6550'}"/>`;
    s += `<path d="M44 186 H276 L298 258 H22 Z" fill="#FBFBF8"/>`;
    s += `<path d="M44 210 H276 L292 258 H28 Z" fill="${ad ? '#FFFFFF' : '#F3F1EC'}"/>`;
    s += `<path d="M40 222 H280 L286 240 H34 Z" fill="${ad ? '#E7A84B' : '#C8A36A'}"/>`;
    s += `<rect x="74" y="160" width="74" height="30" rx="10" fill="#fff" stroke="#E8E4DC"/><rect x="172" y="160" width="74" height="30" rx="10" fill="#fff" stroke="#E8E4DC"/>`;
    s += `<path d="M28 258v12M292 258v12" stroke="#6A4F3A" stroke-width="6"/>`;
    // tumbochka va chiroq
    s += `<rect x="4" y="180" width="34" height="40" rx="3" fill="${ad ? '#A57A56' : '#94755A'}"/>`;
    s += `<path d="M21 180v-22" stroke="#6A4F3A" stroke-width="2"/><path d="M9 160 h24 l-5 -18 h-14z" fill="${ad ? '#FFF1C8' : '#EDE6D6'}"/>`;
    if (ad) s += `<circle cx="21" cy="152" r="26" fill="#FFE9A8" opacity=".35"/>` + `<g><path d="M300 210 h16 l-3 22 h-10z" fill="#fff"/><circle cx="302" cy="200" r="6" fill="#FF6B5A"/><circle cx="312" cy="196" r="6" fill="#FFB23E"/><circle cx="309" cy="206" r="5" fill="#FF8DA1"/></g>` + sparkle(232, 64, 6, 0.8);
    return wrap(s, defs);
  }

  /* ---------- MANZARA ---------- */
  function view(v) {
    const S = SEASON[v === 'ad' ? 'ad' : 'today'];
    const sky = nid('vs');
    let s = `<rect width="400" height="300" fill="url(#${sky})"/>`;
    if (S.sun) s += `<circle cx="316" cy="66" r="40" fill="#FFF3B0" opacity=".4"/><circle cx="316" cy="66" r="20" fill="#FFE36E"/>`;
    s += `<g transform="translate(0 60)">` + range(FAR, 240, S.far, S.snow) + `</g>`;
    s += `<g transform="translate(0 92)">` + range(NEAR, 208, S.near, S.snow ? 'rgba(255,255,255,.85)' : null) + `</g>`;
    s += `<rect y="214" width="400" height="34" fill="${S.lake}"/><path d="M40 226h70M170 234h90M290 224h60" stroke="#fff" stroke-width="2" opacity=".5"/>`;
    s += `<rect y="246" width="400" height="54" fill="${v === 'ad' ? '#5CB874' : '#F4F6F7'}"/>`;
    s += pine(40, 262, 46, '#2F5D4A', v === 'ad' ? null : '#fff') + pine(74, 270, 36, '#3A6B55', v === 'ad' ? null : '#fff') + pine(352, 266, 44, '#2F5D4A', v === 'ad' ? null : '#fff');
    return wrap(s, lg(sky, S.sky1, S.sky2));
  }

  /* ---------- BOLALAR MAYDONCHASI ---------- */
  function playground() {
    const sky = nid('ps');
    let s = `<rect width="400" height="300" fill="url(#${sky})"/>`;
    s += `<g transform="translate(0 30)">` + range(FAR, 200, '#9FB1BD', '#fff') + `</g>`;
    s += `<rect y="196" width="400" height="104" fill="#F3F6F7"/><ellipse cx="200" cy="300" rx="260" ry="30" fill="#E3E9EC"/>`;
    s += `<g stroke="#2F7FB8" stroke-width="6" stroke-linecap="round" fill="none"><path d="M60 250 L96 140 L132 250"/><path d="M96 140 L250 140"/><path d="M250 140 L214 250 M250 140 L286 250"/></g>`;
    s += `<g stroke="#555" stroke-width="2"><path d="M140 140v62M160 140v62M200 140v62M220 140v62"/></g><rect x="134" y="200" width="32" height="6" rx="2" fill="#FF6B5A"/><rect x="194" y="200" width="32" height="6" rx="2" fill="#FFB23E"/>`;
    s += `<path d="M300 250 L300 170 L322 170 L322 250" stroke="#21C77A" stroke-width="5" fill="none"/><path d="M322 172 Q352 200 380 252" stroke="#FFB23E" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    s += pine(30, 214, 50, '#2F5D4A', '#fff') + pine(372, 200, 40, '#3A6B55', '#fff');
    return wrap(s, lg(sky, '#BCCCD8', '#F1F4F6'));
  }

  /* ---------- NONUSHTA ---------- */
  function breakfast() {
    let s = `<rect width="400" height="300" fill="#B98A5E"/><g stroke="#A67A50" stroke-width="2"><path d="M0 60h400M0 140h400M0 220h400"/></g>`;
    s += `<rect x="24" y="20" width="352" height="260" rx="18" fill="#F4EDE2" opacity=".35"/>`;
    // non
    s += `<circle cx="112" cy="110" r="62" fill="#D99A4E"/><circle cx="112" cy="110" r="38" fill="#E9B676"/><g fill="#8F5A24">` +
      Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${(112 + Math.cos(a) * 20).toFixed(1)}" cy="${(110 + Math.sin(a) * 20).toFixed(1)}" r="2.2"/>`; }).join('') + `</g>`;
    // tarelka va tuxum
    s += `<circle cx="264" cy="104" r="58" fill="#fff"/><circle cx="264" cy="104" r="46" fill="#F6F3EE"/><path d="M236 96c4-18 30-22 42-8 14 2 18 22 4 30-10 12-36 10-44-4-8-4-8-14-2-18z" fill="#fff" stroke="#EEE" /><circle cx="260" cy="104" r="12" fill="#FFB23E"/>`;
    // piyolalar
    s += `<circle cx="96" cy="228" r="30" fill="#fff"/><circle cx="96" cy="228" r="22" fill="#B4692E"/><circle cx="90" cy="222" r="5" fill="#fff" opacity=".35"/>`;
    s += `<circle cx="176" cy="236" r="30" fill="#fff"/><circle cx="176" cy="236" r="22" fill="#B4692E"/>`;
    // choynak
    s += `<circle cx="300" cy="226" r="42" fill="#2E86C1"/><circle cx="300" cy="226" r="20" fill="#5DADE2"/><circle cx="300" cy="226" r="6" fill="#1F5F8B"/><path d="M336 210 l30 -14" stroke="#2E86C1" stroke-width="10" stroke-linecap="round"/>`;
    // murabbo
    s += `<circle cx="196" cy="168" r="18" fill="#fff"/><circle cx="196" cy="168" r="12" fill="#C0392B"/><circle cx="350" cy="140" r="16" fill="#fff"/><circle cx="350" cy="140" r="10" fill="#F5B041"/>`;
    return wrap(s);
  }

  A.scene = function (type, variant = 'today') {
    switch (type) {
      case 'pool': return pool(variant);
      case 'room': return room(variant);
      case 'view': return view(variant);
      case 'playground': return playground();
      case 'breakfast': return breakfast();
      default: return pool(variant);
    }
  };

  /* Surat bloki: SVG + muhr. assets/img/<type>-<variant>.jpg bo'lsa, shuni ishlatadi. */
  A.photo = function (type, variant, o = {}) {
    const stamp = o.stamp === false ? '' :
      `<div class="stamp"><span>${o.time || '19.12.2026 10:42'}</span><span class="geo">41.63°N 69.97°E</span><b>ilova kamerasi ✓</b></div>`;
    const tag = o.ad ? `<span class="adtag">${o.adLabel || 'REKLAMA'}</span>` : '';
    // bitta faylli versiyada suratlar A.imgs ichida (data: URI), oddiy versiyada assets/img/ dan
    const key = type + '-' + (variant === 'bad' ? 'bad' : variant);
    const src = A.imgs && A.imgs[key] ? A.imgs[key] : A.imgBase ? A.imgBase + key + '.jpg' : '';
    const img = src ? `<img src="${src}" alt="" onerror="this.remove()">` : '';
    return `<div class="photo ${o.cls || ''}" role="img" aria-label="${o.alt || ''}">${A.scene(type, variant)}${img}${o.ad ? '' : stamp}${tag}</div>`;
  };
})();
