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
  function cerrarMenu(foco) {
    if (!cab.classList.contains("abierta")) return;
    cab.classList.remove("abierta"); menu.setAttribute("aria-expanded", "false");
    if (foco) menu.focus();
  }
  menu.addEventListener("click", function () {
    menu.setAttribute("aria-expanded", cab.classList.toggle("abierta"));
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrarMenu(true); });
  cab.addEventListener("focusout", function (e) { if (e.relatedTarget && !cab.contains(e.relatedTarget)) cerrarMenu(false); });
  window.matchMedia("(min-width:901px)").addEventListener("change", function () { cerrarMenu(false); });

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

  /* Planificador de lote: consumo semanal → canales recomendadas */
  var plan = $("[data-plan]");
  if (plan) {
    var REF = { "Vaca": 230, "Toro": 300, "Búfalo": 260 }, UTIL = 0.7;
    /* Fotos recortadas del material de FACTU: archivo, ancho y alto */
    var FOTO = { "Vaca": ["canal-vaca", 115, 520], "Toro": ["canal-toro", 71, 520], "Búfalo": ["canal-bufalo", 164, 520] };
    var f = $("form", plan), riel = $("[data-p-riel]"), rango = f.kg, previo = [];
    var canalFoto = function (a) {
      var d = FOTO[a];
      return '<img src="../assets/img/' + d[0] + '.webp" width="' + d[1] + '" height="' + d[2] + '" alt="" decoding="async">';
    };
    var calc = function () {
      var kg = +rango.value, frec = +$('input[name="frecuencia"]:checked', f).value;
      var an = $$('input[name="animal"]:checked', f).map(function (i) { return i.value; });
      if (!an.length) { an = ["Vaca"]; $('input[value="Vaca"]', f).checked = true; }
      var util = kg * frec, canalKg = util / UTIL, cada = canalKg / an.length, lista = [], total = 0, pesoTotal = 0, mix = [];
      an.forEach(function (a) {
        var n = Math.max(1, Math.round(cada / REF[a]));
        total += n; pesoTotal += n * REF[a]; mix.push(n + " " + a.toLowerCase());
        for (var i = 0; i < n; i++) lista.push(a);
      });
      return { kg: kg, frec: frec, an: an, total: total, peso: pesoTotal, util: Math.round(pesoTotal * UTIL), mix: mix, lista: lista,
        negocio: $('input[name="negocio"]:checked', f).value, ciudad: f.ciudad.value.trim(), fijo: f.fijo.checked };
    };
    var fmt = function (n) { return n.toLocaleString("es-VE"); };
    var pintarRiel = function (lista) {
      var total = lista.length;
      var alto = riel.clientHeight - 40, libre = riel.clientWidth, MAXV = 0;
      var ancho = function (a) { return Math.max(44, alto * FOTO[a][1] / FOTO[a][2]) + 8; };
      var ocupa = lista.reduce(function (t, a) { return t + ancho(a); }, 0);
      /* Si no caben todas, se reparte el sitio para que se vea cada tipo elegido */
      if (ocupa > libre || lista.length > 14) {
        libre -= 44;
        var cola = lista.map(function (a, k) { return { k: k, turno: k - lista.indexOf(a) }; });
        cola.sort(function (x, y) { return x.turno - y.turno || x.k - y.k; });
        while (MAXV < 14 && (libre -= ancho(lista[cola[MAXV].k])) >= -8) MAXV++;
        lista = cola.slice(0, MAXV).sort(function (x, y) { return x.k - y.k; }).map(function (c) { return lista[c.k]; });
      }
      var sobran = total - lista.length, vis = lista, hijos = $$(".canal", riel);
      vis.forEach(function (a, i) {
        var el = hijos[i];
        if (el && el.getAttribute("data-a") === a) { el.classList.remove("leve"); void el.offsetWidth; el.classList.add("leve"); return; }
        var nuevo = document.createElement("div"); nuevo.className = "canal"; nuevo.setAttribute("data-a", a);
        nuevo.style.animationDelay = (Math.max(0, i - previo.length) * 0.06) + "s";
        nuevo.innerHTML = canalFoto(a) + "<small>" + a + "</small>";
        if (el) riel.replaceChild(nuevo, el); else riel.insertBefore(nuevo, $(".camara__mas", riel));
      });
      hijos.slice(vis.length).forEach(function (el) { el.classList.add("sale"); setTimeout(function () { el.remove(); }, 340); });
      var mas = $(".camara__mas", riel);
      if (sobran) { if (!mas) { mas = document.createElement("span"); mas.className = "camara__mas"; riel.appendChild(mas); } mas.textContent = "+" + sobran; }
      else if (mas) mas.remove();
      previo = vis;
    };
    var actualizar = function () {
      var r = calc();
      $("[data-p-kg]").textContent = fmt(r.kg);
      rango.style.setProperty("--v", ((r.kg - rango.min) / (rango.max - rango.min) * 100) + "%");
      $("[data-p-total]").textContent = r.total;
      $("[data-p-total-txt]").textContent = (r.total === 1 ? "canal" : "canales") + " por despacho";
      $("[data-p-mix]").textContent = r.mix.join(" · ");
      $("[data-p-canal]").textContent = "≈ " + fmt(r.peso) + " kg";
      $("[data-p-util]").textContent = "≈ " + fmt(r.util) + " kg";
      $("[data-p-cubre]").textContent = r.frec === 1 ? "1 semana" : "2 semanas";
      pintarRiel(r.lista);
      var msg = "Hola FACTU, usé el planificador de su web:\n• Negocio: " + r.negocio + "\n• Vendo aprox. " + fmt(r.kg) + " kg de carne por semana" +
        "\n• Lote sugerido: " + r.mix.join(" + ") + " (≈ " + fmt(r.peso) + " kg en canal)" +
        "\n• Frecuencia: " + (r.frec === 1 ? "cada semana" : "cada 15 días") +
        "\n• Entrega en: " + (r.ciudad || "por definir") +
        (r.fijo ? "\n• Me interesa un pedido fijo" : "") + "\n¿Me confirman pesos, precio y disponibilidad?";
      var b = $("[data-p-enviar]"); b.href = wa(msg); b.target = "_blank"; b.rel = "noopener";
    };
    var pre = new URLSearchParams(location.search).get("canal");
    if (pre) $$('input[name="animal"]', f).forEach(function (i) { i.checked = i.value.toLowerCase() === pre.toLowerCase(); });
    f.addEventListener("input", actualizar); f.addEventListener("change", actualizar);
    actualizar();
  }
})();
