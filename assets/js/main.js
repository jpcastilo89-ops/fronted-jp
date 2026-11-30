(function () {
  const C = window.PGS;
  document.documentElement.classList.add('js');

  // Entrada del hero
  requestAnimationFrame(() => requestAnimationFrame(() =>
    document.querySelectorAll('[data-enter]').forEach(el => el.classList.add('is-in'))));

  // Rellena cualquier <select data-paises> con la lista real de países
  document.querySelectorAll('select[data-paises]').forEach(s =>
    C.paises.forEach(([n]) => s.add(new Option(n, n))));

  // ---------- Resumen compartido (cotizadores y calculadoras) ----------
  const dlg = document.getElementById('resultado');
  window.PGSResult = function ({ titulo, tituloEm, texto, filas, mensaje, asunto, agendar }) {
    if (!dlg) return;
    dlg.querySelector('#r-title').innerHTML = `${titulo || 'Comparamos por ti'} <em>${tituloEm || 'y te respondemos'}</em>`;
    dlg.querySelector('[data-r="texto"]').textContent = texto ||
      'Un asesor de PGS revisa las opciones de varias aseguradoras y te envía tu comparativa. Elige cómo prefieres seguir:';
    dlg.querySelector('dl').innerHTML = filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
    const wa = dlg.querySelector('[data-r="wa"]');
    if (C.whatsapp) { wa.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(mensaje)}`; wa.hidden = false; }
    else wa.hidden = true;
    dlg.querySelector('[data-r="agendar"]').href = `${C.agendar}?${new URLSearchParams(agendar || {})}`;
    dlg.querySelector('[data-r="mail"]').href =
      `mailto:${C.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}`;
    dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '');
  };
  if (dlg) dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });

  // ---------- Cotizador de la portada ----------
  const form = document.getElementById('cotizador');
  if (form) {
    const sel = form.querySelector('#q-pais');
    const quien = form.querySelector('#q-quien');
    const err = form.querySelector('#q-error');
    sel.addEventListener('change', () => window.PGSGlobe && PGSGlobe.focus(sel.value));
    form.addEventListener('change', e => {
      if (e.target.name !== 'seguro') return;
      quien.options[0].text = e.target.value === 'viajeros' ? 'Solo yo viajo' : 'Solo a mí';
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = new FormData(form);
      const seguro = C.seguros.find(s => s.id === d.get('seguro')).nombre;
      const pais = d.get('pais'), edad = d.get('edad'), qui = quien.options[quien.selectedIndex].text;
      if (!pais) { err.textContent = 'Elige tu país de residencia.'; sel.focus(); return; }
      if (!edad || edad < 0 || edad > 99) { err.textContent = 'Escribe una edad entre 0 y 99 años.'; form.edad.focus(); return; }
      err.textContent = '';
      PGSResult({
        filas: [['Seguro', seguro], ['País', pais], ['Edad', `${edad} años`], ['Protección', qui]],
        mensaje: `Hola PGS, quiero cotizar un seguro de ${seguro}.\nPaís: ${pais}\nEdad: ${edad} años\nProtección: ${qui}`,
        asunto: `Cotización de seguro de ${seguro}`,
        agendar: { seguro: d.get('seguro'), pais, edad, quien: d.get('quien') }
      });
    });
  }

  // WhatsApp flotante (solo si hay número)
  const fab = document.querySelector('.wa');
  if (fab && C.whatsapp) {
    fab.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent('Hola PGS, quiero información sobre sus seguros.')}`;
    fab.hidden = false;
  }

  // Menú móvil
  const btn = document.querySelector('.nav__menu'), menu = document.getElementById('menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', open); menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.addEventListener('click', e => { if (e.target.closest('a,[data-close]')) btn.click(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) btn.click(); });
  }
})();
