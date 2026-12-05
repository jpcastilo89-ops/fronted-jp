/* =========================================================
   JAC Express Sabaneta — interacción (rev. 2 «Atelier»)
   Todo funciona sin animaciones; GSAP/Lenis solo suman.
   ========================================================= */
(function () {
  'use strict';
  var C = window.JAC_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var IMG = 'assets/img/';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var waUrl = function (msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); };
  var fmtPhone = function (n) { return n ? '+' + n.slice(0, 2) + ' ' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8) : ''; };

  /* ---------- Datos desde config.js ---------- */
  function bindWa(el) {
    if (!C.whatsapp) return;
    el.href = waUrl(el.getAttribute('data-wa')); el.target = '_blank'; el.rel = 'noopener';
  }
  $$('[data-wa]').forEach(bindWa);
  $$('[data-wa-label]').forEach(function (a) { if (C.whatsapp) a.textContent = fmtPhone(C.whatsapp); });
  $$('[data-cfg-horario]').forEach(function (el) { el.textContent = C.horario || 'Consúltalo por WhatsApp'; });
  $$('[data-cfg-address]').forEach(function (el) { if (C.direccion) el.textContent = C.direccion; else el.remove(); });
  $$('[data-cfg="zona"]').forEach(function (el) { if (C.zona) el.textContent = C.zona; });
  $$('[data-maps]').forEach(function (a) { if (C.mapsUrl) a.href = C.mapsUrl; });

  var modelos = C.modelos || [];
  var byId = {}; modelos.forEach(function (m, i) { byId[m.id] = m; m.i = i; });
  var qModel = function () { var m = byId[new URLSearchParams(location.search).get('m')]; return m || modelos[0]; };
  var full = function (m) { return 'JAC ' + m.nombre; };
  var short = function (m) { return m.nombre.replace(/^La /, '').replace(/ Pro$/, ''); };
  var specsHtml = function (m) { return m.specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join(''); };

  /* ---------- Scroll suave ---------- */
  var lenis = null;
  if (!reduce && window.Lenis && window.matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    if (hasGsap) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    else (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  var navH = function () { return $('#top').offsetHeight; };
  function scrollToEl(el) {
    if (!el) return;
    var off = el.id === 'inicio' ? 0 : -navH() + 1;
    if (lenis) lenis.scrollTo(el, { offset: off });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: reduce ? 'auto' : 'smooth' });
    if (el.id) history.replaceState(null, '', '#' + el.id);
  }

  /* ---------- Hero: carrusel ---------- */
  var hero = $('.hero');
  if (hero) (function () {
  var slides = $$('.slide'), dots = $$('[data-dots] button'), cur = 0, timer = null, paused = reduce;
  var DUR = 7000;
  function go(i) {
    if (i === cur) return;
    slides[cur].classList.remove('is-active'); dots[cur].setAttribute('aria-selected', 'false');
    cur = (i + slides.length) % slides.length;
    var img = $('img', slides[cur]); if (img.loading === 'lazy') img.loading = 'eager';
    slides[cur].classList.add('is-active'); dots[cur].setAttribute('aria-selected', 'true');
    restartRing(); schedule();
  }
  function restartRing() { var b = dots[cur]; b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; }
  function schedule() { clearTimeout(timer); if (!paused) timer = setTimeout(function () { go(cur + 1); }, DUR); }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
  var pauseBtn = $('[data-pause]');
  function setPaused(p) {
    paused = p; hero.classList.toggle('is-paused', p);
    pauseBtn.setAttribute('aria-label', p ? 'Reanudar el carrusel' : 'Pausar el carrusel');
    schedule();
  }
  if (pauseBtn) pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  if (reduce) setPaused(true); else schedule();
  // deslizar en móvil
  var sx = null;
  hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; });
  document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else schedule(); });
  })();

  /* ---------- Gama ---------- */
  var tabs = $('[data-tabs]'), rImg = $('[data-r-img]'), rIdx = 0;
  function renderRange(i, animate) {
    rIdx = (i + modelos.length) % modelos.length;
    var m = modelos[rIdx], c = m.colores[0];
    $$('button', tabs).forEach(function (b, k) { b.setAttribute('aria-selected', k === rIdx); b.tabIndex = k === rIdx ? 0 : -1; });
    $('[data-r-type]').textContent = m.tipo;
    $('[data-r-name]').textContent = full(m) + (m.apellido ? ' ' + m.apellido : '');
    $('[data-r-lema]').textContent = m.lema;
    $('[data-r-ghost]').textContent = short(m);
    $('[data-r-specs]').innerHTML = specsHtml(m);
    var cfg = $('[data-r-config]'); if (cfg) cfg.href = 'configurador.html?m=' + m.id;
    var wa = $('[data-r-wa]'); wa.setAttribute('data-wa', 'Hola JAC Express Sabaneta, quiero información del ' + full(m) + '.'); bindWa(wa);
    var src = IMG + 'cars/' + c[1] + '-1400.webp', alt = full(m) + ' color ' + c[0];
    if (!animate || reduce) { rImg.src = src; rImg.alt = alt; return; }
    var pre = new Image(); pre.src = src;
    rImg.classList.add('is-out');
    setTimeout(function () {
      var swap = function () {
        rImg.src = src; rImg.alt = alt;
        rImg.classList.remove('is-out'); rImg.classList.add('is-in');
        requestAnimationFrame(function () { requestAnimationFrame(function () { rImg.classList.remove('is-in'); }); });
      };
      if (pre.complete) swap(); else pre.onload = pre.onerror = swap;
    }, 380);
  }
  if (tabs && modelos.length) {
    tabs.innerHTML = modelos.map(function (m) { return '<button type="button" role="tab">' + esc(m.nombre) + '</button>'; }).join('');
    tabs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) renderRange($$('button', tabs).indexOf(b), true); });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      renderRange(rIdx + (e.key === 'ArrowRight' ? 1 : -1), true); $$('button', tabs)[rIdx].focus();
    });
    $('[data-r-prev]').addEventListener('click', function () { renderRange(rIdx - 1, true); });
    $('[data-r-next]').addEventListener('click', function () { renderRange(rIdx + 1, true); });
    var stage = $('[data-stage]'), tx = null;
    stage.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) renderRange(rIdx + (dx < 0 ? 1 : -1), true); tx = null; });
    renderRange(qModel().i, false);
  }
  // «Descubrir» desde el hero
  $$('[data-show]').forEach(function (a) {
    a.addEventListener('click', function () { var m = byId[a.getAttribute('data-show')]; if (m) renderRange(m.i, false); });
  });

  /* ---------- Configurador ---------- */
  var board = { m: qModel(), c: 0 };
  var bModels = $('[data-b-models]'), bColors = $('[data-b-colors]'), bImg = $('[data-b-img]'), bForm = $('[data-b-form]'), bPrev = $('[data-b-preview]');
  function boardMsg() {
    var f = new FormData(bForm);
    var nombre = String(f.get('nombre') || '').trim();
    var m = board.m, col = m.colores[board.c][0];
    return 'Hola JAC Express Sabaneta' + (nombre ? ', soy ' + nombre : '') + '. Me interesa el ' + full(m) + ' color ' + col +
      '. Me gustaría tenerlo ' + f.get('cuando') + ' y pagarlo ' + f.get('pago') + '. ¿Me pueden asesorar?';
  }
  function renderPreview() { if (bPrev) bPrev.textContent = boardMsg(); }
  var bStage = bImg ? bImg.parentNode : null, paintTok = 0, bSweep = null;
  if (bStage) { bSweep = document.createElement('span'); bSweep.className = 'config__sweep'; bSweep.setAttribute('aria-hidden', 'true'); bStage.appendChild(bSweep); }
  // Cambio de color: la imagen nueva se revela de izquierda a derecha sobre la anterior, con un brillo que la acompaña
  function paintColor(src, alt) {
    var tok = ++paintTok;
    $$('.config__next', bStage).forEach(function (n) { n.remove(); }); bImg.classList.remove('is-under');
    var next = new Image(); next.className = 'config__next'; next.alt = ''; next.setAttribute('aria-hidden', 'true');
    next.onload = next.onerror = function () {
      if (tok !== paintTok) return;
      bStage.appendChild(next);
      next.offsetWidth; next.classList.add('is-paint');
      bSweep.classList.remove('is-on'); bSweep.offsetWidth; bSweep.classList.add('is-on');
      bImg.classList.add('is-under');
      setTimeout(function () {
        if (tok !== paintTok) return;
        bImg.onload = null; bImg.src = src; bImg.alt = alt;
        var done = function () { bImg.classList.add('no-t'); bImg.classList.remove('is-under'); next.remove(); bImg.offsetWidth; bImg.classList.remove('no-t'); };
        if (bImg.complete) done(); else bImg.onload = done;
      }, 1000);
    };
    next.src = src;
  }
  function renderBoard(animate) {
    var m = board.m;
    $$('button', bModels).forEach(function (b, k) { var on = k === m.i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    bColors.innerHTML = m.colores.map(function (c, i) {
      return '<button type="button" class="swatch" role="radio" aria-checked="' + (i === board.c) + '" tabindex="' + (i === board.c ? 0 : -1) + '" aria-label="' + esc(c[0]) + '" title="' + esc(c[0]) + '" style="--c:' + c[2] + '" data-i="' + i + '"></button>';
    }).join('');
    $('[data-b-colorname]').textContent = m.colores[board.c][0];
    $('[data-b-name]').textContent = full(m);
    var c = m.colores[board.c], src = IMG + 'cars/' + c[1] + '-1400.webp', alt = full(m) + ' color ' + c[0];
    if (bStage) bStage.style.setProperty('--tint', c[2]);
    if (!animate || reduce) { bImg.src = src; bImg.alt = alt; }
    else if (animate === 'color') paintColor(src, alt);
    else {
      var pre = new Image(); pre.src = src; bImg.classList.add('is-swap');
      setTimeout(function () { var d = function () { bImg.src = src; bImg.alt = alt; requestAnimationFrame(function () { bImg.classList.remove('is-swap'); }); }; if (pre.complete) d(); else pre.onload = pre.onerror = d; }, 300);
    }
    renderPreview();
  }
  function pickModel(id, animate) { var m = byId[id]; if (!m || m === board.m) return; board.m = m; board.c = 0; renderBoard(animate !== false); }
  if (bModels && modelos.length) {
    bModels.innerHTML = modelos.map(function (m) { return '<button type="button" role="tab">' + esc(m.nombre) + '</button>'; }).join('');
    bModels.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) pickModel(modelos[$$('button', bModels).indexOf(b)].id); });
    bModels.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = (board.m.i + (e.key === 'ArrowRight' ? 1 : -1) + modelos.length) % modelos.length;
      pickModel(modelos[i].id); $$('button', bModels)[i].focus();
    });
    bColors.addEventListener('click', function (e) { var b = e.target.closest('.swatch'); if (!b) return; board.c = +b.getAttribute('data-i'); renderBoard('color'); $$('.swatch', bColors)[board.c].focus(); });
    bColors.addEventListener('keydown', function (e) {
      var k = e.key; if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].indexOf(k) < 0) return;
      e.preventDefault(); var n = board.m.colores.length;
      board.c = (board.c + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1) + n) % n; renderBoard('color'); $$('.swatch', bColors)[board.c].focus();
    });
    bForm.addEventListener('input', renderPreview); bForm.addEventListener('change', renderPreview);
    bForm.addEventListener('submit', function (e) { e.preventDefault(); window.open(waUrl(boardMsg()), '_blank', 'noopener'); });
    renderBoard(false);
  }

  /* ---------- Menú móvil ---------- */
  var menu = $('[data-menu]'), mBtn = $('[data-menu-toggle]');
  function openMenu() { menu.hidden = false; mBtn.setAttribute('aria-expanded', 'true'); $('span', mBtn).textContent = 'Cerrar'; document.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); var a = $('a', menu); if (a) a.focus(); }
  function closeMenu(noFocus) { if (menu.hidden) return; menu.hidden = true; mBtn.setAttribute('aria-expanded', 'false'); $('span', mBtn).textContent = 'Menú'; document.body.style.overflow = ''; if (lenis) lenis.start(); if (!noFocus) mBtn.focus(); }
  mBtn.addEventListener('click', function () { menu.hidden ? openMenu() : closeMenu(); });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); closeMenu(true); scrollToEl($(a.getAttribute('href')));
  });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') closeMenu();
    if (e.key === 'Tab') {
      var f = $$('a[href]', menu); f.unshift(mBtn);
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener('resize', function () { if (window.innerWidth > 1100) closeMenu(true); });

  // Anclas
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.closest('[data-menu]') || a.hasAttribute('data-r-config')) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var t = $(id); if (!t) return; e.preventDefault(); scrollToEl(t);
  });

  /* ---------- Transición entre páginas ---------- */
  var curtain = $('.curtain');
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]'); if (!a || !curtain || reduce) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.hash && url.pathname === location.pathname) return;
    if (!/(\.html|\/)$/.test(url.pathname)) return;
    e.preventDefault(); closeMenu(true);
    curtain.classList.add('is-in');
    setTimeout(function () { location.href = url.href; }, 520);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && curtain) curtain.classList.remove('is-in'); });

  /* ---------- Mapa diferido ---------- */
  var mapBtn = $('[data-map-load]');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var box = $('[data-map]'); if (!C.mapsEmbed || box.querySelector('iframe')) return;
    var f = document.createElement('iframe'); f.src = C.mapsEmbed; f.loading = 'lazy'; f.title = 'Mapa de JAC Express Sabaneta en Carora'; f.referrerPolicy = 'no-referrer-when-downgrade';
    box.appendChild(f); mapBtn.remove();
  });

  /* ---------- Clima de Carora (Open-Meteo) ---------- */
  var WMO = { 0: 'despejado', 1: 'casi despejado', 2: 'parcialmente nublado', 3: 'nublado', 45: 'neblina', 48: 'neblina', 51: 'llovizna', 53: 'llovizna', 55: 'llovizna', 61: 'lluvia ligera', 63: 'lluvia', 65: 'lluvia fuerte', 80: 'chubascos', 81: 'chubascos', 82: 'chubascos', 95: 'tormenta', 96: 'tormenta', 99: 'tormenta' };
  if (C.coords && window.fetch) {
    var ctrl = window.AbortController ? new AbortController() : null;
    setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + C.coords.lat + '&longitude=' + C.coords.lon + '&current=temperature_2m,weather_code&timezone=America%2FCaracas', ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (!d.current || typeof d.current.temperature_2m !== 'number') return;
        $$('[data-temp]').forEach(function (el) { el.textContent = Math.round(d.current.temperature_2m); });
        $$('[data-weather-text]').forEach(function (el) { el.textContent = WMO[d.current.weather_code] ? '· ' + WMO[d.current.weather_code] : ''; });
        $$('[data-weather]').forEach(function (el) { el.hidden = false; });
      }).catch(function () {});
  }

  /* ---------- Animaciones ---------- */
  var reveals = $$('.reveal, .reveal-line');
  if (!hasGsap) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (!en.isIntersecting) return; var el = en.target; el.style.transition = 'opacity 1s, transform 1s'; el.style.opacity = 1; el.style.transform = 'none'; io.unobserve(el); }); }, { threshold: .15 });
      reveals.forEach(function (el) { io.observe(el); });
    } else reveals.forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // Líneas del titular, una tras otra
  $$('.display').forEach(function (h) {
    var ls = $$('.reveal-line', h); if (!ls.length) return;
    gsap.to(ls, { opacity: 1, y: 0, duration: 1.3, stagger: .14, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 82%' } });
  });
  $$('.reveal').forEach(function (el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  $$('.title, .eyebrow').forEach(function (el) {
    if (el.closest('.hero, .phead')) return;
    gsap.from(el, { opacity: 0, y: 22, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  // Escena a sangre: la foto entra con una cortina y paralaje suave
  $$('[data-parallax]').forEach(function (el) {
    gsap.fromTo(el, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  var has = function (sel) { return !!$(sel); };
  if (has('.scene')) gsap.from('.scene__txt > *', { opacity: 0, y: 30, duration: 1.2, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.scene', start: 'top 45%' } });
  if (has('.care')) {
  gsap.fromTo('.care__media img', { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.care', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.care__media', { clipPath: 'inset(12% 0 12% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'none', scrollTrigger: { trigger: '.care', start: 'top bottom', end: 'top 30%', scrub: true } });
  }
  if (has('.range__stage')) {
  gsap.from('.range__car', { opacity: 0, x: 80, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '.range__stage', start: 'top 80%' }, clearProps: 'transform,opacity' });
  gsap.from('.range__ghost', { opacity: 0, letterSpacing: '.2em', duration: 1.8, ease: 'power3.out', scrollTrigger: { trigger: '.range__stage', start: 'top 80%' }, clearProps: 'letterSpacing,opacity' });
  }
  // Cabecera de página: la foto se aleja al bajar
  if (has('.phead')) gsap.to('.phead__media img', { yPercent: 12, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '.phead', start: 'top top', end: 'bottom top', scrub: true } });
  // Tarjetas del inicio y bloque «siguiente»
  $$('.next').forEach(function (el) { gsap.from($('.next__media img', el), { scale: 1.15, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: true } }); });
  // Salida del hero
  if (has('.hero')) gsap.to('.hero__slides', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  setTimeout(function () { reveals.forEach(function (el) { if (getComputedStyle(el).opacity === '0' && el.getBoundingClientRect().top < innerHeight * .9) { el.style.opacity = 1; el.style.transform = 'none'; } }); }, 4000);
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
