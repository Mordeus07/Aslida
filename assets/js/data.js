/* Aslida — demo ma'lumotlar (PLAN.md 7.1). Manzillar real, maskan nomlari to'qima. */
(function () {
  const A = (window.ASLIDA = window.ASLIDA || {});

  const venues = {
    A: { id: 'A', name: 'Ko’rfaz Oromgohi', place: 'Chorvoq, Bo’stonliq', score: 94, n: 47, price: 1500000, gap: 6, fresh: '3 soat oldin', pool: true },
    B: { id: 'B', name: 'Moviy To’lqin', place: 'Chorvoq, Bo’stonliq', score: 61, n: 38, priceAd: 1300000, price: 1650000, gap: 43, fresh: '2 kun oldin', pool: true },
    C: { id: 'C', name: 'Chimyon Bog’i', place: 'Chimyon', score: 88, n: 29, price: 1100000, fresh: '5 soat oldin', pool: false },
    D: { id: 'D', name: 'Xo’jakent Soyasi', place: 'Xo’jakent', score: null, n: 3, price: 900000, fresh: '1 kun oldin', pool: false },
    E: { id: 'E', name: 'Beldersoy Dacha', place: 'Beldersoy', score: 79, n: 22, price: 1400000, fresh: '6 soat oldin', pool: true },
  };

  /* A maskan va'da kartasi: 265/282 = 94% */
  const promises = [
    { id: 'pool', text: 'Yopiq hovuz isitiladi (28°C)', ok: 42, refund: '20%', last: '3 soat oldin' },
    { id: 'room', text: 'Xona rasmdagidek', ok: 45, refund: '30%', last: '3 soat oldin' },
    { id: 'water', text: 'Issiq suv 24/7', ok: 44, refund: '10%', last: '5 soat oldin' },
    { id: 'price', text: 'Narx 1 500 000 so’m, yashirin to’lovsiz', ok: 47, refund: 'farqi 100%', last: '3 soat oldin' },
    { id: 'play', text: 'Bolalar maydonchasi ishlaydi', ok: 42, refund: '10%', last: '1 kun oldin' },
    { id: 'food', text: 'Nonushta narxga kiradi', ok: 45, refund: '10%', last: '3 soat oldin' },
  ];
  const N = 47;

  const steps = [
    { uz: 'Qidirish', en: 'Search', ru: 'Поиск' },
    { uz: 'Solishtirish', en: 'Compare', ru: 'Сравнение' },
    { uz: 'Bugungi holat', en: 'Live status', ru: 'Статус сегодня' },
    { uz: 'Kafolatli bron', en: 'Book with guarantee', ru: 'Бронь с гарантией' },
    { uz: 'Joyida tekshiruv', en: 'Verify on arrival', ru: 'Проверка на месте' },
    { uz: 'Tasdiqlangan sharh', en: 'Verified review', ru: 'Подтверждённый отзыв' },
  ];

  /* 16 beat. screen: qaysi ekran; sheet: ustidagi oyna; dur: avto-ijroda necha ms turadi */
  const beats = [
    { step: 1, screen: 'search', dur: 2200,
      uz: 'Nodira dam olish kuni uchun joy qidiryapti.', en: 'Nodira is looking for a place for the weekend.', ru: 'Нодира ищет место на выходные.',
      log: ['sessiya · Toshkent · 13.12 09:12', 'Bugun jonli: 5 maskan, 112 tasdiq'] },
    { step: 1, screen: 'search', dur: 3200,
      uz: 'U oddiy tilda yozadi, AI buni filtrlarga aylantiradi.', en: 'She types in plain words; the AI turns them into filters.', ru: 'Она пишет обычными словами, AI превращает их в фильтры.',
      log: ['AI · so’rov → bolalar: 2 · hovuz: ha · narx ≤ 1 500 000 · sana: 19.12'] },
    { step: 1, screen: 'search', dur: 2600,
      uz: 'Natijalar va’da balli bo’yicha. O’rinni sotib olib bo’lmaydi.', en: 'Ranked by promises kept. A place in the list can’t be bought.', ru: 'Сортировка по выполненным обещаниям. Место в списке нельзя купить.',
      log: ['Saralash · va’da balli, 30 kun · reklama ta’sir qilmaydi', 'Chimyon Bog’i · hovuz yo’q → chiqarildi'] },
    { step: 2, screen: 'compare', dur: 2400,
      uz: 'Ikki maskan yonma-yon: reklama surati yonida bugungisi.', en: 'Two venues side by side: the ad photo next to today’s.', ru: 'Два заведения рядом: рекламное фото и сегодняшнее.',
      log: ['Reality gap · Ko’rfaz: 6% · Moviy To’lqin: 43%'] },
    { step: 2, screen: 'compare', dur: 2800,
      uz: 'Moviy To’lqin: 43% farq, reklama surati esa AI bilan tahrirlangan.', en: 'Moviy To’lqin: a 43% gap, and the ad photo was edited with AI.', ru: 'Moviy To’lqin: разница 43%, а рекламное фото отредактировано AI.',
      log: ['AI · reklama ↔ mehmon suratlari: hovuz va xona mos emas', 'C2PA · reklama surati: Galaxy AI tahriri belgisi'] },
    { step: 3, screen: 'venue', dur: 2600,
      uz: 'Ko’rfaz Oromgohi: bugungi surat, 47 tasdiqlangan tashrif.', en: 'Ko’rfaz Oromgohi: today’s photo, 47 verified visits.', ru: 'Ko’rfaz Oromgohi: фото сегодня, 47 подтверждённых визитов.',
      log: ['A · 47 tasdiqlangan tashrif · oxirgisi 3 soat oldin'] },
    { step: 3, screen: 'venue', dur: 2800,
      uz: 'Va’da kartasi va bugungi holat: gavjumlik, ob-havo, yo’l, real narx.', en: 'Promise card and live status: crowd, weather, road, real price.', ru: 'Карта обещаний и статус сегодня: загрузка, погода, дорога, реальная цена.',
      log: ['Holat · gavjumlik 58% · −2°C · Chorvoq yo’li ochiq'] },
    { step: 3, screen: 'venue', sheet: 'ask', skipInPitch: true, dur: 4200,
      uz: '“Hozir so’ra”: javobni ayni damda maskandagi mehmon beradi.', en: 'Ask Now: a guest on site answers right now.', ru: '«Спросить сейчас»: отвечает гость, который прямо сейчас на месте.',
      log: ['So’rov → maskandagi 3 tasdiqlangan mehmon', 'Javob · 4 daqiqada · jonli surat ✓'] },
    { step: 4, screen: 'venue', sheet: 'book', dur: 2800,
      uz: 'Kafolat bilan bron: va’da buzilsa, pul o’zi qaytadi.', en: 'Book with a guarantee: a broken promise refunds itself.', ru: 'Бронь с гарантией: нарушенное обещание — деньги возвращаются сами.',
      log: ['Kafolat qoidasi · hovuz 20% · xona 30% · issiq suv 10%'] },
    { step: 4, screen: 'venue', sheet: 'paid', dur: 3200,
      uz: 'To’landi. Pul kafolat hisobida ushlab turiladi.', en: 'Paid. The money is held in escrow.', ru: 'Оплачено. Деньги держатся на эскроу.',
      log: ['To’lov hamkori · 1 500 000 so’m ushlab turildi', 'Komissiya 8% · faqat bron bo’lganda'] },
    { step: 5, screen: 'arrive', dur: 3400,
      uz: 'Shanba, 10:40. QR va GPS tashrifni tasdiqlaydi.', en: 'Saturday, 10:40. QR and GPS confirm the visit.', ru: 'Суббота, 10:40. QR и GPS подтверждают визит.',
      log: ['Check-in · QR ✓ · GPS 41.63°N 69.97°E ✓'] },
    { step: 5, screen: 'verify', dur: 3000,
      uz: '5 ta va’da bajarildi. Hovuz esa yopiq.', en: 'Five promises kept. The pool is closed.', ru: 'Пять обещаний выполнено. А бассейн закрыт.',
      log: ['Tekshiruv · 5 ✓ · 1 ✗ (hovuz)'] },
    { step: 5, screen: 'camera', dur: 3400,
      uz: 'Bitta surat: AI tasdiqlaydi, surat pasport oladi (C2PA).', en: 'One photo: the AI confirms it and the photo gets a passport (C2PA).', ru: 'Одно фото: AI подтверждает, фото получает паспорт (C2PA).',
      log: ['Surat · ilova kamerasi ✓', 'AI · hovuzda suv yo’q · ishonch 0,97', 'Pasport · C2PA imzo: vaqt + GPS + qurilma ✓'] },
    { step: 5, screen: 'refund', dur: 3600,
      uz: '300 000 so’m 8 soniyada qaytdi, maskan hisobidan.', en: '300,000 soums back in 8 seconds, paid by the venue.', ru: '300 000 сум вернулись за 8 секунд, за счёт заведения.',
      log: ['Qoida · hovuz va’dasi = 20% → 300 000 so’m', 'Qaytarim · maskan to’lovidan ushlandi', 'Ball · (265 + 15) / (282 + 18) = 93%'] },
    { step: 6, screen: 'review', dur: 3600,
      uz: 'Tasdiqlangan sharh: AI qoralamasi va Nodiraning bir qatori.', en: 'A verified review: an AI draft plus one line from Nodira.', ru: 'Подтверждённый отзыв: черновик от AI и одна строка от Нодиры.',
      log: ['Sharh · tasdiqlangan tashrif · vazn 3'] },
    { step: 6, screen: 'after', dur: 4000,
      uz: 'Keyingi oila haqiqatni ko’radi. Maskan hovuzni tuzatadi.', en: 'The next family sees the truth. The venue fixes the pool.', ru: 'Следующая семья видит правду. Заведение чинит бассейн.',
      log: ['Maskanga xabar · “hovuzni tuzating, ball tiklanadi”'] },
  ];

  /* Maskan egasi nima ko'radi (P4) */
  function owner(beat) {
    const out = [{ t: 'Bugun', m: 'Holat 08:00 da yangilandi · 3 ta bron so’rovi' }];
    if (beat >= 10) out.push({ t: 'Yangi', m: '+1 kafolatli bron · Nodira · 19.12 · 1 500 000 so’m', k: 'ok' });
    if (beat >= 14) out.push({ t: 'Diqqat', m: 'Hovuz va’dasi buzildi · −300 000 so’m · holatni yangilang', k: 'bad' });
    if (beat >= 16) out.push({ t: 'Ball', m: '94% → 93% · hovuz tuzatilsa, ball tiklanadi', k: 'warn' });
    return out;
  }

  const scoreAt = (beat) => (beat >= 14 ? 93 : 94);
  const nAt = (beat) => (beat >= 14 ? 48 : 47);

  A.data = { venues, promises, N, steps, beats, owner, scoreAt, nAt, booking: { id: 'ASL-4821', price: 1500000, refund: 300000, fee: 120000 } };
})();
