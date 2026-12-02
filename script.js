document.documentElement.classList.add('js');
/* ==========================================================================
   Joel Cruz-Velas · «La Rosa de los 8 Vientos»
   Un solo bucle de scroll suavizado (lerp), revelados con respaldo por
   geometría, cargador, brújula, partículas y WhatsApp.
   ========================================================================== */
(function () {
  'use strict';

  /* Única constante del número de WhatsApp (formato 52 + 10 dígitos). */
  const WHATSAPP_NUMBER = "529611859364";

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';
  if (!RM) root.classList.add('pin-on');

  /* ---------------------------------------------------------------- WhatsApp */
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  const sel = $('#f-serv');
  if (!WHATSAPP_NUMBER) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = '_blank';
      a.rel = 'noopener';
      a.addEventListener('click', () => {
        if (a.dataset.service && sel) sel.value = a.dataset.service;
        closeMenu();
      });
    });
  }

  /* ---------------------------------------------------------------- Cargador */
  const loader = $('#loader');
  let loaderDone = false;
  function endLoader() {
    if (loaderDone) return;
    loaderDone = true;
    if (loader) loader.remove();
    root.classList.remove('ld-lock');
    root.classList.add('ready');
    revealGeometry();
  }
  if (loader) {
    root.classList.add('ld-lock');
    const T = RM ? 400 : 1900;
    const cnt = $('.ld__count span', loader);
    const t0 = performance.now();
    (function step(now) {
      const k = clamp((now - t0) / (T * 0.95));
      if (cnt) cnt.textContent = String(Math.round(k * 100)).padStart(3, '0');
      if (k < 1 && !loaderDone) requestAnimationFrame(step);
    })(t0);
    setTimeout(() => loader && loader.classList.add('is-open'), T);
    setTimeout(endLoader, T + (RM ? 120 : 400));
  }
  setTimeout(endLoader, 2400); // red de seguridad

  /* ---------------------------------------------------------------- Menú */
  const burger = $('#burger'), menu = $('#menu');
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger && burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = !menu.classList.contains('is-open');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    $$('a', menu).forEach((a) => a.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });
  }

  /* ---------------------------------------------------------------- Rosa de los vientos (hero y mini) */
  function roseSVG() {
    let pts = '';
    for (let i = 0; i < 8; i++) {
      const L = i % 2 === 0 ? 92 : 62;
      pts += '<g transform="rotate(' + i * 45 + ')"><path d="M0-' + L + ' -9-14 0 0Z" fill="rgba(201,162,74,.12)" stroke="#C9A24A" stroke-width=".5"/><path d="M0-' + L + ' 9-14 0 0Z" fill="rgba(142,106,34,.2)" stroke="#C9A24A" stroke-width=".5"/></g>';
    }
    let ticks = '';
    for (let i = 0; i < 72; i++) ticks += '<line x1="0" y1="-96" x2="0" y2="' + (i % 9 === 0 ? -101 : -99) + '" transform="rotate(' + i * 5 + ')"/>';
    return '<svg viewBox="-104 -104 208 208" aria-hidden="true" fill="none" stroke="#C9A24A" stroke-width=".5">' +
      '<circle r="96"/><circle r="70" stroke-dasharray="1 3"/>' + ticks + pts +
      '<g class="rose-in"><circle r="44" stroke-dasharray="2 4"/><path d="M0-52 5-5 52 0 5 5 0 52-5 5-52 0-5-5Z" transform="rotate(45)" stroke="#F3DE9E"/></g>' +
      '<g class="rose-needle"><path d="M0-80 3 0 0 10-3 0Z" fill="rgba(243,222,158,.5)" stroke="#F3DE9E"/></g></svg>';
  }
  $$('[data-rose="hero"]').forEach((el) => { el.innerHTML = roseSVG(); });

  /* ---------------------------------------------------------------- Partículas (constelación) */
  (function stars() {
    const cv = $('#estrellas');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const hero = cv.parentElement;
    let w = 0, h = 0, dpr = 1, parts = [], run = true, vis = true, raf = 0;
    const mouse = { x: -999, y: -999 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 768 ? 36 : 70;
      parts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.6 + .6, c: Math.random() < .6 ? '243,222,158' : '120,170,235'
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!RM) {
          p.x += p.vx; p.y += p.vy;
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < 180 && d > 1) { p.x += dx / d * .35; p.y += dy / d * .35; }
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(' + p.c + ',.85)'; ctx.fill();
        for (let j = i + 1; j < parts.length; j++) {
          const q = parts[j], d2 = Math.hypot(p.x - q.x, p.y - q.y);
          if (d2 < 120) {
            ctx.strokeStyle = 'rgba(201,162,74,' + (.28 * (1 - d2 / 120)) + ')';
            ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
    }
    function loop() { if (run && vis) draw(); raf = requestAnimationFrame(loop); }
    size();
    if (RM) { draw(); } else { loop(); }
    window.addEventListener('resize', () => { size(); if (RM) draw(); });
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    document.addEventListener('visibilitychange', () => { run = !document.hidden; });
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { vis = en[0].isIntersecting; }).observe(hero);
  })();

  /* ---------------------------------------------------------------- Hero: parallax y credencial 3D */
  (function heroFx() {
    const hero = $('#inicio'), tilt = $('.cred__tilt');
    if (!hero || RM) return;
    if (FINE) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        hero.style.setProperty('--px', x.toFixed(3)); hero.style.setProperty('--py', y.toFixed(3));
        if (tilt) tilt.style.transform = 'rotateY(' + (x * 20).toFixed(2) + 'deg) rotateX(' + (-y * 20).toFixed(2) + 'deg)';
      });
      hero.addEventListener('pointerleave', () => { if (tilt) tilt.style.transform = ''; hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    } else if ('DeviceOrientationEvent' in window && tilt) {
      window.addEventListener('deviceorientation', (e) => {
        if (e.gamma == null) return;
        const g = clamp(e.gamma / 45, -1, 1), b = clamp(((e.beta || 45) - 45) / 45, -1, 1);
        tilt.style.transform = 'rotateY(' + (g * 10).toFixed(2) + 'deg) rotateX(' + (-b * 8).toFixed(2) + 'deg)';
      }, { passive: true });
    }
  })();

  /* ---------------------------------------------------------------- Textos: palabras del manifiesto y letras */
  const maniEl = $('#maniText'), maniWords = [];
  if (maniEl) {
    (function walk(n, gold) {
      Array.from(n.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'w' + (gold ? ' g' : ''); s.textContent = t;
            maniWords.push(s); frag.appendChild(s);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c, gold || c.hasAttribute('data-g'));
      });
    })(maniEl, false);
    if (RM) maniWords.forEach((w) => w.classList.add('on'));
  }

  function split(el) {
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    let i = 0;
    (function walk(n) {
      Array.from(n.childNodes).forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'sw'; w.setAttribute('aria-hidden', 'true');
            Array.from(t).forEach((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = ch; w.appendChild(s); });
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1) walk(c);
      });
    })(el);
  }
  $$('[data-split]').forEach(split);

  /* ---------------------------------------------------------------- Revelados + respaldo por geometría */
  const revEls = $$('[data-reveal]');
  const counters = $$('[data-count]');
  function show(el) {
    if (el.classList.contains('is-in')) return;
    el.classList.add('is-in');
    const d = parseFloat(el.style.getPropertyValue('--d')) || 0;
    setTimeout(() => el.classList.add('rv-done'), 1700 + d);
  }
  function countUp(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    if (RM) return;
    const end = +el.dataset.count, fmt = 'fmt' in el.dataset;
    const f = (n) => (fmt ? Math.round(n).toLocaleString('en-US') : String(Math.round(n)));
    const o = { v: 0 };
    if (window.anime) {
      window.anime({ targets: o, v: end, duration: 1800, easing: 'easeOutExpo', update: () => { el.textContent = f(o.v); }, complete: () => { el.textContent = f(end); } });
    } else {
      const t0 = performance.now();
      (function s(now) { const k = clamp((now - t0) / 1800); el.textContent = f(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0);
    }
  }
  function inView(el, frac) {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight * (frac || .92);
  }
  function revealGeometry() {
    revEls.forEach((el) => { if (!el.classList.contains('is-in') && inView(el)) show(el); });
    counters.forEach((el) => { if (!el.dataset.done && inView(el, .85)) countUp(el); });
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    revEls.forEach((el) => io.observe(el));
    const io2 = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { countUp(e.target); io2.unobserve(e.target); } }), { threshold: .5 });
    counters.forEach((el) => io2.observe(el));
  } else { revEls.forEach(show); }
  window.addEventListener('load', () => setTimeout(revealGeometry, 2000));

  /* ---------------------------------------------------------------- Brújula de las 8 disciplinas */
  const NAMES = ['Filosofía', 'Ontología', 'Educación', 'Derecho', 'Administración', 'Políticas públicas', 'Gobernanza', 'Desarrollo humano'];
  const cmp = $('#compass');
  const items = $$('.disc-item'), dots = $$('#discDots i');
  let needle = null, ptEls = [], activeIdx = -1;
  if (cmp) {
    let s = '<svg viewBox="-116 -116 232 232" focusable="false"><circle r="96" fill="none" stroke="#C9A24A" stroke-width=".6" opacity=".7"/><circle r="70" fill="none" stroke="#C9A24A" stroke-width=".5" stroke-dasharray="1.2 3" opacity=".6"/><g stroke="#C9A24A" stroke-width=".6" opacity=".6">';
    for (let i = 0; i < 72; i++) s += '<line x1="0" y1="-96" x2="0" y2="' + (i % 9 === 0 ? -103 : -99) + '" transform="rotate(' + i * 5 + ')"/>';
    s += '</g>';
    for (let i = 0; i < 8; i++) {
      const L = i % 2 === 0 ? 92 : 62, w = i % 2 === 0 ? 12 : 9, a = i * 45 * Math.PI / 180;
      const lx = (Math.sin(a) * 108).toFixed(1), ly = (-Math.cos(a) * 108).toFixed(1);
      s += '<g class="pt" data-i="' + i + '"><g transform="rotate(' + i * 45 + ')"><path class="sector" d="M0 0 L-' + (L * .42).toFixed(1) + ' -' + (L * .92).toFixed(1) + ' A' + L + ' ' + L + ' 0 0 1 ' + (L * .42).toFixed(1) + ' -' + (L * .92).toFixed(1) + 'Z"/>' +
        '<path class="pl" d="M0-' + L + ' -' + w + '-14 0 0Z"/><path class="pr" d="M0-' + L + ' ' + w + '-14 0 0Z"/></g>' +
        '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" dominant-baseline="middle">' + (i + 1) + '</text></g>';
    }
    s += '<g class="c-needle" id="needle"><path d="M0-84 5 0 0 16-5 0Z" fill="url(#gGold)" stroke="#050E24" stroke-width=".6"/><path d="M0 84 4 0 -4 0Z" fill="#8E6A22" opacity=".9"/><circle r="5" fill="#050E24" stroke="#F3DE9E" stroke-width="1.4"/><circle r="1.6" fill="#F3DE9E"/></g></svg>';
    cmp.innerHTML = s;
    needle = $('#needle', cmp);
    ptEls = $$('.pt', cmp);
  }
  function setActive(i) {
    if (i === activeIdx) return;
    activeIdx = i;
    ptEls.forEach((p, k) => p.classList.toggle('is-on', k === i));
    items.forEach((it, k) => it.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.classList.toggle('on', k <= i));
    if (needle) needle.style.transform = 'rotate(' + i * 45 + 'deg)';
    if (i === 7 && cmp) { cmp.classList.remove('pulse'); void cmp.offsetWidth; cmp.classList.add('pulse'); }
  }
  setActive(0);

  /* ---------------------------------------------------------------- Bucle de scroll (lerp) */
  const mq1024 = window.matchMedia('(min-width:1024px)');
  const maniSec = $('#manifiesto'), bg8 = $('.bg8');
  const svcSec = $('#servicios'), svcTrack = $('#svcTrack'), svcRail = $('#svcRail'), svcCards = $$('.svc-card'), svcBar = $('.svc__bar i');
  const expSec = $('#trayectoria');
  const mtdList = $('#mtdList'), mtdLine = $('.mtd__line'), mtdHalo = $('.mtd__halo'), mtdSteps = $$('.mtd__step');

  function pinned(sec) { return root.classList.contains('pin-on') && sec; }
  function pinCalc(sec) {
    const r = sec.getBoundingClientRect(), total = r.height - window.innerHeight;
    return total > 0 ? clamp(-r.top / total) : 0;
  }
  const E = [
    { el: maniSec, active: () => pinned(maniSec), calc: () => pinCalc(maniSec), apply(p) {
        const n = maniWords.length, on = root.classList.contains('pin-on');
        maniWords.forEach((w, i) => w.classList.toggle('on', !on || p * 1.15 * n > i));
        if (bg8) bg8.style.setProperty('--r', ((p - .5) * 24).toFixed(2) + 'deg');
      } },
    { el: $('#disciplinas'), active: () => pinned($('#disciplinas')), calc: () => pinCalc($('#disciplinas')), apply(p) { setActive(Math.min(7, Math.floor(p * 8))); } },
    { el: svcSec, active: () => pinned(svcSec) && mq1024.matches, calc: () => pinCalc(svcSec), apply(p) {
        const max = Math.max(0, svcTrack.scrollWidth - svcRail.clientWidth), x = -p * max, mid = svcRail.clientWidth / 2;
        svcTrack.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        if (svcBar) svcBar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
        svcCards.forEach((c) => {
          const d = clamp(((c.offsetLeft + c.offsetWidth / 2 + x) - mid) / mid, -1.2, 1.2);
          c.style.transform = 'rotateY(' + (-d * 10).toFixed(2) + 'deg) scale(' + (1 - Math.min(Math.abs(d), 1) * .05).toFixed(3) + ')';
        });
      } },
    { el: expSec, active: () => pinned(expSec), calc: () => pinCalc(expSec), apply(p) {
        const o = clamp(p / .6), e = 1 - Math.pow(1 - o, 3);
        expSec.style.setProperty('--o', e.toFixed(4));
        expSec.style.setProperty('--t', clamp((p - .55) / .25).toFixed(3));
      } },
    { el: mtdList, active: () => !!mtdList, calc() {
        const r = mtdList.getBoundingClientRect();
        return clamp((window.innerHeight * .62 - r.top) / r.height);
      }, apply(p) {
        if (mtdLine) { mtdLine.style.strokeDashoffset = (1 - p).toFixed(4); mtdHalo.style.strokeDashoffset = (1 - p).toFixed(4); }
        const lim = window.innerHeight * .62;
        mtdSteps.forEach((st) => { const n = st.querySelector('.mtd__node').getBoundingClientRect(); st.classList.toggle('is-lit', n.top + n.height / 2 < lim); });
      } },
    { el: document.body, active: () => true, calc: () => { const m = document.documentElement.scrollHeight - window.innerHeight; return m > 0 ? clamp(window.scrollY / m) : 0; }, apply(p) {
        const bar = $('.progress i'); if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
        if (miniNeedle) miniNeedle.style.transform = 'rotate(' + (p * 720).toFixed(1) + 'deg)';
      }, k: .2 }
  ];
  E.forEach((e) => { e.p = 0; e.t = 0; e.on = false; });

  let dirty = true, running = false;
  function tick() {
    if (dirty) { E.forEach((e) => { e.t = e.el ? (e.active() ? e.calc() : null) : null; }); dirty = false; }
    let moving = false;
    E.forEach((e) => {
      if (e.t === null) {
        if (e.on) { e.on = false; resetEntry(e); }
        return;
      }
      if (!e.on) { e.on = true; e.p = e.t; }
      const k = RM ? 1 : (e.k || .09);
      e.p = lerp(e.p, e.t, k);
      if (Math.abs(e.p - e.t) < .0004) e.p = e.t; else moving = true;
      e.apply(e.p);
    });
    if (moving || dirty) requestAnimationFrame(tick); else running = false;
  }
  function resetEntry(e) {
    if (e.el === svcSec && svcTrack) { svcTrack.style.transform = ''; svcCards.forEach((c) => { c.style.transform = ''; }); }
    if (e.el === maniSec) maniWords.forEach((w) => w.classList.add('on'));
    if (e.el === expSec) { expSec.style.removeProperty('--o'); expSec.style.removeProperty('--t'); }
    if (e.el === $('#disciplinas')) { setActive(0); }
  }
  function kick() { dirty = true; if (!running) { running = true; requestAnimationFrame(tick); } }

  /* Mini brújula fija */
  const mini = $('#mini');
  let miniNeedle = null;
  if (mini) {
    mini.innerHTML = '<svg viewBox="-30 -30 60 60" aria-hidden="true"><circle r="26" fill="none" stroke="#C9A24A" stroke-width=".6" stroke-dasharray="1 2.4"/><g stroke="#F3DE9E" stroke-width=".8"><line y1="-26" y2="-22"/><line y1="26" y2="22"/><line x1="-26" x2="-22"/><line x1="26" x2="22"/></g><g class="needle" id="miniNeedle"><path d="M0-20 3 0 0 5-3 0Z" fill="url(#gGold)"/><path d="M0 20 2.4 0 -2.4 0Z" fill="#8E6A22"/></g><circle r="2" fill="#F3DE9E"/></svg>';
    miniNeedle = $('#miniNeedle', mini);
  }

  /* Parallax de imágenes, nav y fricción de marquesinas */
  const parEls = $$('[data-par]');
  let lastY = window.scrollY, vel = 0, velRunning = false;
  const nav = $('#nav');
  const prinTracks = $$('.prin__track'), animsP = [];
  function getAnims() {
    if (animsP.length || !prinTracks.length || !prinTracks[0].getAnimations) return;
    prinTracks.forEach((t) => { const a = t.getAnimations()[0]; if (a) animsP.push(a); });
  }
  function velLoop() {
    vel *= .93;
    const rate = 1 + Math.min(Math.abs(vel) * .12, 7);
    getAnims();
    animsP.forEach((a) => { try { a.updatePlaybackRate(rate); } catch (e) { /* sin soporte */ } });
    if (rate > 1.02) requestAnimationFrame(velLoop); else { velRunning = false; animsP.forEach((a) => { try { a.updatePlaybackRate(1); } catch (e) { /* sin soporte */ } }); }
  }
  function scrollWork() {
    const y = window.scrollY, dy = y - lastY;
    if (nav) {
      nav.classList.toggle('is-solid', y > 40);
      if (!menu || !menu.classList.contains('is-open')) nav.classList.toggle('is-hide', y > 140 && dy > 4);
      if (dy < -4 || y < 140) nav.classList.remove('is-hide');
    }
    if (!RM) { vel = lerp(vel, dy, .4); if (!velRunning && Math.abs(vel) > 2) { velRunning = true; requestAnimationFrame(velLoop); } }
    lastY = y;
    if (!RM) parEls.forEach((el) => {
      const host = el.closest('section') || el.parentElement, r = host.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      const k = (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight / 2 + r.height / 2);
      el.style.setProperty('--py', (-k * parseFloat(el.dataset.par)).toFixed(2) + '%');
    });
    revealGeometry();
  }
  let sched = false;
  function onScroll() {
    kick();
    if (sched) return;
    sched = true;
    requestAnimationFrame(() => { sched = false; scrollWork(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', onScroll);
  onScroll();

  /* ---------------------------------------------------------------- Inclinación, foco de luz e imán */
  if (FINE && !RM) {
    $$('.tilt').forEach((el) => {
      const deg = parseFloat(el.dataset.tilt) || 6;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * deg * 2).toFixed(2) + 'deg) rotateX(' + (-y * deg * 2).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    $$('[data-mag]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - .5) * 16, y = ((e.clientY - r.top) / r.height - .5) * 16;
        el.style.transform = 'translate(' + clamp(x, -8, 8).toFixed(1) + 'px,' + clamp(y, -8, 8).toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }
  $$('[data-spot]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------------------------------------------------------- Cursor (solo ratón) */
  if (FINE && !RM) {
    const halo = document.createElement('div'), dot = document.createElement('div'), ring = document.createElement('div');
    halo.className = 'cur-halo'; dot.className = 'cur-dot'; ring.className = 'cur-ring';
    [halo, dot, ring].forEach((e) => { e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); });
    let mx = -100, my = -100, hx = -100, hy = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target;
      halo.classList.toggle('on', !!(t.closest && t.closest('.sec--dark, .hero, .mani, .disc, .exp, .gal, .uno, .foot, .prin')));
      ring.classList.toggle('hov', !!(t.closest && t.closest('a, button, summary, input, select, textarea')));
    }, { passive: true });
    (function c() {
      hx = lerp(hx, mx, .08); hy = lerp(hy, my, .08); rx = lerp(rx, mx, .2); ry = lerp(ry, my, .2);
      halo.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px,0)';
      ring.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      requestAnimationFrame(c);
    })();
  }

  /* ---------------------------------------------------------------- Galería + lightbox */
  const gal = [];
  $$('.gi').forEach((b) => {
    const im = b.querySelector('img');
    gal[+b.dataset.idx] = { src: im.getAttribute('src'), alt: im.getAttribute('alt'), cap: b.dataset.cap };
  });
  $$('.gal__track').forEach((tr) => {
    Array.from(tr.children).forEach((c) => {
      const cl = c.cloneNode(true);
      cl.setAttribute('aria-hidden', 'true'); cl.tabIndex = -1;
      tr.appendChild(cl);
    });
  });
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0;
  function lbShow(i) {
    cur = (i + gal.length) % gal.length;
    lbImg.src = gal[cur].src; lbImg.alt = gal[cur].alt; lbCap.textContent = gal[cur].cap;
  }
  if (lb) {
    $$('.gi').forEach((b) => b.addEventListener('click', () => {
      lbShow(+b.dataset.idx);
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    }));
    const close = () => { if (lb.close) lb.close(); else lb.removeAttribute('open'); };
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', () => lbShow(cur - 1));
    $('#lbNext').addEventListener('click', () => lbShow(cur + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') lbShow(cur - 1); if (e.key === 'ArrowRight') lbShow(cur + 1); });
  }

  /* ---------------------------------------------------------------- FAQ: una abierta a la vez */
  const faqs = $$('.faq');
  faqs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) faqs.forEach((o) => { if (o !== d) o.open = false; }); }));

  /* ---------------------------------------------------------------- Formulario → WhatsApp */
  const form = $('#form'), okMsg = $('#formOk');
  if (form) {
    const setErr = (id, msg) => {
      const f = document.getElementById(id), e = $('.err[data-for="' + id + '"]');
      if (e) e.textContent = msg;
      if (f) { f.parentElement.classList.toggle('bad', !!msg); f.setAttribute('aria-invalid', msg ? 'true' : 'false'); }
    };
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = form.nombre.value.trim(), inst = form.institucion.value.trim(), serv = form.servicio.value, msg = form.mensaje.value.trim();
      setErr('f-nombre', nombre ? '' : 'Escribe tu nombre para saludarte.');
      setErr('f-msg', msg ? '' : 'Cuéntame brevemente tu reto.');
      if (!nombre || !msg) return;
      const interes = serv === 'Aún no lo sé' ? 'Aún no sé qué servicio necesito' : 'Me interesa ' + serv;
      const texto = 'Hola Joel, soy ' + nombre + (inst ? ' de ' + inst : '') + '. ' + interes + '. ' + msg;
      if (okMsg) okMsg.textContent = 'Abriendo WhatsApp con tu mensaje listo…';
      const w = window.open(waUrl(texto), '_blank', 'noopener');
      if (!w) window.location.href = waUrl(texto);
    });
    ['f-nombre', 'f-msg'].forEach((id) => { const f = document.getElementById(id); f && f.addEventListener('input', () => setErr(id, '')); });
  }

  /* ---------------------------------------------------------------- WhatsApp flotante: cápsula y subir */
  const tip = $('#waTip');
  if (tip && WHATSAPP_NUMBER) {
    setTimeout(() => { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 6000); }, 5000);
  }
  const up = $('#toTop');
  if (up) up.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }));
})();
