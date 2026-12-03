/* FACTU v3 · interacciones comunes a todas las páginas */
(function () {
  "use strict";
  var C = window.FACTU || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function wa(msg) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg || C.mensajeBase); }

  /* WhatsApp, datos y año */
  $$("[data-wa]").forEach(function (a) { a.href = wa(a.getAttribute("data-msg")); a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-wa-txt]").forEach(function (e) { e.textContent = C.whatsappVisible; });
  if (C.instagram) $$("[data-ig]").forEach(function (p) {
    p.hidden = false; var a = $("a", p); a.href = "https://instagram.com/" + C.instagram; a.textContent = "@" + C.instagram;
  });
  $$("[data-anio]").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Menú móvil */
  var cab = $(".cab"), menu = $(".cab__menu");
  if (menu) menu.addEventListener("click", function () {
    var ab = cab.classList.toggle("abierta"); menu.setAttribute("aria-expanded", ab);
  });

  /* Titulares línea a línea y revelados */
  $$(".rv-linea").forEach(function (el) {
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(function (p, i) {
      return '<span class="l"><span style="transition-delay:' + (i * 0.08) + 's">' + p.trim() + "</span></span>";
    }).join("");
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$(".rv, .rv-linea").forEach(function (el, i) { io.observe(el); });
  requestAnimationFrame(function () { document.body.classList.add("listo"); });

  /* Transición entre páginas si el navegador no tiene View Transitions */
  if (!reduce && !("onpagereveal" in window)) {
    var cortina = document.createElement("div"); cortina.className = "cortina"; document.body.appendChild(cortina);
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || u.pathname === location.pathname) return;
      e.preventDefault(); cortina.classList.add("sale");
      setTimeout(function () { location.href = a.href; }, 420);
    });
    addEventListener("pageshow", function () { cortina.classList.remove("sale"); });
  }

  /* Proceso: la foto cambia según el paso visible */
  var pasos = $$(".paso"), figs = $$(".pasos__fotos figure");
  if (pasos.length) {
    var po = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = pasos.indexOf(e.target);
        pasos.forEach(function (p, k) { p.classList.toggle("on", k === i); });
        figs.forEach(function (f, k) { f.classList.toggle("on", k === i); });
      });
    }, { rootMargin: "-45% 0px -45% 0px" });
    pasos.forEach(function (p) { po.observe(p); });
  }

  /* Termómetro de la cadena de frío */
  var termo = $(".termo");
  if (termo) new IntersectionObserver(function (es, o) {
    if (es[0].isIntersecting) {
      termo.classList.add("frio-ok"); o.disconnect();
      setTimeout(function () { $("[data-termo-txt]").textContent = "Frío constante"; }, reduce ? 0 : 1800);
    }
  }, { threshold: 0.6 }).observe(termo);

  /* Mapa de cobertura */
  var M = window.FACTU_MAPA, mapa = $("[data-mapa]");
  if (M && mapa) {
    var destinos = ["Maracaibo", "Coro", "Barquisimeto", "Valencia", "Mérida", "San Cristóbal", "Barinas", "San Fernando", "Puerto Ayacucho", "Barcelona", "Maturín", "Ciudad Bolívar", "Ciudad Guayana"];
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), rutas = [];
    var mk = function (t, at) { var n = document.createElementNS(ns, t); for (var k in at) n.setAttribute(k, at[k]); svg.appendChild(n); return n; };
    svg.setAttribute("viewBox", "0 0 " + M.w + " " + M.h);
    M.dots.forEach(function (d) { mk("circle", { cx: d[0], cy: d[1], r: 3, "class": "p" }); });
    var o = M.cities.Caracas;
    destinos.forEach(function (n) {
      var d = M.cities[n]; if (!d) return;
      var mx = (o[0] + d[0]) / 2, my = (o[1] + d[1]) / 2 - Math.hypot(d[0] - o[0], d[1] - o[1]) * 0.22;
      rutas.push({ n: n, p: mk("path", { d: "M" + o[0] + "," + o[1] + " Q" + mx + "," + my + " " + d[0] + "," + d[1], "class": "ruta" }), c: mk("circle", { cx: d[0], cy: d[1], r: 5, "class": "ciudad" }) });
    });
    mk("circle", { cx: o[0], cy: o[1], r: 9, "class": "pulso" }); mk("circle", { cx: o[0], cy: o[1], r: 9, "class": "origen" });
    mk("text", { x: o[0] + 16, y: o[1] - 14 }).textContent = "Caracas";
    mapa.appendChild(svg);
    var lista = $("[data-ciudades]");
    rutas.forEach(function (r) {
      var L = r.p.getTotalLength(); r.p.style.strokeDasharray = L; r.p.style.strokeDashoffset = reduce ? 0 : L;
      r.c.style.opacity = reduce ? 1 : 0;
      r.li = document.createElement("li"); r.li.textContent = r.n; lista.appendChild(r.li); if (reduce) r.li.classList.add("on");
    });
    if (!reduce) new IntersectionObserver(function (es, ob) {
      if (!es[0].isIntersecting) return; ob.disconnect();
      rutas.forEach(function (r, i) {
        setTimeout(function () {
          r.p.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.2,.7,.1,1)"; r.p.style.strokeDashoffset = 0;
          setTimeout(function () { r.c.style.transition = "opacity .4s"; r.c.style.opacity = 1; r.li.classList.add("on"); }, 900);
        }, 200 + i * 150);
      });
    }, { threshold: 0.3 }).observe(mapa);
  }

  /* Pedido */
  var form = $("[data-pedido]");
  if (form) {
    var cant = 4, out = $("[data-cantidad]");
    var flash = function (el, v) { if (el.textContent !== v) { el.textContent = v; el.classList.add("flash"); setTimeout(function () { el.classList.remove("flash"); }, 450); } };
    var ticket = function () {
      var an = $$('input[name="animal"]:checked', form).map(function (i) { return i.value; });
      var animal = an.length ? an.join(" + ") : "Por definir", ciudad = form.ciudad.value.trim(), negocio = form.negocio.value.trim();
      var txtCant = cant + (cant === 1 ? " canal" : " canales");
      flash($("[data-t-animal]"), animal); flash($("[data-t-cant]"), txtCant);
      flash($("[data-t-ciudad]"), ciudad || "Por definir"); flash($("[data-t-negocio]"), negocio || "—");
      out.textContent = cant;
      var msg = "Hola FACTU, quiero armar un lote:\n• Canal: " + animal + "\n• Cantidad aprox.: " + txtCant +
        "\n• Entrega en: " + (ciudad || "por definir") + (negocio ? "\n• Negocio: " + negocio : "") + "\n¿Me pasan pesos y disponibilidad?";
      var b = $("[data-enviar]"); b.href = wa(msg); b.target = "_blank"; b.rel = "noopener";
    };
    form.addEventListener("input", ticket); form.addEventListener("change", ticket);
    $("[data-mas]").addEventListener("click", function () { cant = Math.min(99, cant + 1); ticket(); });
    $("[data-menos]").addEventListener("click", function () { cant = Math.max(1, cant - 1); ticket(); });
    var pre = new URLSearchParams(location.search).get("canal");
    if (pre) $$('input[name="animal"]', form).forEach(function (i) { i.checked = i.value.toLowerCase() === pre.toLowerCase(); });
    ticket();
  }
})();
