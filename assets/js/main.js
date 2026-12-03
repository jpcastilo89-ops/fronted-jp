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

  var html = document.documentElement, entrando = html.classList.contains("entrando");

  /* Scroll suave (Lenis) */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }

  /* Titulares: línea a línea, y letra a letra en los .letras */
  $$(".rv-linea").forEach(function (el) {
    var letras = el.classList.contains("letras"), n = 0;
    var etiqueta = el.innerHTML.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(function (p, i) {
      var dentro = p.trim();
      if (letras) dentro = dentro.split(/\s+/).map(function (w) {
        return '<span class="w">' + Array.from(w).map(function (c) {
          return '<span class="c" style="--d:' + (n++ * 0.022).toFixed(3) + 's">' + c + "</span>";
        }).join("") + "</span>";
      }).join(" ");
      return '<span class="l"><span style="transition-delay:' + (i * 0.08) + 's">' + dentro + "</span></span>";
    }).join("");
    if (letras) el.setAttribute("aria-label", etiqueta);
  });
  /* Fotos que se descubren con máscara */
  $$(".tarjeta__foto, .producto__foto, .frio__foto, .mapa-caja").forEach(function (e) { e.classList.add("mascara"); });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  function arrancar() {
    $$(".rv:not(.mascara), .rv-linea").forEach(function (el) { io.observe(el); });
    /* Un elemento recortado con clip-path no cuenta como visible: se observa su contenedor */
    var im = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$(".mascara", e.target).forEach(function (m) { m.classList.add("visto"); });
        im.unobserve(e.target);
      });
    }, { threshold: 0.1 });
    $$(".mascara").forEach(function (m) { im.observe(m.parentElement); });
    document.body.classList.add("listo");
  }

  /* Telón entre páginas */
  var cortina = $(".cortina"), destino = $(".cortina__destino");
  if (entrando) {
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      html.classList.add("revela");
      setTimeout(arrancar, 380);
      setTimeout(function () { html.classList.remove("entrando", "revela"); }, 1200);
    }); });
  } else requestAnimationFrame(arrancar);

  if (cortina && !reduce) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a || e.defaultPrevented || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      if (u.pathname === location.pathname && u.search === location.search) { e.preventDefault(); return; }
      e.preventDefault();
      var nombre = u.pathname.replace(/\//g, "") || "inicio";
      destino.textContent = nombre === "inicio" ? "Inicio" : nombre.charAt(0).toUpperCase() + nombre.slice(1);
      cortina.classList.add("sale");
      if (lenis) lenis.stop();
      try { sessionStorage.setItem("factu-cortina", "1"); } catch (err) {}
      setTimeout(function () { location.href = a.href; }, 900);
    });
    addEventListener("pageshow", function (e) {
      if (e.persisted) { cortina.classList.remove("sale"); html.classList.remove("entrando", "revela"); if (lenis) lenis.start(); }
    });
  }

  /* Cursor propio */
  if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce) {
    var cur = document.createElement("div"); cur.className = "cursor"; cur.setAttribute("aria-hidden", "true");
    cur.innerHTML = "<span>Ver</span>"; document.body.appendChild(cur);
    var mx = -100, my = -100, cx = -100, cy = -100;
    addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; cur.classList.add("activo"); }, { passive: true });
    document.addEventListener("mouseleave", function () { cur.classList.remove("activo"); });
    document.addEventListener("mouseover", function (e) {
      var t = e.target;
      var ver = t.closest(".tarjeta, .producto__foto, .frio__foto, .vidrio, .hero__tarjeta>img, .siguiente a");
      cur.classList.toggle("ver", !!ver);
      cur.classList.toggle("enlace", !ver && !!t.closest("a, button, label"));
      cur.classList.toggle("oscuro", !ver && !!t.closest(".pie, .banda, .viaje__tarjeta, .ticket"));
      $("span", cur).textContent = t.closest(".siguiente a") ? "Ir" : "Ver";
    });
    (function mover() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = "translate3d(" + cx + "px," + cy + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(mover);
    })();
  }

  /* Recorrido del camión: el scroll lleva el despacho de Caracas a Maracaibo */
  var viaje = $("[data-viaje]");
  if (viaje) {
    var km = $("[data-v-km]"), fuera = $("[data-v-fuera]"), lugar = $("[data-v-lugar]"), paradas = $$(".viaje__paradas li", viaje);
    var temps = [[0, 27], [0.24, 30], [0.5, 32], [1, 35]];
    var lugares = [[0.04, "Carga en Caracas"], [0.2, "Autopista Regional del Centro"], [0.3, "Pasando por Valencia"], [0.46, "Rumbo a Barquisimeto"], [0.56, "Pasando por Barquisimeto"], [0.95, "Rumbo al Zulia"], [2, "Entrega en Maracaibo"]];
    var ultimo = -1;
    var pintar = function () {
      var r = viaje.getBoundingClientRect(), total = r.height - innerHeight;
      var p = Math.min(1, Math.max(0, -r.top / total));
      if (Math.abs(p - ultimo) < 0.0005) return; ultimo = p;
      viaje.style.setProperty("--p", p.toFixed(4));
      km.textContent = Math.round(p * 706) + " km";
      for (var i = 1; i < temps.length; i++) if (p <= temps[i][0]) {
        var a = temps[i - 1], b = temps[i];
        fuera.textContent = Math.round(a[1] + (b[1] - a[1]) * (p - a[0]) / (b[0] - a[0])); break;
      }
      for (var j = 0; j < lugares.length; j++) if (p < lugares[j][0]) { lugar.textContent = lugares[j][1]; break; }
      paradas.forEach(function (li) { li.classList.toggle("on", p >= parseFloat(li.style.getPropertyValue("--x")) - 0.01); });
    };
    (function loop() { pintar(); requestAnimationFrame(loop); })();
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
