(function () {
  const C = window.PGS;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Aparición al hacer scroll + contadores
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    e.target.querySelectorAll('[data-counter]').forEach(count);
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  function count(el) {
    const to = +el.dataset.counter, es = el.dataset.format === 'es';
    const fmt = n => es ? n.toLocaleString('es-ES', { useGrouping: 'always' }) : String(n);
    if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1600;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Aseguradoras (dos copias para el bucle)
  const track = document.querySelector('[data-insurers]');
  if (track) {
    const one = C.aseguradoras.map(n => `<span>${n}</span><b></b>`).join('');
    track.innerHTML = one + one + one + one;
  }

  // Ir al cotizador con un seguro y, si se quiere, un país
  function goQuote(seguro, pais) {
    const form = document.getElementById('cotizador');
    if (seguro) { const r = form.querySelector(`input[name="seguro"][value="${seguro}"]`); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
    if (pais) { const s = form.pais; s.value = pais; s.dispatchEvent(new Event('change', { bubbles: true })); }
    form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => (pais ? form.edad : form.pais).focus({ preventScroll: true }), reduce ? 0 : 700);
  }
  document.querySelectorAll('[data-quote]').forEach(b => b.addEventListener('click', () => goQuote(b.dataset.quote)));

  // Países por región
  const REG = {
    'Latinoamérica y Caribe': ['Argentina','Aruba','Belice','Bolivia','Brasil','Chile','Colombia','Costa Rica','Cuba','Ecuador','Ecuador (Guayas)','Ecuador (Pichincha)','Ecuador (Santa Elena)','El Salvador','Guatemala','Guayana','Guayana Francesa','Haití','Honduras','Internacional (VEN)','Jamaica','México','Nicaragua','Panamá','Paraguay','Perú','Puerto Rico','República Dominicana','Suriname','Trinidad y Tobago','Uruguay','Venezuela'],
    'Norteamérica': ['Canadá','Estados Unidos'],
    'Asia y Oriente Medio': ['China','Israel','Armenia','Azerbaiyán','Georgia','Chipre']
  };
  const names = C.paises.map(p => p[0]);
  const inReg = new Set(Object.values(REG).flat());
  REG['Europa'] = names.filter(n => !inReg.has(n));
  const order = ['Latinoamérica y Caribe', 'Norteamérica', 'Europa', 'Asia y Oriente Medio'];
  const real = names.filter(n => !/\(/.test(n)); // sin variantes regionales
  const cnt = document.querySelector('[data-count-countries]');
  if (cnt) cnt.textContent = real.length;

  const box = document.querySelector('[data-regions]');
  if (box) {
    box.innerHTML = order.map(r => {
      const list = REG[r].filter(n => names.includes(n) && !/\(/.test(n)).sort((a, b) => a.localeCompare(b, 'es'));
      return `<details class="region"${r === order[0] ? ' open' : ''}><summary>${r} · ${list.length}</summary><ul>${list.map(n => `<li><button type="button" data-pais="${n}">${n}</button></li>`).join('')}</ul></details>`;
    }).join('');
    box.addEventListener('click', e => { const b = e.target.closest('[data-pais]'); if (b) goQuote(null, b.dataset.pais); });
  }

  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const search = document.getElementById('c-search'), out = document.getElementById('c-result');
  if (search) search.addEventListener('input', () => {
    const q = norm(search.value);
    box.querySelectorAll('[data-pais]').forEach(b => { const m = !!q && norm(b.dataset.pais).includes(q); b.classList.toggle('is-match', m); if (m) b.closest('details').open = true; });
    if (!q) { out.textContent = ''; return; }
    const hit = real.find(n => norm(n).startsWith(q)) || real.find(n => norm(n).includes(q));
    if (hit) {
      out.innerHTML = `Sí, cotizamos en <strong>${hit}</strong>. <button type="button" data-go="${hit}">Cotizar desde ${hit} →</button>`;
    } else {
      out.innerHTML = 'No lo encontramos en la lista. <a href="/agendar/" style="text-decoration:underline">Consúltanos en una asesoría</a>.';
    }
  });
  if (out) out.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) goQuote(null, b.dataset.go); });

  // Enlaces que dependen de config.js: se muestran solo si existen
  const links = {
    whatsapp: C.whatsapp && `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Hola PGS, quiero agendar una asesoría gratuita.')}`,
    podcast: C.podcast, instagram: C.instagram
  };
  document.querySelectorAll('[data-link]').forEach(a => {
    const url = links[a.dataset.link];
    if (url) { a.href = url; a.hidden = false; const s = document.querySelector(`[data-soon="${a.dataset.link}"]`); if (s) s.hidden = true; }
  });

  // Boletín  [PROVISIONAL: conectar con el servicio de correo de PGS]
  const news = document.getElementById('boletin');
  if (news) news.addEventListener('submit', e => {
    e.preventDefault();
    const msg = document.getElementById('n-msg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(news.email.value)) { msg.textContent = 'Escribe un correo válido.'; news.email.focus(); return; }
    if (!news.consent.checked) { msg.textContent = 'Necesitamos tu consentimiento para enviarte correos.'; return; }
    // Mientras no haya servicio de boletín, la suscripción llega a PGS por correo
    location.href = `mailto:${C.email}?subject=${encodeURIComponent('Alta en el boletín')}&body=${encodeURIComponent('Quiero recibir los artículos de PGS en: ' + news.email.value)}`;
    msg.textContent = 'Se abrirá tu correo para confirmar la suscripción.';
  });

  const y = document.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
