/* ла́зерная: движение и сцены */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], N = '\u00a0', V = window.VER || {};
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, A = './assets/img/', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, N) + N + '₽', hm = m => m >= 60 ? `${Math.floor(m / 60)}${N}ч${m % 60 ? N + (m % 60) + N + 'мин' : ''}` : `${m}${N}мин`;
  const mod = n => import(new URL(`js/${n}.js?v=${V[n] || 0}`, document.baseURI).href);
  const idle = (f, t = 1200) => window.requestIdleCallback ? requestIdleCallback(f, { timeout: t }) : setTimeout(f, 200);
  const loaded = new Promise(k => document.readyState === 'complete' ? k() : addEventListener('load', k, { once: true }));
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  let lenis = null;
  if (!RM && matchMedia('(pointer:fine)').matches) { lenis = new Lenis({ lerp: .11, wheelMultiplier: 1, anchors: false }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const vis = (el, f, m = '0px') => new IntersectionObserver(es => f(es[es.length - 1].isIntersecting), { rootMargin: m }).observe(el);
  // сцена рисуется только пока её видно
  const warm = [], scene = (el, make, m = '60% 0px') => {
    let on = false, api = null, busy = false; const loop = () => { if (!on || !api || api.lost) return; api.frame(); requestAnimationFrame(loop); };
    const boot = async () => { if (api || busy) return; busy = true; try { await loaded; api = await make(); } catch (e) { console.warn('сцена', e.message); root.classList.add('no-gl'); el.classList.add('no-gl'); return; } if (on) loop(); };
    warm.push(boot); vis(el, v => { if (v) boot(); }, m); vis(el, v => { const w = on; on = v; if (v && !w) loop(); }, '4% 0px'); };
  // на компьютере тяжёлые сцены готовим заранее, в паузах между прокрутками
  const still = () => new Promise(k => { let y = scrollY, n = 0; const t = setInterval(() => { n = Math.abs(scrollY - y) < 2 ? n + 1 : 0; y = scrollY; if (n > 5) { clearInterval(t); k(); } }, 120); });

  /* открыто ли сейчас в Перми */
  const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 6e4), hr = now.getHours(), open = hr >= 9 && hr < 23, state = open ? 'открыто, до 23:00' : 'закрыто, откроемся в 9:00';

  const top = $('[data-top]'), tone = (t, h) => { top.dataset.top = t; top.toggleAttribute('data-hero', h); }; tone('dark', true);
  let cur = 'hero'; const heroTone = () => tone(zoom > .74 ? 'warm' : 'dark', zoom <= .74);

  /* 1. вывеска */
  const hero = $('section.hero'), hin = $('.hero-in'), sw = $('[data-sw]'), swt = $('[data-state]'), hit = $('.sign-hit', hero); let H = null, want = true, zoom = 0; const mp = { x: 0, y: 0, tx: 0, ty: 0, wx: 0, wy: 0, s: 0 }; swt.textContent = state;
  const camH = (c, W, Hh, z) => { const r = W / Hh; let w, h, x, y; if (r > 1.05) { h = 1880; w = h * r; x = 930 - w * .33; y = 330 - (r > 2 ? 40 : 0); } else { w = r < .62 ? 1680 : 1820; h = w / r; x = 1012 - w / 2; y = 510 - h * (r < .62 ? .118 : .13); }
    const k = Math.pow(.052, z), fx = 838, fy = 706; c.w = w * k; c.h = h * k; const a = (fx - x) / w, b = (fy - y) / h, e = 1 - Math.pow(1 - z, 2); c.x = fx - c.w * lerp(a, .5, e); c.y = fy - c.h * lerp(b, .5, e); return { w, h, x, y, r }; };
  const place = (el, box, v, W) => { const s = W / v.w; el.style.setProperty('--sx', (200 - v.x) * s + 'px'); el.style.setProperty('--sy', (490 - v.y) * s + 'px'); el.style.setProperty('--sw', 1600 * s + 'px'); el.style.setProperty('--sh', 380 * s + 'px'); };
  const toggle = v => { want = v; H && H.set(v); sw.setAttribute('aria-pressed', v); swt.textContent = v ? state : 'темно. проведите рукой по стене'; if (!H) hero.classList.toggle('dim', !v); };
  sw.addEventListener('click', () => toggle(!want)); hit.addEventListener('click', () => toggle(!want));
  hin.addEventListener('pointermove', e => { const r = hin.getBoundingClientRect(); mp.tx = (e.clientX - r.left) / r.width; mp.ty = (e.clientY - r.top) / r.height; mp.s = 1; });
  scene(hero, async () => { const { sign } = await mod('sign'), cv = $('canvas', hero); H = await sign(cv, A); H.set(false, 1); let first = true;
    H.frame = () => { const W = cv.clientWidth, Hh = cv.clientHeight, v = camH(H.cam, W, Hh, zoom); place(hit, hin, v, W);
      mp.x += (mp.tx - .5 - mp.x) * .06; mp.y += (mp.ty - .5 - mp.y) * .06; if (mp.s && !RM) { H.st.px = mp.x * -26 * (1 - zoom); H.st.py = mp.y * -14 * (1 - zoom); }
      const gx = v.x + mp.tx * v.w, gy = v.y + mp.ty * v.h; mp.wx += (gx - mp.wx) * .14; mp.wy += (gy - mp.wy) * .14; H.st.fx = mp.wx; H.st.fy = mp.wy; H.st.fs = mp.s * .55; const port = v.r <= 1.05; H.st.d0 = port ? .47 : 0; H.st.d1 = port ? .665 : 0; H.st.flood = clamp((zoom - .52) / .44, 0, 1) ** 1.6;
      H.render(); if (first) { first = false; cv.classList.add('on'); if (RM) H.set(want, 1); else setTimeout(() => H.set(want), 420); } };
    window.__sign = H; return H; }, '0px');
  if (!RM) { const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=95%', pin: true, scrub: .5, anticipatePin: 1 } }); tl.to({ z: 0 }, { z: 1, ease: 'power1.in', duration: 1, onUpdate() { zoom = this.targets()[0].z; if (cur === 'hero') heroTone(); } }, 0).to('.hero-t', { x: () => innerWidth > 899 ? innerWidth * .28 : 0, y: () => innerWidth > 899 ? 0 : 90, autoAlpha: 0, ease: 'power2.in', duration: .42 }, .02).to(sw, { autoAlpha: 0, duration: .2 }, .05);
    gsap.from('.hero h1', { y: 34, duration: 1.1, ease: 'power3.out' }); }

  /* 2. вещи из сеанса */
  const ins = $('[data-inside]'), pin = $('.in-pin'), th = $$('.thing'), caps = $$('.caps li'), size = () => { const W = innerWidth, Hh = innerHeight, m = W < 768; const K = { mass: .92, gel: .82, alisa: .86, tray: .92, pant: .42 }; th.forEach((t, i) => { const im = $('img', t), n = im.src.match(/t-(\w+?)\.webp/)[1], ra = im.getAttribute('height') / im.getAttribute('width'); let w = (m ? W * .86 : Math.min(W * .40, 800)) * K[n]; w = Math.min(w, Hh * (m ? .46 : .74) / ra); t.style.setProperty('--w', w + 'px'); }); };
  size();
  if (!RM) gsap.fromTo('.in-h', { y: () => innerHeight * -.4 }, { y: 0, ease: 'none', scrollTrigger: { trigger: ins, start: 'top bottom', end: 'top top', scrub: true, invalidateOnRefresh: true } });
  if (RM) root.classList.add('static'); else {
    addEventListener('resize', size); const glow = document.createElement('div'); glow.className = 'in-glow'; pin.prepend(glow);
    const mob = () => innerWidth < 768, px = i => mob() ? 0 : innerWidth * (i % 2 ? .22 : -.22), py = i => mob() ? -innerHeight * .13 : innerHeight * .01, R = [[8, -18, 7], [10, 16, -9], [-6, -16, 4], [4, 15, -3], [2, -18, 6]];
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ins, pin, start: 'top top', end: () => '+=' + innerHeight * (mob() ? 5.4 : 6), scrub: .6, invalidateOnRefresh: true } });
    tl.to(glow, { opacity: 0, duration: .5 }, 0).fromTo('.in-h', { scale: .86 }, { scale: 1, duration: .5, ease: 'power2.out' }, 0).to('.in-h', { z: 900, autoAlpha: 0, duration: .75, ease: 'power2.in' }, .5);
    th.forEach((t, i) => { const s = .72 + i * 1.02, r = R[i % 5];
      tl.set(t, { visibility: 'visible' }, s).fromTo(t, { z: -4200, x: () => px(i) * -.7, y: () => py(i) - innerHeight * .25 * (i % 2 ? 1 : -1), rotationX: r[0] * 5, rotationY: r[1] * 5, rotationZ: r[2] * 6, opacity: 0 }, { z: 0, x: () => px(i), y: () => py(i), rotationX: r[0], rotationY: r[1], rotationZ: r[2], duration: .62, ease: 'power3.out' }, s).to(t, { opacity: 1, duration: .16 }, s)
        .to(t, { rotationY: -r[1] * .8, rotationZ: r[2] * .3, z: 60, duration: .44 }, s + .62).to(t, { z: 1050, x: () => px(i) * (mob() ? 1 : 3.6), y: () => py(i) + innerHeight * (mob() ? -.9 : .22 * (i % 2 ? -1 : 1)), rotationZ: r[2] * 2.4, duration: .34, ease: 'power2.in' }, s + 1.06).to(t, { opacity: 0, duration: .06 }, s + 1.34).set(t, { visibility: 'hidden' }, s + 1.41);
      tl.fromTo(caps[i], { autoAlpha: 0, x: () => mob() ? 0 : (i % 2 ? -60 : 60), y: () => mob() ? 30 : 0 }, { autoAlpha: 1, x: 0, y: 0, duration: .2, ease: 'power2.out' }, s + .4).to(caps[i], { autoAlpha: 0, x: () => mob() ? 0 : (i % 2 ? 40 : -40), duration: .14, ease: 'power1.in' }, s + 1.02); });
    const e = .72 + th.length * 1.02 + .3; tl.fromTo('.ups', { autoAlpha: 0 }, { autoAlpha: 1, duration: .12 }, e).fromTo('.ups .hw', { scale: .2, rotation: -24, y: 80 }, { scale: 1, rotation: -4, y: 0, duration: .45, ease: 'back.out(2.2)' }, e).from('.ups p', { y: 30, opacity: 0, duration: .22 }, e + .25).to({}, { duration: .45 });
    // лёгкий поворот вещей за курсором
    if (matchMedia('(pointer:fine)').matches) { const qx = gsap.quickTo('.stage', 'rotationY', { duration: .9, ease: 'power3' }), qy = gsap.quickTo('.stage', 'rotationX', { duration: .9, ease: 'power3' }); pin.addEventListener('pointermove', v => { qx((v.clientX / innerWidth - .5) * 9); qy((v.clientY / innerHeight - .5) * -7); }); }
  }

  /* 3. зеркала: лента по дуге, тянется рукой */
  const rib = $('[data-rib]'), mirs = $$('.mir', rib);
  { let vx = 0, down = null, last = 0, raf = 0, seen = false; const rin = $('.rib-in', rib), bend = () => { const c = innerWidth / 2; rin.style.perspectiveOrigin = `${rib.scrollLeft + c}px 45%`; for (const m of mirs) { const r = m.offsetLeft - rib.scrollLeft + m.offsetWidth / 2, d = clamp((r - c) / innerWidth, -1, 1); m.style.transform = `rotateY(${(d * -26).toFixed(2)}deg) translateZ(${(-Math.abs(d) * 150).toFixed(1)}px)`; } };
    const tick = () => { raf = 0; if (!down && Math.abs(vx) > .15) { rib.scrollLeft -= vx; vx *= .945; raf = requestAnimationFrame(tick); } }; if (!RM) { rib.addEventListener('scroll', bend, { passive: true }); addEventListener('resize', bend); bend(); }
    rib.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; down = { x: e.clientX, s: rib.scrollLeft }; vx = 0; last = e.clientX; rib.setPointerCapture(e.pointerId); rib.classList.add('drag'); });
    rib.addEventListener('pointermove', e => { if (!down) return; rib.scrollLeft = down.s - (e.clientX - down.x); vx = lerp(vx, e.clientX - last, .5); last = e.clientX; }); const up = () => { if (!down) return; down = null; rib.classList.remove('drag'); raf ||= requestAnimationFrame(tick); }; rib.addEventListener('pointerup', up); rib.addEventListener('pointercancel', up);
    rib.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); rib.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 360, behavior: 'smooth' }); } });
    if (!RM) ScrollTrigger.create({ trigger: rib, start: 'top 82%', once: true, onEnter() { gsap.fromTo(rib, { scrollLeft: Math.min(innerWidth * .7, 900) }, { scrollLeft: 0, duration: 1.9, ease: 'power3.out' }); } }); }

  /* 4. луч */
  const beam = $('[data-beam]'), left = $('[data-left]');
  scene(beam, async () => { const { skin } = await mod('skin'), cv = $('.beam canvas'), box = $('.beam-in'); const txt = left.textContent; let used = false, auto = performance.now() + 700, pe = 0;
    const S = await skin(cv, box, A, (l, t) => { if (!used) return; left.textContent = l > t * .97 ? txt : l > 0 ? `осталось волосков: ${l}` : 'гладко. а теперь представьте то же самое под пледом и с чаем.'; });
    const mv = e => { const r = cv.getBoundingClientRect(); used = true; pe = performance.now(); S.to((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, true); };
    box.addEventListener('pointerdown', mv); box.addEventListener('pointermove', mv); box.addEventListener('pointerleave', () => { if (used) S.off(); }); box.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') S.off(); });
    $('[data-again]').addEventListener('click', () => { S.reset(); left.textContent = txt; });
    let first = true; S.frame = () => { if (!used && !RM) { const t = (performance.now() - auto) / 1000; if (t > 0 && t < 5.2) S.to(.1 + .8 * (.5 - .5 * Math.cos(Math.min(t / 5, 1) * Math.PI)), innerWidth < 800 ? .5 : .47 + .03 * Math.sin(t * 2), true); else if (t >= 5.2) S.off(); } S.render(); if (first) { first = false; cv.classList.add('on'); auto = performance.now() + 700; } }; return S; }, '80% 0px');
  if (!RM) gsap.fromTo('.beam-still,.beam canvas,.beam-sh', { clipPath: () => `inset(12% ${innerWidth < 768 ? 16 : 30}% 12% ${innerWidth < 768 ? 16 : 30}% round 60vh)` }, { clipPath: 'inset(0% 0% 0% 0% round 0vh)', ease: 'none', scrollTrigger: { trigger: beam, start: 'top 85%', end: 'top 6%', scrub: true, invalidateOnRefresh: true } });

  /* 5. прайс и расчёт */
  const pr = $('[data-price]'), sheet = $('.sheet'), faces = { w: $('[data-face=w]'), m: $('[data-face=m]') }, bill = $('[data-bill]'), bl = $('ul', bill), tip = $('.tip', bill); let side = 'w';
  const Z = new Map($$('.z', pr).map(b => [b.dataset.z, { b, p: +b.dataset.p, m: +b.dataset.m, n: b.dataset.n }])), sel = new Set(); let set = null;
  const SETS = { s1: ['podm', 'bikG'], s2: ['podm', 'bikG', 'gol'], s3: ['podm', 'bikG', 'nogP'], s4: ['podm', 'bikG', 'nogP', 'lok', 'linj', 'guba'], m1: ['mp', 'mbk'] }, SP = { s1: [3000, 30], s2: [4500, 60], s3: [5000, 70], s4: [7000, 100], m1: [6000, 0] };
  const SN = Object.fromEntries($$('.set', pr).map(b => [b.dataset.set, $('.sr', b).textContent]));
  // что во что входит: выбирая большую зону, маленькие внутри неё не считаем
  const INC = { licoP: ['guba', 'podb', 'baki'], rukP: ['lok'], jivP: ['linj'], bikG: ['bikK'], nogP: ['bed', 'gol'], mlP: ['mb', 'mg', 'ml', 'mbo'] }, covers = (a, z) => a.includes(z) || a.some(k => (INC[k] || []).includes(z));
  const norm = s => { const a = [...s]; return a.filter(z => !a.some(k => k !== z && (INC[k] || []).includes(z))); };
  const sum = a => a.reduce((t, z) => t + Z.get(z).p, 0), mins = a => a.reduce((t, z) => t + (z === 'nogP' ? 40 : Z.get(z).m), 0);
  const best = () => { let a = norm(sel); if (side === 'w' && a.includes('bed') && a.includes('gol')) a = a.filter(z => z !== 'bed' && z !== 'gol').concat('nogP'); const base = sum(norm(sel)); let r = { t: sum(a), s: null, rest: a }; for (const k in SETS) { if ((side === 'w') !== k.startsWith('s')) continue; const rest = a.filter(z => !covers(SETS[k], z)), t = SP[k][0] + sum(rest); if (t < r.t || (t === r.t && !r.s && rest.length < a.length)) r = { t, s: k, rest }; } return r.t < base ? { ...r, save: base - r.t } : null; };
  let shown = 0; const paint = () => { const a = norm(sel), tot = (set ? SP[set][0] : 0) + sum(a), tm = (set ? SP[set][1] : 0) + mins(a), any = set || a.length;
    $('.bill-e', bill).hidden = !!any; $('[data-clear]').hidden = !any; bl.innerHTML = (set ? `<li><span>${SN[set]}</span><b>${rub(SP[set][0])}</b></li>` : '') + a.map(z => `<li><span>${Z.get(z).n}</span><b>${rub(Z.get(z).p)}</b></li>`).join(''); $('[data-time]').textContent = tm ? 'примерно ' + hm(tm) : '';
    const o = { v: shown }, el = $('[data-sum]'); gsap.killTweensOf(shownO); shownO.v = shown; gsap.to(shownO, { v: tot, duration: RM ? 0 : .5, ease: 'power2.out', onUpdate() { shown = Math.round(shownO.v / 10) * 10; el.textContent = rub(shown); }, onComplete() { shown = tot; el.textContent = rub(tot); } });
    Z.forEach((o, k) => { o.b.setAttribute('aria-pressed', sel.has(k)); o.b.classList.toggle('in', !sel.has(k) && ((!!set && covers(SETS[set], k)) || covers(a, k))); }); $$('.set', pr).forEach(b => b.setAttribute('aria-pressed', b.dataset.set === set));
    const b = set ? null : best(); if (b) { tip.innerHTML = b.s ? `<b>${SN[b.s]}</b>${b.rest.length ? ' и ' + b.rest.map(z => Z.get(z).n).join(', ') : ''}: ${rub(b.t)} вместо ${rub(b.t + b.save)}. <u>взять так</u>` : `<b>ножки полностью</b> дешевле, чем бёдра и голени отдельно: ${rub(b.t)}. <u>взять так</u>`; tip.onclick = () => { sel.clear(); b.rest.forEach(z => sel.add(z)); set = b.s; paint(); }; } tip.hidden = !b; mini.classList.toggle('off', !any || billSeen); $('b', mini).textContent = rub(tot);
  }; let billSeen = false; const mini = $('.mini'); vis(bill, v => { billSeen = v; mini.classList.toggle('off', v || !(set || sel.size)); }, '0px 0px -12% 0px'); vis(pr, v => { if (!v) mini.classList.add('off'); }); mini.addEventListener('click', () => { const y = bill.getBoundingClientRect().top + scrollY - 90; lenis ? lenis.scrollTo(y) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); }); const shownO = { v: 0 };
  pr.addEventListener('click', e => { const z = e.target.closest('.z'), s = e.target.closest('.set'); if (z) { const k = z.dataset.z; if (sel.has(k)) sel.delete(k); else { if (set && covers(SETS[set], k)) { set = null; } (INC[k] || []).forEach(x => sel.delete(x)); Object.keys(INC).forEach(x => INC[x].includes(k) && sel.delete(x)); if (k === 'bikG') sel.delete('bikK'); if (k === 'bikK') sel.delete('bikG'); sel.add(k); } paint(); } else if (s) { const k = s.dataset.set; set = set === k ? null : k; if (set) [...sel].forEach(x => covers(SETS[set], x) && sel.delete(x)); paint(); } });
  $('[data-clear]').addEventListener('click', () => { sel.clear(); set = null; paint(); });
  const fit = () => { sheet.style.height = faces[side].offsetHeight + 'px'; }; fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); requestAnimationFrame(() => sheet.classList.add('rdy')); });
  // высота страницы поменялась (раскрыли вопрос, перевернули прайс): пересчитать точки прокрутки
  { let t = 0, h0 = 0; const ro = new ResizeObserver(() => { const h = ['.price', '.cho', '.elec', '.faq', '.way', '.mach', '.mast', '.dog', '.rooms'].reduce((a, q) => a + $(q).offsetHeight, 0); if (Math.abs(h - h0) < 2) return; h0 = h; clearTimeout(t); t = setTimeout(() => ScrollTrigger.refresh(), 260); }); ['.price', '.cho', '.elec', '.faq', '.way', '.mach', '.mast', '.dog', '.rooms'].forEach(q => ro.observe($(q))); }
  const face = s => { if (s === side) return; side = s; sel.clear(); set = null; paint(); $$('[data-side]').forEach(b => b.setAttribute('aria-pressed', b.dataset.side === s)); for (const k in faces) { faces[k].setAttribute('aria-hidden', k !== s); faces[k].inert = k !== s; } fit(); gsap.to(sheet, { rotationY: s === 'm' ? 180 : 0, duration: RM ? 0 : 1.15, ease: 'power3.inOut' }); if (!RM) gsap.fromTo(sheet, { z: 0 }, { keyframes: [{ z: -260, duration: .55, ease: 'power2.out' }, { z: 0, duration: .6, ease: 'power2.inOut' }] }); };
  faces.m.inert = true; $$('[data-side]').forEach(b => b.addEventListener('click', () => face(b.dataset.side)));
  // лист висит на зажиме и качается от прокрутки
  if (!RM) { let a = 0, w = 0, prev = 0, on = false; vis(sheet, v => on = v, '10% 0px'); gsap.ticker.add((t, dt) => { if (!on) return; const y = window.scrollY, v = clamp((y - prev) / Math.max(dt, 8), -4, 4); prev = y; const h = dt / 1000; w += (-a * 60 - w * 3.2 + v * 9) * Math.min(h, .034); a += w * Math.min(h, .034); if (Math.abs(a) > .001 || Math.abs(w) > .001) sheet.style.rotate = clamp(a, -1.1, 1.1).toFixed(4) + 'deg'; }); }

  /* 6. мастера */
  const mb = $$('.mast button'), mpz = $$('.mast-p path'), who = i => { mb.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); mpz.forEach((p, k) => p.classList.toggle('on', k === i)); }; mb.forEach((b, i) => { b.addEventListener('click', () => who(i)); b.addEventListener('focus', () => b.matches(':focus-visible') && who(i)); b.addEventListener('pointerenter', () => mpz.forEach((p, k) => p.classList.toggle('on', k === i))); b.addEventListener('pointerleave', () => mpz.forEach((p, k) => p.classList.toggle('on', mb[k].getAttribute('aria-pressed') === 'true'))); }); who(0);
  if (!RM) gsap.fromTo('.mast-p img,.mast-p svg', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.mast', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* 7. Булка */
  const dog = $('.dog-in');
  scene(dog, async () => { const { fur } = await mod('fur'), cv = $('canvas', dog), F = await fur(cv, A, [.396, .510, .04]), p = $('.dog-t p'); let first = true, said = false;
    const mv = e => { const r = cv.getBoundingClientRect(); F.move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }; cv.addEventListener('pointermove', mv); cv.addEventListener('pointerdown', mv); for (const k of ['pointerleave', 'pointerup', 'pointercancel']) cv.addEventListener(k, e => (k !== 'pointerup' || e.pointerType !== 'mouse') && F.leave());
    F.frame = () => { F.render(); if (first) { first = false; cv.classList.add('on'); } if (!said && F.moved > (innerWidth < 800 ? .9 : 1.7)) { said = true; p.textContent = 'всё, теперь она запомнила вас. осталось познакомиться вживую.'; } }; return F; }, '80% 0px');

  /* 8. электро */
  const er = $('#el-r'), cost = $('[data-cost]'), zn = $('[data-zone]'), mn = $('[data-min]'); let rate = 60;
  const ZONE = m => rate === 65 ? (m < 30 ? 'хватит на верхнюю губу или подбородок' : m < 60 ? 'за это время проходим бакенбарды' : 'на лице это уже несколько зон') : m < 30 ? 'хватит на ореолы' : m < 60 ? 'начнём линию живота' : m < 120 ? 'линия живота или первый заход на подмышки' : 'подмышки в первый раз'; const el = () => { const m = +er.value; er.style.setProperty('--p', (m - 15) / 165 * 100 + '%'); mn.textContent = hm(m); cost.textContent = rub(m * rate); zn.textContent = ZONE(m); er.setAttribute('aria-valuetext', hm(m)); };
  er.addEventListener('input', el); $$('[data-rate]').forEach(b => b.addEventListener('click', () => { rate = +b.dataset.rate; $$('[data-rate]').forEach(x => x.setAttribute('aria-pressed', x === b)); el(); })); el();
  if (!RM) { const bal = $('.bal'); gsap.fromTo(bal, { yPercent: 26 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.elec', start: 'top 80%', end: 'top 5%', scrub: 1 } }); let a = 0, w = 0, k = 0, on = false; vis(bal, v => on = v); addEventListener('pointermove', e => { if (on && e.pointerType === 'mouse') { const r = bal.getBoundingClientRect(); if (e.clientX > r.left && e.clientY > r.top && e.clientY < r.bottom) k += clamp(e.movementX, -30, 30) * .10; } }, { passive: true }); gsap.ticker.add((t, dt) => { if (!on) return; const h = Math.min(dt / 1000, .034); w += (-(a - Math.sin(t * .7) * .9) * 7 - w * .9 + k * 12) * h; k *= .8; a = clamp(a + w * h, -3.2, 3.2); bal.style.rotate = a.toFixed(3) + 'deg'; }); }

  /* 9. отзыв от всех */
  const RV = JSON.parse($('[data-reviews]').textContent), full = $('[data-full]'), cs = $$('.c'), plain = cs.map(c => c.textContent.replace(/\u00a0/g, ' ')), esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  cs.forEach(c => c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } })); cs.forEach((c, i) => c.addEventListener('click', () => { const o = c.getAttribute('aria-expanded') === 'true'; cs.forEach(x => x.setAttribute('aria-expanded', 'false')); if (o) { full.innerHTML = '<p class="cho-hint">нажмите на любую фразу, покажем, кто это сказал и что было дальше.</p>'; return; } c.setAttribute('aria-expanded', 'true'); const r = RV[i], t = r.t.replace(/ +([,.!?])/g, '$1'), q = plain[i].replace(/[.,!)\s]+$/, ''), at = t.toLowerCase().indexOf(q.toLowerCase()); full.innerHTML = `<b>${esc(r.n)}</b><p tabindex="0">${(at < 0 ? esc(t) : esc(t.slice(0, at)) + '<mark>' + esc(t.slice(at, at + q.length)) + '</mark>' + esc(t.slice(at + q.length))).replace(/\s*\n+\s*/g, '<br>')}</p>`; if (!RM) gsap.from(full, { y: 18, opacity: 0, duration: .45, ease: 'power2.out' }); }));
  if (!RM) { gsap.fromTo('.cho-bg img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.cho', start: 'top bottom', end: 'bottom top', scrub: true } }); gsap.from(cs, { opacity: .12, stagger: .12, duration: .4, ease: 'none', scrollTrigger: { trigger: '.cho-t', start: 'top 82%', end: 'bottom 62%', scrub: .5 } });
    gsap.fromTo('.mach-p img', { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.mach', start: 'top bottom', end: 'bottom top', scrub: true } }); gsap.fromTo('.way-map img', { scale: 1.45 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.way', start: 'top bottom', end: 'top top', scrub: true } }); gsap.from('.pin', { scale: 0, transformOrigin: '50% 100%', duration: .7, ease: 'back.out(1.9)', scrollTrigger: { trigger: '.way', start: 'top 45%' } }); }

  /* 10. дорога */
  const wv = $('[data-way-v]'), ws = $$('.way li button'), T0 = ws.map(b => +b.dataset.t); let wr = false, user = false;
  const wt = () => { if (!wr) return; const t = wv.currentTime, D = wv.duration || 20.6; ws.forEach((b, i) => { const a = T0[i], z = T0[i + 1] ?? D, c = t >= a && t < z; if ((b.getAttribute('aria-pressed') === 'true') !== c) b.setAttribute('aria-pressed', c); $('i', b).style.setProperty('--p', clamp((t - a) / (z - a), 0, 1) * 100 + '%'); }); if (!wv.paused) requestAnimationFrame(wt); };
  wv.addEventListener('play', wt); wv.addEventListener('seeked', wt); ws.forEach((b, i) => b.addEventListener('click', () => { user = true; const go = () => { wv.currentTime = T0[i] + .02; wv.play().catch(() => { }); }; wr ? go() : (load(wv, 'way'), wv.addEventListener('loadeddata', go, { once: true })); })); wv.addEventListener('click', () => wv.paused ? wv.play() : wv.pause()); wv.loop = !RM;

  /* очередь загрузки: фото вперёд, ролики по одному, ближние первыми */
  const save = !!(navigator.connection && navigator.connection.saveData), desk = matchMedia('(pointer:fine)').matches && innerWidth > 1000, mb0 = innerWidth < 800; let photos = false, busyV = 0;
  const load = (v, n) => { if (v.src) return; if (!v.poster) v.poster = `${A}v-${n}.webp`; v.preload = 'auto'; v.src = `./assets/vid/${n}.mp4`; if (v === wv) v.addEventListener('loadeddata', () => { wr = true; }, { once: true }); };
  const vs = [...$$('[data-lazy]').map(v => [v, v.dataset.lazy]), [wv, 'way']].map(([v, n]) => ({ v, n, st: 0, here: false })), play = o => { if (o.here && o.v.src && !RM) o.v.play().catch(() => { }); };
  const far = o => { const r = o.v.getBoundingClientRect(); return r.top > innerHeight ? r.top - innerHeight : r.bottom < 0 ? -r.bottom * 1.5 : 0; };
  const next = () => {
    const c = vs.filter(o => !o.st && !o.v.src).map(o => [far(o), o]).sort((a, b) => a[0] - b[0])[0];
    if (!c || busyV > (c[0] < innerHeight * .6 ? 1 : 0)) return;
    if (c[0] > (photos ? (desk && !save ? 1e9 : innerHeight * 3) : innerHeight * .8)) return;
    const o = c[1]; o.st = 1; busyV++; let k = false; const done = () => { if (k) return; k = true; busyV--; next(); };
    o.v.addEventListener('canplay', () => play(o), { once: true }); o.v.addEventListener('canplaythrough', done, { once: true }); o.v.addEventListener('error', done, { once: true }); setTimeout(done, 8000); load(o.v, o.n); next();
  };
  vs.forEach(o => { vis(o.v, x => { if (x) loaded.then(next); }, '300% 100%'); vis(o.v, x => { o.here = x; if (x) { loaded.then(next); play(o); } else o.v.pause(); }, '0px'); });
  // сначала все фото и снимки для сцен в порядке страницы, по пять сразу
  loaded.then(async () => {
    await new Promise(k => setTimeout(k, 900)); if (save) { photos = true; return next(); }
    const pre = u => new Promise(k => { const i = new Image(); i.onload = i.onerror = k; i.src = A + u; }), eager = im => im.complete && im.naturalWidth ? null : new Promise(k => { im.addEventListener('load', k, { once: true }); im.addEventListener('error', k, { once: true }); im.loading = 'eager'; });
    const jobs = []; $$('main img,main video,footer img').forEach(e => {
      if (e.closest('.hero')) return;
      if (e.tagName === 'VIDEO') { const n = e.dataset.lazy || 'way'; jobs.push(() => pre(`v-${n}.webp`).then(() => { if (!e.poster) e.poster = `${A}v-${n}.webp`; })); return; }
      if (e.closest('.beam')) jobs.push(() => pre(mb0 ? 'skin-m.webp' : 'skin.webp'), () => pre('glass.webp'));
      if (e.closest('.dog-in')) jobs.push(() => pre(mb0 ? 'dog-m.webp' : 'dog.webp'), () => pre('dog-bg.webp'), () => pre(mb0 ? 'dog-still-m.webp' : 'dog-still.webp'));
      jobs.push(() => eager(e));
    });
    await Promise.all([0, 1, 2, 3, 4].map(async () => { while (jobs.length) await jobs.shift()(); })); photos = true; next(); if (desk) for (const b of warm) { await still(); await b(); }
  });

  /* 11. ночь */
  const nt = $('[data-night]'), bye = $('[data-bye]'), nhit = $('.sign-hit', nt); let L = null, lit = true; const say = () => { bye.textContent = lit ? (open ? `сегодня светим до${N}23:00. заходите` : `сейчас закрыто, а${N}запись${N}работает`) : `спокойной ночи. откроемся в${N}9:00`; }; say();
  const flip = v => { lit = v; L && L.set(v); say(); }; nhit.addEventListener('click', () => flip(!lit));
  scene(nt, async () => { const { sign } = await mod('sign'), cv = $('canvas', nt); L = await sign(cv, A, { man: false, dpr: 1.5 }); L.set(false, 1); let first = true, seen = false; const m2 = { x: 0, y: 0, a: 0, b: 0, s: 0 }; nt.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); m2.a = (e.clientX - r.left) / r.width; m2.b = (e.clientY - r.top) / r.height; m2.s = 1; });
    vis($('.night h2'), v => { if (v && !seen) { seen = true; L.set(true, RM); } }, '-6% 0px');
    L.frame = () => { const W = cv.clientWidth, Hh = cv.clientHeight, r = W / Hh, w = r > 1.05 ? Math.max(2500, 1500 * r) : 1720, h = w / r, x = 1012 - w / 2 + (r > 1.05 ? 0 : 0), y = r > 1.05 ? 730 - h * .29 : 700 - h * .19; Object.assign(L.cam, { x, y, w, h }); const s = W / w; nhit.style.cssText = `--sx:${(200 - x) * s}px;--sy:${(490 - y) * s}px;--sw:${1600 * s}px;--sh:${560 * s}px`; m2.x += (x + m2.a * w - m2.x) * .14; m2.y += (y + m2.b * h - m2.y) * .14; L.st.fx = m2.x; L.st.fy = m2.y; L.st.fs = m2.s * .5; L.st.d0 = .42; L.st.d1 = 1.25; L.render(); if (first) { first = false; cv.classList.add('on'); } }; return L; }, '70% 0px');

  /* шапка: цвет по секции, фон после первого экрана */
  const TONE = { hero: 'dark', inside: 'warm', rooms: 'dark', beam: 'skin', mach: 'light', price: 'rust', mast: 'milk', dog: 'sofa', elec: 'pink', cho: 'dark', faq: 'light', way: 'dark', night: 'dark' };
  $$('main>section,main>.pin-spacer>section,footer').forEach(s => { const k = s.classList[0], el = s.parentElement.classList.contains('pin-spacer') ? s.parentElement : s; ScrollTrigger.create({ trigger: el, start: 'top 36px', end: 'bottom 36px', onToggle: t => { if (t.isActive) { cur = k; k === 'hero' ? heroTone() : tone(TONE[k], k === 'night'); top.classList.toggle('stuck', !['hero', 'inside', 'beam', 'night'].includes(k)); } } }); });

  /* меню и переходы */
  const bg = $('.burger'), men = v => { root.classList.toggle('open', v); bg.setAttribute('aria-expanded', v); bg.textContent = v ? 'закрыть' : 'меню'; lenis && (v ? lenis.stop() : lenis.start()); }; bg.addEventListener('click', () => men(!root.classList.contains('open'))); addEventListener('keydown', e => e.key === 'Escape' && men(false));
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); men(false); const p = t.closest('.pin-spacer') || t, y = p.getBoundingClientRect().top + scrollY + (a.hash === '#inside' ? innerHeight * .25 : 0); lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash); });

  /* заголовки: каждая секция открывается по-своему */
  if (!RM) { const once = (s, v, t) => { const e = $(s); if (e) gsap.from(s, { ...v, scrollTrigger: { trigger: t || s, start: 'top 84%', once: true } }); };
    once('.rooms h2', { y: 70, opacity: 0, duration: 1, ease: 'power3.out' }); once('.mach h2', { x: -60, opacity: 0, duration: .9, ease: 'power3.out' }); once('.mach dl>div', { y: 40, opacity: 0, duration: .7, stagger: .09, ease: 'power2.out' }, '.mach dl'); once('.flip', { rotationX: -28, y: 60, opacity: 0, transformOrigin: '50% 0%', duration: 1.2, ease: 'back.out(1.5)' }); once('.bill', { y: 90, opacity: 0, duration: .9, ease: 'power3.out' }); once('.mast li', { x: 60, opacity: 0, stagger: .1, duration: .8, ease: 'power3.out' }, '.mast ul'); once('.paw', { y: 120, stagger: .12, duration: 1.1, ease: 'power3.out' }, '.paws'); once('.faq .big details', { y: 26, opacity: 0, stagger: .05, duration: .6, ease: 'power2.out' }, '.faq .big'); once('.way-v', { y: 90, duration: 1.1, ease: 'power3.out' }); }
  // предметы раскодировать заранее, чтобы полёт не дёргался
  loaded.then(async () => { await new Promise(k => idle(k, 2500)); for (const t of th) { const im = $('img', t); im.loading = 'eager'; try { await im.decode(); } catch { } } });
  loaded.then(() => { ScrollTrigger.refresh(); idle(() => ['skin', 'fur'].forEach(m => mod(m).catch(() => { })), 4000); });
  window.__lenis = lenis; window.__lz = { lenis, get zoom() { return zoom; } };
})();
