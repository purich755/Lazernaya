// Сборка index.html из данных: node tools/build.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), js = f => fs.existsSync(f) ? JSON.parse(rd(f)) : {}, S = js('src/sizes.json'), Q = js('src/lqip.json'), HW = js('src/hand.json'), N = '\u00a0';
const h = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
// короткие слова не остаются в конце строки
const ty = s => { const r = /(^|[\s(«>\u00a0])(а|в|во|и|к|ко|на|не|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|их|то|же|что|это)\s+/gi; return s.replace(r, (m, a, b) => a + b + N).replace(r, (m, a, b) => a + b + N).replace(/(\d) (₽|мин|ч|раз|дн|недел|см|мм|Вт|SPF)/g, `$1${N}$2`).replace(/SPF 50/g, 'SPF' + N + '50'); };
const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, N) + N + '₽', min = m => m >= 60 ? `${Math.floor(m / 60)}${N}ч${m % 60 ? N + (m % 60) + N + 'мин' : ''}` : `${m}${N}мин`;
const lq = n => Q[n] ? `background:url(data:image/webp;base64,${Q[n]}) 50%/cover` : '';
const img = (n, alt, o = {}) => { const s = S[n]; if (!s) throw new Error('нет размера ' + n); const m = fs.existsSync(`assets/img/${n}-m.webp`); return `<img src="assets/img/${n}.webp" width="${s[0]}" height="${s[1]}" alt="${alt}" loading="lazy" decoding="async"${m && o.sizes ? ` srcset="assets/img/${n}-m.webp ${Math.round(s[0] * .6)}w, assets/img/${n}.webp ${s[0]}w" sizes="${o.sizes}"` : ''}${lq(n) && !o.clear ? ` style="${lq(n)}"` : ''}${o.x ? ' ' + o.x : ''}>`; };
const vid = (n, alt, w, hh) => `<video data-lazy="${n}" muted loop playsinline preload="none" width="${w}" height="${hh}" aria-label="${alt}" style="${lq('v-' + n)}"></video><noscript><img src="assets/img/v-${n}.webp" alt="${alt}"></noscript>`;
// настоящий почерк бренда, обведённый из их прайса и постов; высота в em, чтобы толщина пера была одна
const hand = (n, cls = '', k = 1) => { const o = HW[n]; return `<svg class="hw ${cls}" viewBox="0 0 ${o.w} ${o.h}" style="--hh:${(o.hs / 50 * k).toFixed(3)}" aria-hidden="true"><path fill-rule="evenodd" d="${o.d}"/></svg>`; };
const sr = t => `<span class="sr">${t}</span>`;
const url = 'https://purich755.github.io/Lazernaya/', title = 'ла́зерная: лазерная и электроэпиляция в Перми', desc = 'Студия в центре Перми: закрытая комната, тёплый гель, плед, чай после сеанса и пудель Булка. Островского, 65, ежедневно с 9 до 23.';
const book = (cls = '', t = 'записаться') => `<a class="btn ${cls}" href="${D.BOOK}" target="_blank" rel="noopener"><span>${t}</span></a>`;
const R = JSON.parse(rd('src/reviews.json'));

const zone = (z, sex, g) => `<li><button type="button" class="z" data-z="${z[0]}" data-p="${z[2]}" data-m="${z[3] || 0}" data-n="${z[4] || z[1]}" aria-pressed="false"><span>${z[1]}</span><b>${rub(z[2])}</b></button></li>`;
const groups = (L, sex) => L.map(g => `<div class="grp"><h4>${sr(g.a)}${hand(g.h)}</h4><ul>${g.z.map(z => zone(z, sex, g)).join('')}</ul></div>`).join('');

