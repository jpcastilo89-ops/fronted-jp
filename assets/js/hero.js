/* Hero «La casa a esta hora», barra, menú móvil y enlaces de WhatsApp. Sin librerías. */
(function () {
  var D = window.MADREVIEJA;
  document.documentElement.classList.add("js");
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* WhatsApp: todo botón con data-wa abre un mensaje ya escrito */
  function enlaceWA(tipo) {
    var txt = D.mensajes[tipo] || D.mensajes.general;
    return "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(txt);
  }
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = enlaceWA(a.getAttribute("data-wa"));
    a.target = "_blank"; a.rel = "noopener";
  });

  /* Habitaciones: cada botón deja escrito el tipo de habitación */
  var nombresHab = { "2": "para 2 personas", "3": "para 3 personas", "4": "para 4 personas" };
  document.querySelectorAll("[data-hab]").forEach(function (a) {
    var txt = "Hola Madrevieja, quiero reservar la habitación " + nombresHab[a.getAttribute("data-hab")] + ".\nLlegada: \nNoches: \nNombre: ";
    a.href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(txt);
    a.target = "_blank"; a.rel = "noopener";
  });

  var hero = document.querySelector(".hero");
  var barra = document.getElementById("barra");

  /* Barra: transparente sobre el hero, marfil al bajar */
  function fondoBarra() { barra.classList.toggle("con-fondo", window.scrollY > hero.offsetHeight - barra.offsetHeight - 10); }
  window.addEventListener("scroll", fondoBarra, { passive: true });
  window.addEventListener("resize", fondoBarra, { passive: true });
  fondoBarra();

  /* Menú móvil */
  var btnMenu = document.querySelector(".barra__menu");
  var menu = document.getElementById("menu-movil");
  function cerrarMenu() { menu.hidden = true; btnMenu.setAttribute("aria-expanded", "false"); barra.classList.remove("menu-abierto"); fondoBarra(); }
  btnMenu.addEventListener("click", function () {
    var abrir = menu.hidden;
    menu.hidden = !abrir; btnMenu.setAttribute("aria-expanded", String(abrir));
    barra.classList.toggle("con-fondo", abrir || window.scrollY > 40);
    if (abrir) menu.querySelector("a").focus();
  });
  menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", cerrarMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { cerrarMenu(); btnMenu.focus(); } });

  /* La casa a esta hora (hora real de Carora; nunca dice abierto/cerrado) */
  var frase = hero.querySelector("[data-frase]");
  var ahora = hero.querySelector("[data-ahora]");
  var botones = hero.querySelectorAll("[data-ir]");
  function horaCarora() {
    try {
      return parseInt(new Intl.DateTimeFormat("es-VE", { hour: "numeric", hourCycle: "h23", timeZone: D.zonaHoraria }).format(new Date()), 10);
    } catch (e) { return (new Date().getUTCHours() + 20) % 24; } // Venezuela: UTC-4
  }
  function momentoDeHora(h) {
    var m = D.momentos;
    if (h >= m.manana.desde && h < m.manana.hasta) return "manana";
    if (h >= m.mediodia.desde && h < m.mediodia.hasta) return "mediodia";
    return "noche";
  }
  function pintar(clave, animar) {
    hero.setAttribute("data-momento", clave);
    botones.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-ir") === clave)); });
    if (!animar || reducido) { frase.textContent = D.momentos[clave].frase; return; }
    frase.style.opacity = "0";
    setTimeout(function () { frase.textContent = D.momentos[clave].frase; frase.style.opacity = "1"; }, 500);
  }
  var actual = momentoDeHora(horaCarora());
  ahora.textContent = D.momentos[actual].etiqueta.toLowerCase();
  pintar(actual, false);
  botones.forEach(function (b) { b.addEventListener("click", function () { pintar(b.getAttribute("data-ir"), true); }); });

  /* Barra móvil: aparece cuando los botones del hero ya no se ven */
  var barraMovil = document.querySelector(".barra-movil");
  var acciones = hero.querySelector(".hero__acciones");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { barraMovil.classList.toggle("visible", !e[0].isIntersecting); }).observe(acciones);
  } else { barraMovil.classList.add("visible"); }

  /* Scroll suave (Lenis), desactivado si el usuario pide menos movimiento */
  var lenis = null;
  if (!reducido && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    (function bucle(t) { lenis.raf(t); requestAnimationFrame(bucle); })(performance.now());
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      a.addEventListener("click", function (e) {
        var dest = document.querySelector(id); if (!dest) return;
        e.preventDefault(); lenis.scrollTo(dest, { offset: id === "#inicio" ? 0 : -barra.offsetHeight, duration: 1.4 });
      });
    });
  }

  /* Hero ligado al scroll: --p va de 0 a 1 mientras el hero sale de pantalla */
  if (!reducido) {
    var pendiente = false;
    function progreso() {
      pendiente = false;
      var p = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
      hero.style.setProperty("--p", p.toFixed(4));
    }
    window.addEventListener("scroll", function () { if (!pendiente) { pendiente = true; requestAnimationFrame(progreso); } }, { passive: true });
    progreso();
  }

  /* Revelado al bajar: texto y fotos aparecen al entrar en pantalla */
  var revelables = document.querySelectorAll(".revela, .foto-revela");
  if ("IntersectionObserver" in window && !reducido) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); obs.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    document.querySelectorAll(".cortes").forEach(function (lista) {
      lista.querySelectorAll(".revela").forEach(function (li, i) { li.style.setProperty("--retraso", (i * 0.08) + "s"); });
    });
    revelables.forEach(function (el) { obs.observe(el); });
  } else { revelables.forEach(function (el) { el.classList.add("visto"); }); }

  /* Deriva: las fotos se mueven algo más despacio o más rápido que el texto (solo pantallas grandes) */
  var derivas = document.querySelectorAll("[data-deriva]");
  if (!reducido && derivas.length && window.matchMedia("(min-width: 901px)").matches) {
    var pidiendo = false;
    function derivar() {
      pidiendo = false;
      var vh = window.innerHeight;
      derivas.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var centro = r.top + r.height / 2 - vh / 2;
        el.style.setProperty("--d", (centro * parseFloat(el.getAttribute("data-deriva"))).toFixed(1) + "px");
      });
    }
    window.addEventListener("scroll", function () { if (!pidiendo) { pidiendo = true; requestAnimationFrame(derivar); } }, { passive: true });
    derivar();
  }

  /* Desde 1969: años calculados, y las cifras 19 | 69 se separan al bajar */
  var anios = document.querySelector("[data-anios]");
  if (anios) {
    var desde = parseInt(D.fundacion, 10), hoy = new Date().getFullYear();
    if (desde && hoy > desde) anios.textContent = hoy - desde;
  }
  var cifras = document.querySelectorAll("[data-desliza]");
  if (cifras.length && !reducido) {
    var seccionHist = document.getElementById("historia"), pend = false;
    function deslizar() {
      pend = false;
      var r = seccionHist.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var t = (vh - r.top) / (vh + r.height); // 0 → 1 mientras cruza la pantalla
      var x = (0.5 - t) * Math.min(window.innerWidth, 1400) * 0.22;
      cifras.forEach(function (c) { c.style.setProperty("--x", (x * -parseFloat(c.getAttribute("data-desliza"))).toFixed(1)); });
    }
    window.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(deslizar); } }, { passive: true });
    deslizar();
  }

  /* Entrada: se abre el telón y luego aparece el emblema */
  requestAnimationFrame(function () { requestAnimationFrame(function () {
    document.documentElement.classList.add("abierta");
    setTimeout(function () { hero.classList.add("encendido"); setTimeout(function () { hero.classList.add("listo"); }, 2800); }, reducido ? 0 : 350);
  }); });
})();
