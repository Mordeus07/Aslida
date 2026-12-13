# Aslida — UTOPIA jamoasi

Lumora × Samsung IT Case Competition · Case C "Trusted Recreation Information" · Toshkent, 13-dekabr 2026.

**Jamoa:** Xolmirzayev Sardor · Davronova Dilnura · G’ulomov Nosirjon

**G’oya:** dam olish maskanlari haqida reklama emas, *aslida* qanday ekanini ko’rsatadigan Telegram Mini App. Maskan tekshirsa bo’ladigan va’dalar beradi, tasdiqlangan mehmon ularni bugungi surat bilan tasdiqlaydi, va’da buzilsa pul o’zi qaytadi.

---

## Boshqalarga yuborish uchun: bitta faylli versiyalar

`index.html` yolg’iz yuborilsa, faqat matn chiqadi, chunki u `assets` papkasidan foydalanadi. Do’stlarga shularni yuboring, ular yolg’iz ochiladi va internet kerak emas:

- `Aslida_pitch_deck.html` — butun prezentatsiya. Prototip S4 ichida va "alohida ochish" havolasida.
- `Aslida_pitch_deck_RU.html` — o’sha prezentatsiya, ruscha ochiladi (`index_ru.html` ning bitta faylli versiyasi).
- `Aslida_app.html` — faqat prototip.

Tillar: `L` tugmasi UZ → EN → RU almashtiradi. Ruscha matnlar `tools/ru_deck.json` da; o’zgartirgach `python tools/add_ru.py`, keyin `python tools/build_single.py`.
Suratlar (`assets/img/`) ChatGPT’da yaratilgan, demo uchun; fayl bo’lmasa, SVG chizma ko’rinadi.

Kod o’zgarsa, ularni qayta yig’ish uchun: `python tools/build_single.py`

## Nimalar tayyor

| Fayl | Nima |
|---|---|
| `index.html` | Pitch deck: 10 slayd + savol-javob uchun 6 ta ilova (A1–A6) |
| `app/index.html` | Jonli prototip: Nodiraning bitta dam olish kuni, 16 qadam |
| `Aslida_UTOPIA_deck.pdf` | Deck’ning 16 sahifali PDF nusxasi (zaxira / topshirish uchun) |
| `screenshots/` | Prototipning 16 qadami, rasm ko’rinishida |
| `PLAN.md` | To’liq reja: pitch matni (11), savol-javob (12), nazorat ro’yxati (13) |

Internet kerak emas: shriftlar va hamma narsa papka ichida. CDN yo’q.

## Qanday ochish

**Eng oddiy yo’l:** `index.html` ni Chrome yoki Edge’da ikki marta bosib oching. `file://` da ham ishlaydi (tekshirilgan).

**Lokal server orqali (zaxira):**

```powershell
cd C:\Users\xsard\Desktop\Hackathon
python -m http.server 8765
```

Keyin brauzerda: `http://localhost:8765/`

> Windows’da *Settings → Accessibility → Visual effects → Animation effects* o’chiq bo’lsa, animatsiyalar o’chadi (faqat yakuniy holat ko’rinadi). Sahnada yoqib qo’ying yoki manzil oxiriga `?motion=force` qo’shing: `index.html?motion=force`.

## Deck boshqaruvi

| Klavish | Vazifa |
|---|---|
| `→` `Space` `PageDown` `Enter` | Oldinga (kliker ham ishlaydi) |
| `←` `PageUp` `Backspace` | Orqaga |
| `F` | To’liq ekran |
| `L` | Til: EN ↔ UZ (standart EN, tanlov eslab qolinadi) |
| `T` | 2:00 taymer (0:30 da sariq, 0:10 da qizil); yana bosilsa to’xtaydi |
| `O` | Hamma slaydlar to’ri; bosib o’tiladi, `Esc` yopadi |
| `Q` | Ilovalar (A1) — savol-javob uchun |
| `1`–`9`, `0` | Slaydga sakrash (S4 dan tashqari) |
| `Home` / `End` | Birinchi / oxirgi asosiy slayd |

**S4 (jonli prototip):** bu slaydda `→` deck’ni emas, ilovani bir qadam suradi. Ilova oxiriga yetgach, keyingi `→` S5 ga o’tadi. `←` teskari. `A` — demo o’zi o’ynaydi, `R` — boshidan. Ya’ni butun pitch davomida faqat bitta tugma bosiladi.

Slayd manzili: `index.html#s4`, `#a1` va h.k.; til: `index.html?lang=uz`.

## Prototip alohida

`app/index.html` — keng ekranda "sahna" ko’rinishi (chapda qadam, o’ngda telefon, pastda "parda ortida" jurnali), telefonda — oddiy ilova.

- `→` / `←` qadam, `1`–`6` bosqichga sakrash, `A` avto-ijro, `R` qayta.
- `?step=5` — 5-bosqichdan ochish, `?beat=14` — qaytarim lahzasi.

## Pitch tartibi (2 daqiqa)

S1 4 s · S2 14 s · S3 12 s · **S4 42 s** · S5 10 s · S6 9 s · S7 10 s · S8 8 s · S9 7 s · S10 4 s.
To’liq matn (o’zbekcha va inglizcha) — `PLAN.md`, 11-bo’lim. Savol-javob tayyor javoblari — 12-bo’lim.

| Slayd | Case task |
|---|---|
| S2 Muammo, S3 Yechim, S10 Vizyon | 1 Mission/Vision |
| S6 Bozor | 2 Market |
| S7 Biznes model, S8 Raqamlar | 3 Business model |
| S4 Jonli prototip | 4 Prototype & killer flow |
| S9 Yo’l xaritasi va xatarlar | 5 Roadmap/risks |
| S5 "Hozir so’ra" | 6 Differentiating feature |

## Sahnadan oldin (jamoa o’zi qiladi)

- [ ] Wi-Fi’ni o’chirib bir marta to’liq o’tib chiqing.
- [ ] Brauzer zumi 100%, `F` bilan to’liq ekran, bildirishnomalar o’chiq, noutbuk zaryadda.
- [ ] Klikerni sinang (PageDown).
- [ ] Taymer (`T`) bilan kamida 3 marta mashq; 1:55 da tugating.
- [ ] Zaxira: S4 da `A` ni bosib, demo’ni ekran yozuvi bilan yozib oling (`Win+Alt+R`); PDF va videoni fleshkaga.
- [ ] Raqamlarni tekshiring: president.uz dagi "12 mln tashrif" qaysi yilga tegishli (A6 da belgilangan).
- [ ] Kim gapiradi, kim bosadi — oldindan kelishing.

## Halollik izohi

Maskan nomlari to’qima, manzillar real (Chorvoq, Chimyon, Beldersoy). Prototipdagi AI javoblari oldindan tayyorlangan, haqiqiy pul yechilmaydi — bu slaydlarda ham, ilovada ham yozilgan. Taxmin bo’lgan har bir raqam yonida "taxmin" deb ko’rsatilgan.

## Tuzilma

```
index.html            deck
app/index.html        prototip
assets/css/           fonts, tokens, base, app, deck
assets/js/            motion (animatsiya yordamchilari), logo, scenes (SVG suratlar),
                      data (maskanlar, 16 qadam), app (prototip), deck (deck dvigateli)
assets/fonts/         Bricolage Grotesque, Inter, JetBrains Mono (OFL)
```