const body = `
<a class="skip" href="#price">к ценам</a>
<header class="top" data-top>
  <a class="logo" href="#top" aria-label="ла́зерная, в начало">${hand('logo')}</a>
  <nav id="nav" aria-label="Разделы"><a href="#inside">что входит</a><a href="#price">цены</a><a href="#electro">электро</a><a href="#masters">мастера</a><a href="#way">как пройти</a></nav>
  <a class="top-tel" href="tel:${D.TEL}">${D.tel.replace(/ /g, N)}</a>
  ${book('btn-s')}
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav">меню</button>
</header>
<main>

<section class="hero" id="top" data-tone="dark" data-hero>
  <div class="hero-in">
    <picture class="hero-off"><source media="(max-aspect-ratio: 1/1)" srcset="assets/img/hero-off-m.webp"><img src="assets/img/hero-off.webp" width="1920" height="1080" alt="Юля и Булка под вывеской «ла́зерная»" fetchpriority="high"></picture>
    <picture class="hero-on"><source media="(max-aspect-ratio: 1/1)" srcset="assets/img/hero-on-m.webp"><img src="assets/img/hero-on.webp" width="1920" height="1080" alt="" loading="lazy"></picture>
    <canvas aria-hidden="true"></canvas>
    <button class="sign-hit" type="button" aria-label="выключить или включить вывеску"></button>
    <div class="hero-t">
      <h1>${ty('свет горит, тапочки ждут')}</h1>
      <p>${ty('лазерная и электроэпиляция в центре Перми. закрытая комната, тёплый гель, плед и чай после.')}</p>
      <div class="row">${book('', 'записаться')}<a class="lnk" href="#price">посмотреть цены</a></div>
    </div>
    <button class="sw" type="button" data-sw aria-pressed="true"><i></i><span data-state>ежедневно с 9 до 23</span></button>
  </div>
</section>

<section class="inside" id="inside" data-tone="warm" data-inside>
  <div class="in-pin">
    <h2 class="in-h">${ty('всё это уже в сеансе')}</h2>
    <div class="stage" aria-hidden="true">${D.things.map((t, i) => `<div class="thing" data-i="${i}"><img src="assets/img/t-${t.n}.webp" width="${S['t-' + t.n][0]}" height="${S['t-' + t.n][1]}" alt="" loading="lazy" decoding="async"></div>`).join('')}</div>
    <ol class="caps">${D.things.map(t => `<li><h3>${t.t}</h3><p>${ty(t.d)}</p></li>`).join('')}</ol>
    <div class="ups">${sr('упс!')}${hand('ups')}<p>${ty('кажется, ещё две секретные фишки спрятались. о них узнают только те, кто приходит на сеанс.')}</p></div>
  </div>
</section>

<section class="rooms" id="room" data-tone="dark">
  <div class="wrap"><h2>комната только ваша</h2><p class="sub">${ty('пока вы у нас, сюда больше никто не зайдёт. а вот диван придётся поделить с одной рыжей особой.')}</p></div>
  <div class="rib" data-rib tabindex="0" role="region" aria-label="Фотографии студии">
    <div class="rib-in">${D.rooms.map((r, i) => `<figure class="mir${i % 3 === 1 ? ' arch' : ''}"><div class="mir-g">${r.v ? vid(r.v, r.c, S['v-' + r.v][0], S['v-' + r.v][1]) : img(r.n, r.c, { sizes: '(max-width:800px) 64vw, 26vw' })}</div><figcaption>${ty(r.c)}</figcaption></figure>`).join('')}</div>
  </div>
</section>

<section class="beam" id="laser" data-tone="skin" data-beam>
  <div class="beam-in">
    <img class="beam-still" src="assets/img/skin-m.webp" width="1440" height="1080" alt="Кожа крупным планом" loading="lazy">
    <canvas aria-hidden="true"></canvas>
    <div class="beam-sh"></div>
    <div class="beam-t"><h2>проведите лучом</h2><p data-left>${ty('вот так это и работает: вспышка, холодок, и волоска нет.')}</p></div>
    <div class="beam-b"><p>${ty('на экране хватит минуты, в жизни нужен курс. между визитами около четырёх недель.')}</p><button class="lnk" type="button" data-again>отрастить заново</button></div>
  </div>
</section>

<section class="mach" data-tone="light">
  <div class="mach-g">
    <figure class="mach-p">${img('dev', 'Булка на кушетке рядом с новым аппаратом, над ними вывеска', { sizes: '(max-width:800px) 100vw, 50vw' })}</figure>
    <div class="mach-t">
      <h2>${ty('Булка приняла новый аппарат')}</h2>
      <p class="sub">${ty('с 14 декабря 2026 работаем на диодном Lefis K27. старый лазер ушёл на пенсию.')}</p>
      <dl>${D.machine.map(m => `<div><dt>${m[0]}</dt><dd>${ty(m[1])}</dd></div>`).join('')}</dl>
    </div>
  </div>
</section>

<section class="price" id="price" data-tone="cream" data-price>
  <div class="wrap price-w">
    <div class="price-l">
      <div class="price-h"><h2>соберите визит</h2>
        <div class="tabs" role="group" aria-label="Чей прайс"><button type="button" data-side="w" aria-pressed="true">женский</button><button type="button" data-side="m" aria-pressed="false">мужской</button><i></i></div></div>
      <div class="flip"><div class="sheet">
        <div class="side front" data-face="w">
          <img class="clip" src="assets/img/clip.webp" width="${S.clip[0]}" height="${S.clip[1]}" alt="" loading="lazy">
          <div class="pl">${sr('прайс')}${hand('price')}</div>
          <div class="sets">${D.sets.map(s => `<button type="button" class="set" data-set="${s.k}" aria-pressed="false">${sr(s.a)}${hand(s.h)}<span class="set-d">${ty(s.d)}</span><span class="set-p"><b>${rub(s.p)}</b><small>${min(s.m)}</small></span></button>`).join('')}</div>
          <div class="grps">${groups(D.women, 'w')}</div>
          <p class="ft">${ty('ручки и ножки считаем вместе с пальчиками, кистями и стопами. нужной зоны нет в списке? сделаем по запросу.')}</p>
        </div>
        <div class="side back" data-face="m" aria-hidden="true">
          <img class="clip" src="assets/img/clip.webp" width="${S.clip[0]}" height="${S.clip[1]}" alt="" loading="lazy">
          <div class="pl">${hand('price')}</div>
          <div class="sets"><button type="button" class="set" data-set="${D.combo.k}" aria-pressed="false">${sr(D.combo.a)}${hand('test')}${hand('kombo', 'k2')}<span class="set-d">${ty(D.combo.d)}</span><span class="set-p"><b>${rub(D.combo.p)}</b></span></button></div>
          <div class="grps">${groups(D.men, 'm')}</div>
          <p class="ft">${ty('уважаемые мужчины, здесь самые популярные зоны. остальные тоже делаем, напишите.')}</p>
        </div>
      </div></div>
    </div>
    <aside class="bill" data-bill aria-live="polite">
      <h3>ваш визит</h3>
      <p class="bill-e">${ty('нажмите на зоны или комплекс в прайсе, а мы посчитаем и подскажем, как дешевле.')}</p>
      <ul></ul>
      <button type="button" class="tip" hidden></button>
      <div class="bill-s"><span data-time></span><b data-sum>${rub(0)}</b></div>
      ${book('wide', 'записаться')}
      <button type="button" class="lnk" data-clear hidden>начать сначала</button>
    </aside>
  </div>
  <button type="button" class="mini off"><b>0 ₽</b><u>к расчёту</u></button>
</section>

<section class="mast" id="masters" data-tone="cream">
  <div class="mast-p" data-badges>${img('badges', 'Бейджи мастеров: Юля, Лиза, Даша', { sizes: '(max-width:800px) 100vw, 50vw' })}
    <svg viewBox="0 0 1500 2000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${['M535 742 1010 598Q1036 594 1046 620L1076 760Q1078 782 1056 792L624 956Q600 962 588 940L532 770Q528 750 535 742Z', 'M500 1108 940 922Q976 906 992 938L1048 1072Q1056 1096 1034 1110L600 1308Q576 1316 562 1292L500 1140Q494 1118 500 1108Z', 'M400 1398 850 1216Q884 1204 898 1232L954 1384Q960 1408 938 1420L500 1632Q474 1642 460 1616L396 1434Q390 1410 400 1398Z'].map(d => `<path fill-rule="evenodd" d="M0 0H1500V2000H0Z${d}"/>`).join('')}</svg></div>
  <div class="mast-t">
    <h2>${ty('выбирайте мастера себе по душе')}</h2>
    <ul>${D.masters.map((m, i) => `<li><button type="button" data-m="${i}" aria-pressed="${i ? 'false' : 'true'}"><b>${m.n}</b><span><em>${ty(m.d)}</em></span></button></li>`).join('')}</ul>
  </div>
</section>

<section class="dog" id="bulka" data-tone="cream" data-dog>
  <div class="dog-in">
    <picture class="dog-still"><img src="assets/img/dog-still.webp" width="${S['dog-still'][0]}" height="${S['dog-still'][1]}" alt="Булка, рыжий пудель, в профиль" loading="lazy" decoding="async"></picture>
    <canvas aria-hidden="true"></canvas>
    <div class="dog-t"><h2>${ty('гладкие все, кроме Булки')}</h2><p>${ty('это её можно и нужно гладить. проведите по кудрям, она не против.')}</p></div>
  </div>
  <div class="paws wrap">
    <div class="paws-t"><h3>главный сотрудник</h3><p>${ty('рыжий пудель, скоро три года. встречает у двери, следит за вкусняшками и присматривает за вашей собакой, если вы пришли вдвоём.')}</p></div>
    ${[['paw', 'Булка подаёт лапу гостье'], ['toy', 'Булка играет с бирюзовым монстром'], ['chew', 'Булка ест вкусняшку с руки']].map(v => `<div class="paw">${vid(v[0], v[1], 900, 1440)}</div>`).join('')}
  </div>
</section>

<section class="elec" id="electro" data-tone="pink" data-elec>
  <div class="bal-w"><img class="bal" src="assets/img/bal.webp" width="${S.bal[0]}" height="${S.bal[1]}" alt="Розовые и серебряные шары с надписью ла́зерная" loading="lazy" decoding="async"></div>
  <div class="wrap">
    <h2>${ty('а для светлых волосков есть электро')}</h2>
    <p class="sub">${ty('электроэпиляция убирает каждый волосок током, по одному и навсегда. берёт любой цвет и любую кожу, даже после загара и под татуировкой.')}</p>
    <div class="el-c">
      <div class="el-t"><label for="el-r">сколько времени закладываем</label><output data-min>1${N}ч</output></div>
      <input id="el-r" type="range" min="15" max="180" step="15" value="60">
      <div class="el-o"><div class="tabs" role="group" aria-label="Зона"><button type="button" data-rate="60" aria-pressed="true">тело, 60 ₽/мин</button><button type="button" data-rate="65" aria-pressed="false">лицо, 65 ₽/мин</button><i></i></div>
      <p class="el-s"><b data-cost>${rub(3600)}</b><span data-zone></span></p></div>
    </div>
    <div class="el-n"><p>${ty('честно о минусах: это дольше лазера и чувствительнее, поэтому есть кремовая анестезия. курс занимает от полутора до трёх лет, но каждый следующий сеанс короче. на первый раз хватит часа и одной небольшой зоны, и ещё 20 минут на переодевание. делает только Юля.')}</p>
      <div class="acc">${D.electroInfo.map(e => `<details name="el"><summary>${e.t}</summary><ul>${e.l.map(x => `<li>${ty(x)}</li>`).join('')}</ul>${e.x ? `<p>${ty(e.x)}</p>` : ''}</details>`).join('')}</div></div>
  </div>
</section>

<section class="cho" id="words" data-tone="dark" data-cho>
  <div class="cho-bg">${img('even', 'Вечер в студии: стойка с логотипом, лампа и окно', { sizes: '100vw' })}</div>
  <div class="wrap"><h2>один отзыв от всех сразу</h2>
    <p class="cho-t">${D.chorus.map((c, i) => `<span role="button" tabindex="0" class="c c${i % 4}" data-c="${i}" aria-expanded="false">${ty(c[0])}</span>`).join(' ')}</p>
    <div class="cho-f" data-full><p class="cho-hint">${ty('нажмите на любую фразу, покажем, кто это сказал и что было дальше.')}</p></div>
  </div>
  <script type="application/json" data-reviews>${JSON.stringify(D.chorus.map(c => R[c[2]]))}</script>
</section>

<section class="faq" id="faq" data-tone="light">
  <div class="wrap faq-g"><div class="faq-l"><h2>спрашивают в личке</h2><figure>${img('lap', 'Булка спит на коленях у гостьи', { sizes: '(max-width:800px) 100vw, 34vw' })}</figure></div>
  <div class="acc big">${D.faq.map((f, i) => `<details name="faq"${i ? '' : ' open'}><summary>${ty(f[0])}</summary><p>${ty(f[1])}</p></details>`).join('')}</div></div>
</section>

<section class="way" id="way" data-tone="dark" data-way>
  <div class="way-map"><img src="assets/img/map.webp" width="1800" height="1300" alt="Карта: Николая Островского, 65, рядом перекрёсток с улицей Тимирязева" loading="lazy" decoding="async"><span class="pin" aria-hidden="true">${hand('logo')}</span><small>© участники OpenStreetMap</small></div>
  <div class="wrap way-g">
    <div class="way-t"><h2>как не заблудиться</h2><p class="sub">${ty('мы в цоколе, и вход легко проскочить. вот дорога от улицы до двери за двадцать секунд.')}</p>
      <ol>${D.way.map((w, i) => `<li><button type="button" data-t="${w[0]}" aria-pressed="${i ? 'false' : 'true'}"><b>${ty(w[1])}</b><span>${ty(w[2])}</span><i></i></button></li>`).join('')}</ol>
      <p class="way-n">${ty('остановка «Улица Тимирязева» в минуте ходьбы. у бизнес-центра бесплатная парковка. на такси просите к «Лиону», Островского, 63.')}</p>
      <a class="btn" href="${D.ROUTE}" target="_blank" rel="noopener"><span>построить маршрут</span></a></div>
    <div class="way-v"><video data-way-v muted playsinline preload="none" width="900" height="1612" aria-label="Дорога от улицы до двери студии" style="${lq('v-way')}"></video><noscript><img src="assets/img/v-way.webp" alt="Вход в студию"></noscript></div>
  </div>
</section>
</main>

<footer class="night" id="contacts" data-tone="dark" data-night>
  <canvas aria-hidden="true"></canvas>
  <button class="sign-hit" type="button" aria-label="выключить или включить вывеску"></button>
  <div class="wrap night-g">
    <h2 data-bye>${ty('в 23:00 выключаем свет. успеете?')}</h2>
    <div class="night-c">
      <a class="tel" href="tel:${D.TEL}">${D.tel.replace(/ /g, N)}</a>
      <div class="row">${book('', 'записаться')}<a class="lnk" href="${D.TG}" target="_blank" rel="noopener">написать в Telegram</a></div>
    </div>
    <address>${ty('Пермь, Николая Островского, 65, бизнес-центр «Тимирязев», цокольный этаж, кабинет 6. ежедневно с 9 до 23')}</address>
    <p class="soc"><a href="${D.CH}" target="_blank" rel="noopener">канал в Telegram</a><a href="${D.VK}" target="_blank" rel="noopener">ВКонтакте</a></p>
    <small>${ty('имеются противопоказания, нужна консультация специалиста. цены на 25 декабря 2026, это не оферта.')}</small>
  </div>
</footer>`;

