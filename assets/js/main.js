/* =========================================================
   JAC Express Sabaneta — interacción
   Todo funciona sin animaciones; GSAP/Lenis solo suman.
   ========================================================= */
(function () {
  'use strict';
  var C = window.JAC_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.matchMedia('(max-width: 640px)').matches; };
  var hasGsap = !!(window.gsap && window.ScrollTrigger) && !reduce;
  var IMG = 'assets/img/';

  var waUrl = function (msg) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(msg); };
  var fmtPhone = function (n) { // 584245951236 -> +58 424 595 1236
    return n ? '+' + n.slice(0, 2) + ' ' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8) : '';
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- 1. Datos desde config.js ---------- */
  function bindWa(root) {
    $$('[data-wa]', root).forEach(function (a) {
      if (!C.whatsapp) return;
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank'; a.rel = 'noopener';
    });
  }
  bindWa();
  $$('[data-wa-label]').forEach(function (a) { if (C.whatsapp) a.textContent = fmtPhone(C.whatsapp); });
  $$('[data-cfg-horario]').forEach(function (el) { el.textContent = C.horario || 'Información próximamente'; });
  $$('[data-cfg-address]').forEach(function (el) { if (C.direccion) el.textContent = C.direccion; else el.remove(); });
  $$('[data-cfg="zona"]').forEach(function (el) { if (C.zona) el.textContent = C.zona; });
  $$('[data-maps]').forEach(function (a) { if (C.mapsUrl) a.href = C.mapsUrl; });

  var modelos = C.modelos || [];
  var byId = {}; modelos.forEach(function (m) { byId[m.id] = m; });
  var full = function (m) { return 'JAC ' + m.nombre; };

  /* ---------- 2. Fichas de la gama ---------- */
  var track = $('[data-track]');
  if (track && modelos.length) {
    track.innerHTML = modelos.map(function (m, i) {
      var c = m.colores[0];
      var specs = m.specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('');
      var big = m.nombre.replace(/^La /, '').replace(/ Pro$/, '');
      return '<article class="car" data-usos="' + m.usos.join(' ') + '" data-id="' + m.id + '" aria-label="' + esc(full(m)) + '">' +
        '<div class="car__bg"><img src="' + IMG + 'scenes/' + m.escena + '-960.webp" width="960" height="540" alt="" loading="lazy"></div>' +
        '<div class="car__top mono"><span><b>' + String(i + 1).padStart(2, '0') + '</b> / ' + String(modelos.length).padStart(2, '0') + '</span><span>' + esc(m.tipo) + '</span></div>' +
        '<p class="car__name" aria-hidden="true">' + esc(big) + '</p>' +
        '<img class="car__img" src="' + IMG + 'cars/' + c[1] + '-1400.webp" srcset="' + IMG + 'cars/' + c[1] + '-720.webp 720w, ' + IMG + 'cars/' + c[1] + '-1400.webp 1400w" sizes="(max-width:640px) 90vw, 60vw" alt="' + esc(full(m)) + ' color ' + esc(c[0]) + '" loading="lazy">' +
        '<div class="car__foot">' +
          '<h3 class="car__title">' + esc(full(m)) + (m.apellido ? ' <span class="muted">' + esc(m.apellido) + '</span>' : '') + '<small>' + esc(m.lema) + '</small></h3>' +
          '<dl class="car__specs">' + specs + '</dl>' +
          '<div class="car__cta"><button class="btn btn--ember btn--sm" type="button" data-pick="' + m.id + '">Arrancar con este <span class="btn__arrow" aria-hidden="true">→</span></button>' +
          '<a class="btn btn--line btn--sm" data-wa="Hola JAC Express Sabaneta, quiero información del ' + esc(full(m)) + '." href="#">WhatsApp</a></div>' +
        '</div></article>';
    }).join('');
    bindWa(track);
  }

  // Filtros por uso
  var chips = $$('.filters .chip');
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      chips.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      var first = null;
      $$('.car', track).forEach(function (card) {
        var ok = f === 'todos' || card.getAttribute('data-usos').indexOf(f) > -1;
        card.classList.toggle('is-dim', !ok);
        if (ok && !first) first = card;
      });
      if (first) goToCard(first);
    });
  });

  /* ---------- 3. Tablero Compra Directa ---------- */
  var board = { m: modelos[0], c: 0 };
  var bModels = $('[data-b-models]'), bColors = $('[data-b-colors]'), bImg = $('[data-b-img]');
  var bForm = $('[data-b-form]'), bPrev = $('[data-b-preview]');

  function boardMsg() {
    var f = bForm ? new FormData(bForm) : null;
    var nombre = f ? String(f.get('nombre') || '').trim() : '';
    var cuando = f ? f.get('cuando') : 'este mes';
    var m = board.m, col = m.colores[board.c][0];
    return 'Hola JAC Express Sabaneta' + (nombre ? ', soy ' + nombre : '') + '. Quiero arrancar con $' + (C.cuotaArranque || 999) +
      ' en el ' + full(m) + ' color ' + col + ' por Compra Directa. Me gustaría empezar ' + cuando + '. ¿Me confirman los montos de las cuotas?';
  }
  function renderPreview() { if (bPrev) bPrev.textContent = boardMsg(); }

  function renderBoard(swapImg) {
    var m = board.m; if (!m) return;
    $('[data-b-type]').textContent = m.tipo;
    $('[data-b-ghost]').textContent = m.nombre.replace(/^La /, '');
    $('[data-b-name]').textContent = full(m);
    $$('button', bModels).forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-id') === m.id); b.tabIndex = b.getAttribute('data-id') === m.id ? 0 : -1; });
    bColors.innerHTML = m.colores.map(function (c, i) {
      return '<button type="button" class="swatch" role="radio" aria-checked="' + (i === board.c) + '" tabindex="' + (i === board.c ? 0 : -1) + '" aria-label="' + esc(c[0]) + '" title="' + esc(c[0]) + '" style="--c:' + c[2] + '" data-i="' + i + '"></button>';
    }).join('');
    $('[data-b-colorname]').textContent = m.colores[board.c][0];
    $('[data-b-specs]').innerHTML = m.specs.map(function (s) { return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('');
    setImg(swapImg);
    renderPreview();
  }
  function setImg(animate) {
    var c = board.m.colores[board.c];
    var src = IMG + 'cars/' + c[1] + '-1400.webp';
    var alt = full(board.m) + ' color ' + c[0];
    if (!animate || reduce) { bImg.src = src; bImg.alt = alt; return; }
    var pre = new Image(); pre.src = src;
    bImg.classList.add('is-swap');
    var done = function () { bImg.src = src; bImg.alt = alt; requestAnimationFrame(function () { bImg.classList.remove('is-swap'); }); };
    setTimeout(function () { if (pre.complete) done(); else { pre.onload = pre.onerror = done; } }, 220);
  }
  if (bModels && modelos.length) {
    bModels.innerHTML = modelos.map(function (m) { return '<button type="button" role="tab" data-id="' + m.id + '">' + esc(m.nombre) + '</button>'; }).join('');
    bModels.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      pickModel(b.getAttribute('data-id'));
    });
    bModels.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var i = modelos.indexOf(board.m) + (e.key === 'ArrowRight' ? 1 : -1);
      i = (i + modelos.length) % modelos.length;
      pickModel(modelos[i].id); $$('button', bModels)[i].focus();
    });
    bColors.addEventListener('click', function (e) {
      var b = e.target.closest('.swatch'); if (!b) return;
      board.c = +b.getAttribute('data-i'); renderBoard(true);
      $$('.swatch', bColors)[board.c].focus();
    });
    bColors.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      var n = board.m.colores.length;
      board.c = (board.c + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + n) % n;
      renderBoard(true); $$('.swatch', bColors)[board.c].focus();
    });
    renderBoard(false);
  }
  function pickModel(id) {
    if (!byId[id] || board.m === byId[id]) return;
    board.m = byId[id]; board.c = 0; renderBoard(true);
  }
  if (bForm) {
    bForm.addEventListener('input', renderPreview);
    bForm.addEventListener('change', renderPreview);
    bForm.addEventListener('submit', function (e) {
      e.preventDefault();
      window.open(waUrl(boardMsg()), '_blank', 'noopener');
    });
  }
  // «Arrancar con este» desde la gama
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]'); if (!b) return;
    var id = b.getAttribute('data-pick');
    if (byId[id] && board.m !== byId[id]) { board.m = byId[id]; board.c = 0; renderBoard(false); }
    scrollToEl($('#compra-directa'));
  });

  /* ---------- 4. Odómetros ---------- */
  function buildOdo(el) {
    var val = el.getAttribute('data-odo');
    var sep = el.hasAttribute('data-sep');
    var str = sep ? Number(val).toLocaleString('es-VE').replace(/,/g, '.') : val;
    el.setAttribute('aria-label', str);
    el.innerHTML = str.split('').map(function (ch) {
      if (!/\d/.test(ch)) return '<span class="odo__sep" aria-hidden="true">' + ch + '</span>';
      var col = '';
      for (var k = 0; k <= 9; k++) col += '<span>' + k + '</span>';
      return '<span class="odo__col" aria-hidden="true" data-d="' + ch + '">' + col + '</span>';
    }).join('');
  }
  function runOdo(el, delay) {
    $$('.odo__col', el).forEach(function (col, i, all) {
      var d = +col.getAttribute('data-d');
      var t = 'translateY(' + (-d * 10) + '%)';
      if (hasGsap) {
        gsap.fromTo(col, { yPercent: 0 }, { yPercent: -d * 10, duration: 1.6 + (all.length - i) * 0.18, delay: delay || 0, ease: 'power4.out' });
      } else col.style.transform = t;
    });
  }
  var odos = $$('[data-odo]');
  if (!reduce) odos.forEach(buildOdo);

  /* ---------- 5. Palabras que se encienden ---------- */
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); out.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          if (n.tagName === 'EM') { n.classList.add('w'); out.push(n); } else walk(n);
        }
      });
    })(el);
    return out;
  }
  var wordSets = reduce ? [] : $$('[data-words]').map(function (el) { return { el: el, words: splitWords(el) }; });

  /* ---------- 6. Mapa diferido ---------- */
  var mapBtn = $('[data-map-load]');
  function loadMap() {
    var box = $('[data-map]'); if (!box || box.querySelector('iframe') || !C.mapsEmbed) return;
    var f = document.createElement('iframe');
    f.src = C.mapsEmbed; f.loading = 'lazy'; f.title = 'Mapa de JAC Express Sabaneta en Carora'; f.referrerPolicy = 'no-referrer-when-downgrade';
    box.appendChild(f); if (mapBtn) mapBtn.remove();
  }
  if (mapBtn) mapBtn.addEventListener('click', loadMap);

  /* ---------- 7. Clima en vivo (Open-Meteo, sin clave) ---------- */
  var WMO = { 0: 'Despejado', 1: 'Casi despejado', 2: 'Parcialmente nublado', 3: 'Nublado', 45: 'Neblina', 48: 'Neblina', 51: 'Llovizna', 53: 'Llovizna', 55: 'Llovizna', 61: 'Lluvia ligera', 63: 'Lluvia', 65: 'Lluvia fuerte', 80: 'Chubascos', 81: 'Chubascos', 82: 'Chubascos fuertes', 95: 'Tormenta', 96: 'Tormenta', 99: 'Tormenta' };
  if (C.coords && window.fetch) {
    var ctrl = window.AbortController ? new AbortController() : null;
    setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
    fetch('https://api.open-meteo.com/v1/forecast?latitude=' + C.coords.lat + '&longitude=' + C.coords.lon + '&current=temperature_2m,weather_code&timezone=America%2FCaracas', ctrl ? { signal: ctrl.signal } : {})
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (d) {
        if (!d.current || typeof d.current.temperature_2m !== 'number') return;
        $$('[data-temp]').forEach(function (el) { el.textContent = Math.round(d.current.temperature_2m); });
        $$('[data-weather-text]').forEach(function (el) { el.textContent = (WMO[d.current.weather_code] || '') + ' · en vivo'; });
        $$('[data-weather]').forEach(function (el) { el.hidden = false; });
      }).catch(function () { /* el widget queda oculto */ });
  }

  /* ---------- 8. Menú-tablero ---------- */
  var dock = $('[data-dock]'), toggle = $('[data-dock-toggle]'), panel = $('[data-panel]');
  var lastFocus = null;
  function openPanel() {
    lastFocus = document.activeElement;
    panel.hidden = false; dock.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true'); $('.dock__label').textContent = 'Cerrar';
    if (lenis) lenis.stop();
    var first = $('.panel__nav a', panel); if (first) first.focus();
    if (hasGsap) gsap.fromTo('.panel__inner', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: 'power3.out' });
  }
  function closePanel(noFocus) {
    if (panel.hidden) return;
    panel.hidden = true; dock.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false'); $('.dock__label').textContent = 'Menú';
    if (lenis) lenis.start();
    if (!noFocus && lastFocus) lastFocus.focus();
  }
  if (toggle && panel) {
    toggle.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
    panel.addEventListener('click', function (e) {
      if (e.target === panel) { closePanel(); return; }
      var c = e.target.closest('[data-close]'); if (!c) return;
      var href = c.getAttribute('href');
      closePanel(true);
      if (href && href.charAt(0) === '#') { e.preventDefault(); scrollToEl($(href)); }
    });
    document.addEventListener('keydown', function (e) {
      if (panel.hidden) return;
      if (e.key === 'Escape') { closePanel(); return; }
      if (e.key === 'Tab') { // trampa de foco: panel + botón del dock
        var f = $$('a[href],button:not([disabled]),input', panel).filter(function (x) { return x.offsetParent !== null; });
        f.push(toggle);
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* ---------- 9. Scroll suave y anclas ---------- */
  var lenis = null;
  if (!reduce && window.Lenis && !isMobile()) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }
  function scrollToEl(el) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (el.id) history.replaceState(null, '', '#' + el.id);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.closest('[data-panel]')) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var t = $(id); if (!t) return;
    e.preventDefault(); scrollToEl(t);
  });

  /* ---------- 10. Barra superior + odómetro de scroll ---------- */
  var top = $('#top'), km = $('[data-km]'), lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(1, y / max) : 0;
    if (km) km.textContent = (p * 150).toFixed(1).padStart(5, '0');
    top.classList.toggle('is-scrolled', y > 40);
    top.classList.toggle('is-hidden', y > innerHeight * .8 && y > lastY + 2);
    if (y < lastY - 2) top.classList.remove('is-hidden');
    lastY = y; ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- 11. Gama: progreso, arrastre y desplazamiento ---------- */
  var pin = $('.range__pin'), count = $('[data-range-count]'), bar = $('[data-range-bar]');
  var cards = $$('.car', track), hTween = null;
  function setProgress(p) {
    var n = cards.length || 1;
    var idx = Math.min(n - 1, Math.round(p * (n - 1)));
    if (count) count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
    if (bar) bar.style.width = (100 / n + p * (100 - 100 / n)) + '%';
  }
  function goToCard(card) {
    var i = cards.indexOf(card);
    if (hTween && hTween.scrollTrigger) {
      var st = hTween.scrollTrigger;
      var target = st.start + (st.end - st.start) * (i / Math.max(1, cards.length - 1));
      if (lenis) lenis.scrollTo(target); else window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    } else if (pin) {
      pin.scrollTo({ left: card.offsetLeft - (pin.clientWidth - card.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  if (pin) {
    pin.addEventListener('scroll', function () {
      var max = pin.scrollWidth - pin.clientWidth;
      setProgress(max > 0 ? pin.scrollLeft / max : 0);
    }, { passive: true });
  }
  setProgress(0);

  /* ---------- 12. Animaciones ---------- */
  var revealEls = $$('.reveal-up');
  function showAll() {
    revealEls.forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
    wordSets.forEach(function (s) { s.words.forEach(function (w) { w.classList.add('on'); }); });
    $$('.stat').forEach(function (s) { s.classList.add('in'); });
    var b = $('#compra-directa'); if (b) b.classList.add('in');
    odos.forEach(function (o) { runOdo(o, 0); });
  }

  if (!hasGsap) {
    // Sin GSAP: IntersectionObserver sencillo
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (ents) {
        ents.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          el.style.transition = 'opacity .8s, transform .8s'; el.style.opacity = 1; el.style.transform = 'none';
          if (el.matches('[data-odo]')) runOdo(el, 0);
          if (el.matches('.stat')) el.classList.add('in');
          if (el.matches('[data-words]')) $$('.w', el).forEach(function (w) { w.classList.add('on'); });
          if (el.id === 'compra-directa') el.classList.add('in');
          io.unobserve(el);
        });
      }, { threshold: .2 });
      revealEls.concat(odos, $$('.stat'), $$('[data-words]'), [$('#compra-directa')]).forEach(function (el) { if (el) io.observe(el); });
    } else showAll();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  var mm = gsap.matchMedia();

  // Hero: entrada
  var heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  var heroWord = $('[data-split]');
  if (heroWord) {
    var letters = heroWord.textContent.split('');
    heroWord.setAttribute('aria-label', heroWord.textContent);
    heroWord.innerHTML = letters.map(function (l) { return '<span class="ch" aria-hidden="true" style="display:inline-block">' + l + '</span>'; }).join('');
    heroTl.from('.hero__img', { scale: 1.18, duration: 2.4, ease: 'power2.out' }, 0)
      .from($$('.ch', heroWord), { yPercent: 110, duration: 1.3, stagger: .045 }, .15)
      .from('.hero__title .line--2', { yPercent: 100, opacity: 0, duration: 1.1 }, .5)
      .to(revealEls.filter(function (el) { return el.closest('.hero'); }), { opacity: 1, y: 0, duration: 1, stagger: .1 }, .55)
      .from('.hero__ruler i', { scaleY: 0, transformOrigin: 'bottom', stagger: .04, duration: .6 }, .8);
    var heroOdo = $('.hero [data-odo]');
    if (heroOdo) runOdo(heroOdo, .7);
  }
  // Hero: al hacer scroll la foto se aleja y el título sube
  gsap.to('.hero__img', { yPercent: 12, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: '40% top', end: 'bottom top', scrub: true } });

  // Reveals genéricos (fuera del hero)
  revealEls.filter(function (el) { return !el.closest('.hero'); }).forEach(function (el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('.kicker, .h2, .visit__title, .care__list li, .land__list li, .route__stop, .info > div').forEach(function (el) {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  // Palabras que se encienden al leer
  wordSets.forEach(function (s) {
    ScrollTrigger.create({
      trigger: s.el, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: function (st) {
        var n = Math.round(st.progress * s.words.length);
        s.words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      }
    });
  });

  // Cifras
  $$('.stat').forEach(function (st, i) {
    ScrollTrigger.create({ trigger: st, start: 'top 85%', once: true, onEnter: function () {
      st.classList.add('in');
      var o = $('[data-odo]', st); if (o) runOdo(o, i * .1);
    } });
  });

  // Tablero: barras de meses
  ScrollTrigger.create({ trigger: '#compra-directa', start: 'top 60%', once: true, onEnter: function () {
    $('#compra-directa').classList.add('in');
    gsap.from('.months i', { scaleX: 0, stagger: .12, duration: .6, ease: 'power2.out' });
  } });
  gsap.from('.dash__car, .dash__route', { y: 60, opacity: 0, stagger: .12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.dash', start: 'top 85%' } });

  // Paralaje
  $$('[data-parallax]').forEach(function (el) {
    gsap.fromTo(el, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.care__fig img', { scale: 1.25 }, { scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.care', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.foot__big', { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // Gama: galería horizontal fijada (solo escritorio)
  mm.add('(min-width: 641px)', function () {
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    hTween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: '.range', start: 'top top', end: function () { return '+=' + dist(); },
        pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: function (st) { setProgress(st.progress); }
      }
    });
    cards.forEach(function (card) {
      var img = $('.car__img', card), name = $('.car__name', card);
      gsap.fromTo(img, { xPercent: 9 }, { xPercent: -9, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
      gsap.fromTo(name, { xPercent: 6 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
    });
    return function () { hTween = null; gsap.set(track, { x: 0 }); };
  });

  // Seguridad: si algo quedó oculto, mostrarlo
  setTimeout(function () { revealEls.forEach(function (el) { if (getComputedStyle(el).opacity === '0' && el.getBoundingClientRect().top < innerHeight) { el.style.opacity = 1; el.style.transform = 'none'; } }); }, 3500);
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
