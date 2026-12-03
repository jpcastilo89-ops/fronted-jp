/* FACTU · interacciones y transiciones */
(function () {
  "use strict";
  var C = window.FACTU || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var desk = window.matchMedia("(min-width: 821px)");
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- WhatsApp ---------- */
  function wa(msg) { return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg || C.mensajeBase); }
  $$("[data-wa]").forEach(function (a) {
    a.href = wa(a.getAttribute("data-msg"));
    a.target = "_blank"; a.rel = "noopener";
  });
  var waTxt = $("[data-wa-txt]"); if (waTxt && C.whatsappVisible) waTxt.textContent = C.whatsappVisible;
  if (C.instagram) {
    var ig = $("[data-ig]"); ig.hidden = false;
    var iga = $("a", ig); iga.href = "https://instagram.com/" + C.instagram; iga.textContent = "@" + C.instagram;
  }
  var anio = $("[data-anio]"); if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Titulares línea a línea ---------- */
  $$("[data-split]").forEach(function (el) {
    var partes = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = partes.map(function (p) { return '<span class="linea"><span>' + p.trim() + "</span></span>"; }).join("");
  });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visto"); io.unobserve(e.target); } });
  }, { threshold: 0.25 });
  $$("[data-split]").forEach(function (el) { io.observe(el); });
  $$("[data-split] .linea>span").forEach(function (s, i) { s.style.transitionDelay = (i % 4) * 0.09 + "s"; });

  /* ---------- Navegación compacta ---------- */
  var nav = $("[data-nav]");
  addEventListener("scroll", function () { nav.classList.toggle("is-compacta", scrollY > 80); }, { passive: true });

  /* ---------- Cursor (solo ratón) ---------- */
  if (window.matchMedia("(pointer: fine)").matches && !reduce) {
    var cur = $(".cursor"), cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; cur.classList.add("is-on"); });
    (function loop() { cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22; cur.style.transform = "translate(" + cx + "px," + cy + "px)"; requestAnimationFrame(loop); })();
    document.addEventListener("mouseover", function (e) { cur.classList.toggle("is-grande", !!e.target.closest("a,button,.panel,label")); });
  }

  /* ---------- 2 · Paneles ---------- */
  var paneles = $$(".panel");
  function abrir(p) { paneles.forEach(function (x) { x.classList.toggle("is-open", x === p); }); }
  paneles.forEach(function (p) {
    p.addEventListener("click", function () { abrir(p); });
    p.addEventListener("focus", function () { abrir(p); });
    p.addEventListener("mouseenter", function () { if (desk.matches) abrir(p); });
  });

  /* ---------- 3 · Proceso ---------- */
  var pasos = $$(".proceso__pasos li"), fotos = $$(".foto"), num = $("[data-num]"), barra = $("[data-barra]"), actual = -1;
  function paso(i, prog) {
    if (i !== actual) {
      actual = i;
      pasos.forEach(function (li, k) { li.classList.toggle("is-activo", k === i); });
      fotos.forEach(function (f, k) { f.classList.toggle("is-activa", k <= i); f.style.zIndex = k; });
      num.textContent = "0" + (i + 1);
    }
    barra.style.transform = "scaleX(" + (prog != null ? Math.max(0.05, prog) : (i + 1) / 3) + ")";
  }
  paso(0);
  pasos.forEach(function (li, k) { li.addEventListener("click", function () { paso(k); }); });

  /* ---------- 4 · Frío ---------- */
  var frio = $(".frio"), termoTxt = $("[data-termo-txt]");
  termoTxt.textContent = "Conectando…";
  new IntersectionObserver(function (es, o) {
    es.forEach(function (e) {
      if (e.isIntersecting) { frio.classList.add("is-visto"); setTimeout(function () { termoTxt.textContent = "Frío constante"; }, reduce ? 0 : 1800); o.disconnect(); }
    });
  }, { threshold: 0.35 }).observe(frio);

  /* ---------- 5 · Mapa ---------- */
  var M = window.FACTU_MAPA, mapa = $("[data-mapa]");
  var destinos = ["Maracaibo", "Coro", "Barquisimeto", "Valencia", "Mérida", "San Cristóbal", "Barinas", "San Fernando", "Puerto Ayacucho", "Barcelona", "Maturín", "Ciudad Bolívar", "Ciudad Guayana"];
  var rutas = [];
  if (M && mapa) {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + M.w + " " + M.h);
    var g = document.createElementNS(ns, "g");
    M.dots.forEach(function (d) { var c = document.createElementNS(ns, "circle"); c.setAttribute("cx", d[0]); c.setAttribute("cy", d[1]); c.setAttribute("r", 3); c.setAttribute("class", "p"); g.appendChild(c); });
    svg.appendChild(g);
    var o = M.cities["Caracas"];
    destinos.forEach(function (n) {
      var d = M.cities[n]; if (!d) return;
      var mx = (o[0] + d[0]) / 2, my = (o[1] + d[1]) / 2 - Math.hypot(d[0] - o[0], d[1] - o[1]) * 0.22;
      var p = document.createElementNS(ns, "path");
      p.setAttribute("d", "M" + o[0] + "," + o[1] + " Q" + mx + "," + my + " " + d[0] + "," + d[1]);
      p.setAttribute("class", "ruta"); svg.appendChild(p);
      var c = document.createElementNS(ns, "circle"); c.setAttribute("cx", d[0]); c.setAttribute("cy", d[1]); c.setAttribute("r", 5); c.setAttribute("class", "ciudad"); svg.appendChild(c);
      rutas.push({ p: p, c: c, n: n });
    });
    ["pulso", "origen"].forEach(function (cl) { var c = document.createElementNS(ns, "circle"); c.setAttribute("cx", o[0]); c.setAttribute("cy", o[1]); c.setAttribute("r", 9); c.setAttribute("class", cl); svg.appendChild(c); });
    var t = document.createElementNS(ns, "text"); t.setAttribute("x", o[0] + 16); t.setAttribute("y", o[1] - 14); t.setAttribute("class", "t-origen"); t.textContent = "Caracas · origen"; svg.appendChild(t);
    mapa.appendChild(svg);
    var lista = $("[data-ciudades]");
    rutas.forEach(function (r) {
      var L = r.p.getTotalLength(); r.p.style.strokeDasharray = L; r.p.style.strokeDashoffset = reduce ? 0 : L;
      r.c.style.opacity = reduce ? 1 : 0;
      var li = document.createElement("li"); li.textContent = r.n; lista.appendChild(li); r.li = li;
      if (reduce) li.classList.add("on");
    });
    if (!reduce) new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; ob.disconnect();
        rutas.forEach(function (r, i) {
          setTimeout(function () {
            r.p.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.2,.7,.1,1)"; r.p.style.strokeDashoffset = 0;
            setTimeout(function () { r.c.style.transition = "opacity .4s"; r.c.style.opacity = 1; r.li.classList.add("on"); }, 900);
          }, 200 + i * 160);
        });
      });
    }, { threshold: 0.35 }).observe(mapa);
  }

  /* ---------- 6 · Pedido ---------- */
  var form = $("[data-pedido]"), cant = 4, out = $("[data-cantidad]");
  function flash(el, v) { if (el.textContent !== v) { el.textContent = v; el.classList.add("flash"); setTimeout(function () { el.classList.remove("flash"); }, 450); } }
  function datos() {
    var animales = $$('input[name="animal"]:checked', form).map(function (i) { return i.value; });
    return { animal: animales.length ? animales.join(" + ") : "Por definir", cant: cant, ciudad: form.ciudad.value.trim(), negocio: form.negocio.value.trim() };
  }
  function ticket() {
    var d = datos();
    flash($("[data-t-animal]"), d.animal);
    flash($("[data-t-cant]"), d.cant + (d.cant === 1 ? " canal" : " canales"));
    flash($("[data-t-ciudad]"), d.ciudad || "Por definir");
    flash($("[data-t-negocio]"), d.negocio || "—");
    out.textContent = d.cant;
    var msg = "Hola FACTU, quiero armar un lote:\n• Canal: " + d.animal + "\n• Cantidad aprox.: " + d.cant + (d.cant === 1 ? " canal" : " canales") +
      "\n• Entrega en: " + (d.ciudad || "por definir") + (d.negocio ? "\n• Negocio: " + d.negocio : "") + "\n¿Me pasan pesos y disponibilidad?";
    var b = $("[data-enviar]"); b.href = wa(msg); b.target = "_blank"; b.rel = "noopener";
  }
  form.addEventListener("input", ticket); form.addEventListener("change", ticket);
  $("[data-mas]").addEventListener("click", function () { cant = Math.min(99, cant + 1); ticket(); });
  $("[data-menos]").addEventListener("click", function () { cant = Math.max(1, cant - 1); ticket(); });
  ticket();

  /* ---------- Entrada + GSAP ---------- */
  var intro = $(".intro");
  var visto = false; try { visto = sessionStorage.getItem("factu-intro") === "1"; } catch (e) {}
  if (reduce || visto || !hasGsap) { intro.classList.add("is-fuera"); }

  if (!hasGsap || reduce) return;
  var gsap = window.gsap; gsap.registerPlugin(window.ScrollTrigger);

  var tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  if (!intro.classList.contains("is-fuera")) {
    try { sessionStorage.setItem("factu-intro", "1"); } catch (e) {}
    tl.from(".intro__marca img", { scale: .85, opacity: 0, duration: .6 })
      .from(".intro__temp", { opacity: 0, y: 8, duration: .4 }, "-=.3")
      .to(".intro__marca", { opacity: 0, duration: .3 }, "+=.25")
      .to(".intro__puerta--izq", { xPercent: -101, duration: 1.1, ease: "expo.inOut" }, "<")
      .to(".intro__puerta--der", { xPercent: 101, duration: 1.1, ease: "expo.inOut" }, "<")
      .add(function () { intro.classList.add("is-fuera"); });
  }
  tl.from(".hero__palabra>span", { yPercent: 110, duration: 1.2, stagger: .1 }, intro.classList.contains("is-fuera") ? 0 : "-=.6")
    .from(".hero__ventana", { clipPath: "inset(50% 0 50% 0)", duration: 1.3, ease: "expo.inOut" }, "<")
    .from(".hero__ventana img", { scale: 1.5, duration: 1.6 }, "<")
    .from(".hero__eyebrow, .hero__pie, .hero__scroll, .nav", { opacity: 0, y: 20, duration: .9, stagger: .08 }, "-=.9");

  /* Red de seguridad: si el navegador congela la animación, mostrar todo igual */
  setTimeout(function () { if (tl.progress() < 1) { tl.progress(1); intro.classList.add("is-fuera"); } }, 4500);

  var mm = gsap.matchMedia();
  mm.add("(min-width: 821px)", function () {
    /* Hero: la ventana crece hasta llenar la pantalla y el camión avanza */
    var v = $(".hero__ventana");
    gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "+=130%", scrub: .8, pin: ".hero__pin", invalidateOnRefresh: true } })
      .to(".hero__palabra--a", { xPercent: -60, opacity: 0, ease: "none" }, 0)
      .to(".hero__palabra--b", { xPercent: 60, opacity: 0, ease: "none" }, 0)
      .to(".hero__eyebrow, .hero__pie, .hero__scroll", { opacity: 0, y: -30, ease: "none", duration: .4 }, 0)
      .to(v, { scale: function () { var r = v.getBoundingClientRect(); return Math.max(innerWidth / r.width, innerHeight / r.height) * 1.02; }, borderRadius: 0, ease: "power2.inOut" }, 0)
      .to(".hero__ventana img", { scale: 1, xPercent: 8, ease: "none" }, 0);

    /* Proceso: escena fija, tres pasos */
    ScrollTrigger.create({ trigger: ".proceso", start: "top top", end: "+=220%", pin: ".proceso__pin", scrub: true,
      onUpdate: function (s) { paso(Math.min(2, Math.floor(s.progress * 3)), s.progress); } });

    /* Paneles entran escalonados */
    gsap.from(".panel", { y: 80, opacity: 0, duration: 1.1, stagger: .12, ease: "expo.out", scrollTrigger: { trigger: ".paneles", start: "top 80%" } });
  });
  mm.add("(max-width: 820px)", function () {
    gsap.to(".hero__ventana img", { yPercent: 12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    var i = 0, id = null;
    ScrollTrigger.create({ trigger: ".proceso", start: "top 60%", end: "bottom 20%",
      onToggle: function (s) { clearInterval(id); if (s.isActive) id = setInterval(function () { i = (i + 1) % 3; paso(i); }, 2600); } });
    return function () { clearInterval(id); };
  });

  /* Frío: la imagen se abre como una persiana */
  gsap.from(".frio__media", { clipPath: "inset(0 100% 0 0)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: ".frio", start: "top 70%" } });
  gsap.fromTo(".frio__media img", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".frio", start: "top bottom", end: "bottom top", scrub: true } });

  /* Cinta del cierre se mueve con el scroll */
  gsap.fromTo("[data-cinta]", { xPercent: 0 }, { xPercent: -45, ease: "none", scrollTrigger: { trigger: ".cierre", start: "top bottom", end: "bottom bottom", scrub: .6 } });

  /* Ticket y mapa aparecen */
  gsap.from(".ticket", { y: 60, rotate: -2, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".pedido", start: "top 70%" } });
  gsap.from(".mapa svg", { opacity: 0, scale: .96, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".mapa", start: "top 80%" } });

  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