const ld = { '@context': 'https://schema.org', '@type': 'BeautySalon', name: 'ла́зерная', url, image: url + 'assets/img/og.jpg', telephone: D.TEL, address: { '@type': 'PostalAddress', addressLocality: 'Пермь', streetAddress: 'ул. Николая Островского, 65, цокольный этаж, кабинет 6', postalCode: '614007', addressCountry: 'RU' }, geo: { '@type': 'GeoCoordinates', latitude: 58.004948, longitude: 56.266256 }, openingHours: 'Mo-Su 09:00-23:00', sameAs: [D.VK, D.CH] };
const html = `<!doctype html>
<html lang="ru" class="static"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#1b0d04">
<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${url}assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preload" href="assets/fonts/geo-d.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/geo-t.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${h('css/site.css')}"><script>document.documentElement.className=matchMedia('(prefers-reduced-motion: reduce)').matches?'js static':'js'</script><noscript><style>video{display:none}.mir-g noscript,.paw noscript,.way-v noscript{display:block;width:100%;height:100%;border-radius:inherit}noscript img{width:100%;height:100%;object-fit:cover;border-radius:inherit}.sheet{height:auto!important}[data-side],.bill,.mini,[data-again],.dog-t p{display:none!important}</style></noscript><script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body>${body}
<script>window.VER=${JSON.stringify(Object.fromEntries(['sign', 'skin', 'fur', 'gl'].filter(f => fs.existsSync(`js/${f}.js`)).map(f => [f, h(`js/${f}.js`).split('=')[1]])))}</script>
${['gsap.min', 'ScrollTrigger.min', 'lenis.min'].map(f => `<script defer src="${h(`js/vendor/${f}.js`)}"></script>`).join('')}<script defer src="${h('js/gl.js')}"></script><script defer src="${h('js/site.js')}"></script>
</body></html>`;
if (/[—–]/.test(html.replace(/<script type="application\/json"[\s\S]*?<\/script>/, ''))) throw new Error('длинное тире в тексте');
fs.writeFileSync('index.html', html); console.log('index.html', Math.round(html.length / 1024), 'КБ');
