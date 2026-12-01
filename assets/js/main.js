/* Club Torres · interacción */
(() => {
  const C = window.CLUB || {};

  /* WhatsApp: todo botón abre un mensaje ya escrito */
  const mensajes = {
    general: 'Hola, Club Torres. Me gustaría consultar disponibilidad para un evento. Lo vi en la web del club.',
    espacio: (a) => `Hola, Club Torres. Me gustaría consultar disponibilidad en ${a.dataset.espacio} para un evento. Lo vi en la web del club.`
  };
  const waURL = (t) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
  document.querySelectorAll('.js-wa').forEach((a) => {
    const m = mensajes[a.dataset.msg] || mensajes.general;
    a.href = waURL(typeof m === 'function' ? m(a) : m);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Menú móvil */
  const nav = document.getElementById('nav');
  const boton = document.getElementById('menu-boton');
  const fijarAlto = () => {
    document.documentElement.style.setProperty('--nav-alto', `${nav.getBoundingClientRect().bottom}px`);
  };
  boton?.addEventListener('click', () => {
    const abierto = nav.classList.toggle('is-abierto');
    boton.setAttribute('aria-expanded', abierto);
    document.body.style.overflow = abierto ? 'hidden' : '';
    fijarAlto();
  });
  document.querySelectorAll('#menu a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('is-abierto');
    boton?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-abierto')) boton.click(); });

  /* Botón WhatsApp fijo: aparece al bajar */
  const waFijo = document.querySelector('.wa-fijo');
  const alBajar = () => waFijo?.classList.toggle('is-visible', window.scrollY > 300);
  window.addEventListener('scroll', alBajar, { passive: true });
  alBajar();

  /* Barra de reserva: arma el mensaje con lo elegido */
  const form = document.getElementById('reserva');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    let fecha = d.get('fecha');
    if (fecha) fecha = new Date(fecha + 'T12:00').toLocaleDateString('es-VE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const texto = ['Hola, Club Torres. Me gustaría consultar disponibilidad para un evento.',
      `• Tipo de evento: ${d.get('tipo')}`,
      `• Espacio: ${d.get('espacio')}`,
      `• Invitados: ${d.get('invitados')}`,
      `• Fecha: ${fecha || 'por definir'}`,
      'Lo vi en la web del club.'].join('\n');
    window.open(waURL(texto), '_blank', 'noopener');
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Revelados al entrar en pantalla */
  const vistos = document.querySelectorAll('[data-revela],[data-arco],[data-ventana],[data-tiempo]');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    vistos.forEach((el) => io.observe(el));
  } else vistos.forEach((el) => el.classList.add('is-in'));

  /* Telón del hero + parallax suave de fotos (solo escritorio) */
  const hero = document.querySelector('.hero');
  const fotos = [...document.querySelectorAll('[data-parallax]')];
  const escritorio = window.matchMedia('(min-width: 761px)');
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    if (reduce) return;
    const vh = window.innerHeight;
    if (hero && escritorio.matches) {
      const h = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
      hero.style.setProperty('--h', h.toFixed(3));
    }
    fotos.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const centro = (r.top + r.height / 2 - vh / 2) / vh;      // -1 … 1
      img.style.setProperty('--py', `${(centro * -6).toFixed(2)}%`);
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  const medirNav = () => document.documentElement.style.setProperty('--nav-alto-fijo', `${nav.offsetHeight}px`);
  window.addEventListener('scroll', pedir, { passive: true });
  window.addEventListener('resize', () => { medirNav(); pedir(); });
  medirNav(); pintar();
})();
