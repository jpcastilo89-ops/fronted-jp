/* Club Torres · plano de la casa, brújula y titulares */
(() => {
  const C = window.CLUB || {};
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waURL = (t) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;

  /* ---------- Plano interactivo ---------- */
  const plano = document.querySelector('.plano');
  if (plano && C.espacios) {
    const orden = Object.keys(C.espacios);
    const zonas = [...plano.querySelectorAll('.plano__zona')];
    const tabs = [...plano.querySelectorAll('[role="tab"]')];
    const ficha = plano.querySelector('.ficha');
    const foto = ficha.querySelector('.ficha__foto');
    const img = foto.querySelector('img');
    const q = (s) => ficha.querySelector(s);
    const cta = q('.ficha__cta');
    let actual = 'patio';

    const elegir = (id, foco) => {
      const e = C.espacios[id];
      if (!e) return;
      const cambiar = () => {
        q('.ficha__num').textContent = `${String(orden.indexOf(id) + 1).padStart(2, '0')} / ${String(orden.length).padStart(2, '0')}`;
        q('.ficha__nombre').textContent = e.nombre;
        q('.ficha__texto').textContent = e.texto;
        q('.ficha__ideal').textContent = e.ideal;
        q('.ficha__datos div:last-child dd').textContent = e.capacidad || 'Por confirmar';
        q('.ficha__cta-txt').textContent = `Consultar fecha en ${e.nombre}`;
        cta.href = waURL(`Hola, Club Torres. Me gustaría consultar disponibilidad en ${e.nombre} para un evento. Lo vi en la web del club.`);
        foto.classList.toggle('is-vacia', !e.foto);
        if (e.foto) img.src = e.foto;
        ficha.classList.remove('is-saliendo');
      };
      zonas.forEach((z) => z.classList.toggle('is-activa', z.dataset.zona === id));
      tabs.forEach((t) => { const on = t.dataset.zona === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && foco) t.focus(); });
      if (id === actual && ficha.dataset.listo) return;
      actual = id;
      ficha.dataset.listo = '1';
      if (reduce) return cambiar();
      ficha.classList.add('is-saliendo');
      setTimeout(cambiar, 260);
    };

    zonas.forEach((z) => {
      z.addEventListener('click', () => elegir(z.dataset.zona));
      z.addEventListener('mouseenter', () => plano.classList.add('is-sobre') || z.classList.add('is-sobre'));
      z.addEventListener('mouseleave', () => { plano.classList.remove('is-sobre'); z.classList.remove('is-sobre'); });
    });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elegir(t.dataset.zona));
      t.addEventListener('keydown', (ev) => {
        const d = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        ev.preventDefault();
        elegir(tabs[(i + d + tabs.length) % tabs.length].dataset.zona, true);
      });
    });
    // Precarga de fotos del plano
    orden.forEach((k) => { if (C.espacios[k].foto) { const p = new Image(); p.src = C.espacios[k].foto; } });
    elegir('patio');
  }

  /* ---------- Brújula: «Estás en…» ---------- */
  const brujula = document.querySelector('.brujula');
  const lugares = [...document.querySelectorAll('[data-lugar]')];
  if (brujula && lugares.length && 'IntersectionObserver' in window) {
    const txt = brujula.querySelector('.brujula__lugar');
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const l = en.target.dataset.lugar;
      if (txt.textContent === l) return;
      brujula.classList.add('is-cambio');
      setTimeout(() => { txt.textContent = l; brujula.classList.remove('is-cambio'); }, reduce ? 0 : 220);
    }), { rootMargin: '-45% 0px -50% 0px' });
    lugares.forEach((s) => io.observe(s));
    const pie = document.querySelector('.pie');
    const mostrar = () => {
      const tocaPie = pie && pie.getBoundingClientRect().top < window.innerHeight - 40;
      const cr = document.querySelector('.cronica')?.getBoundingClientRect();
      const enCronica = cr && cr.top < window.innerHeight * 0.6 && cr.bottom > window.innerHeight * 0.4;
      brujula.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.6 && !tocaPie && !enCronica);
    };
    window.addEventListener('scroll', mostrar, { passive: true });
    mostrar();
  }

  /* ---------- Titulares que suben palabra a palabra ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const titulos = document.querySelectorAll('.h2, .final h2');
    titulos.forEach((h) => {
      const partir = (nodo) => {
        [...nodo.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((w) => {
              if (!w) return;
              if (/^\s+$/.test(w)) { frag.append(w); return; }
              const m = document.createElement('span'); m.className = 'pal';
              const i = document.createElement('span'); i.textContent = w;
              m.append(i); frag.append(m);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && !n.classList.contains('pal')) partir(n);
        });
      };
      partir(h);
      h.querySelectorAll('.pal > span').forEach((s, i) => s.style.setProperty('--i', i));
      h.classList.add('partido');
    });
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-dicho'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    titulos.forEach((h) => io.observe(h));
  }

  /* ---------- Umbrales: algunas estancias se abren como un arco al llegar ---------- */
  const umbrales = [...document.querySelectorAll('[data-umbral]')];
  if (umbrales.length && !reduce) {
    let pend = false;
    const pintar = () => {
      pend = false;
      const vh = window.innerHeight;
      umbrales.forEach((el) => {
        const t = el.getBoundingClientRect().top;
        const u = Math.min(Math.max((vh - t) / (vh * 0.85), 0), 1);
        el.style.setProperty('--u', u.toFixed(3));
      });
    };
    const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    pintar();
  }

  /* ---------- Crónica: el año grande cambia con cada capítulo ---------- */
  const cronica = document.querySelector('.cronica');
  if (cronica && 'IntersectionObserver' in window) {
    const caps = [...cronica.querySelectorAll('.capitulo')];
    const caja = cronica.querySelector('.cronica__ano');
    const pre = cronica.querySelector('.cronica__pre');
    const capN = cronica.querySelector('.cronica__cap-n');
    const marcas = [...cronica.querySelectorAll('.cronica__marcas li')];
    let actual = 0;
    const poner = (i) => {
      if (i === actual) return;
      const dir = i > actual ? 1 : -1;
      actual = i;
      const c = caps[i];
      const viejo = caja.querySelector('.is-actual');
      const nuevo = document.createElement('span');
      nuevo.className = 'cronica__ano-txt';
      nuevo.textContent = c.dataset.ano;
      if (!reduce) {
        nuevo.style.transform = `translateY(${dir * 100}%)`;
        caja.append(nuevo);
        nuevo.getBoundingClientRect();
        requestAnimationFrame(() => { nuevo.style.transform = ''; });
        if (viejo) { viejo.classList.remove('is-actual'); viejo.style.transform = `translateY(${-dir * 100}%)`; viejo.style.opacity = '0'; setTimeout(() => viejo.remove(), 1200); }
      } else { caja.append(nuevo); viejo?.remove(); }
      nuevo.classList.add('is-actual');
      pre.classList.add('is-cambio');
      setTimeout(() => { pre.textContent = c.dataset.pre; capN.textContent = `Capítulo ${c.dataset.cap}`; pre.classList.remove('is-cambio'); }, reduce ? 0 : 300);
      marcas.forEach((m, k) => m.classList.toggle('is-on', k === i));
    };
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) poner(caps.indexOf(en.target));
    }), { rootMargin: '-45% 0px -45% 0px' });
    caps.forEach((c) => io.observe(c));
  }

  /* ---------- Revelado de capítulos y de los nombres de los fundadores ---------- */
  const nombres = document.querySelector('[data-nombres]');
  nombres?.querySelectorAll('li').forEach((li, i) => li.style.setProperty('--i', i));
  const porRevelar = [...document.querySelectorAll('.capitulo'), nombres].filter(Boolean);
  if ('IntersectionObserver' in window && !reduce) {
    const io2 = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io2.unobserve(en.target); }
    }), { rootMargin: '0px 0px -15% 0px', threshold: 0.1 });
    porRevelar.forEach((el) => io2.observe(el));
  } else porRevelar.forEach((el) => el.classList.add('is-in'));

  /* ---------- Entrada: el sello se abre y deja ver la casa ---------- */
  const entrada = document.querySelector('.entrada');
  if (entrada) {
    let hecho = false;
    const fuera = () => {
      if (hecho) return; hecho = true;
      // El vano termina justo donde está la foto del hero, para que el paso a la web no se note
      const f = document.querySelector('.hero__foto');
      const v = entrada.querySelector('.entrada__ventana'), fi = f && f.querySelector('img');
      if (v && fi) v.style.backgroundImage = `url("${fi.currentSrc || fi.src}")`;
      if (f) { const r = f.getBoundingClientRect(); entrada.style.setProperty('--vt', `${r.top}px`); entrada.style.setProperty('--vh', `${r.height}px`); }
      requestAnimationFrame(() => entrada.classList.add('is-abre')); // un solo movimiento: el nombre se desvanece y la foto crece
      setTimeout(() => document.documentElement.classList.remove('entrando'), 1500); // el titular empieza a entrar antes de que acabe
      setTimeout(() => entrada.classList.add('is-fin'), 1900);                          // la capa se funde sobre la portada real
      setTimeout(() => entrada.remove(), 3100);
    };
    let visto = false;
    try { visto = sessionStorage.getItem('ct-visto'); } catch (e) {}
    if (reduce || visto) { entrada.remove(); document.documentElement.classList.remove('entrando'); }
    else {
      try { sessionStorage.setItem('ct-visto', '1'); } catch (e) {}
      // Espera solo a la foto de portada (no a toda la página) y deja leer el nombre ~1 s
      const t0 = performance.now();
      const portada = document.querySelector('.hero__foto img');
      const listo = () => setTimeout(fuera, Math.max(0, 1300 - (performance.now() - t0)));
      if (!portada || portada.complete) listo(); else { portada.addEventListener('load', listo, { once: true }); portada.addEventListener('error', listo, { once: true }); }
      setTimeout(fuera, 3000); // nunca esperar más de 3 s
    }
  }
})();
