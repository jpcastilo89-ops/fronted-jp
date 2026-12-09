/* Monte & Moro · interacciones de la propuesta v2 */
(function () {
  "use strict";
  var C = window.MM_CONFIG, WA = window.MM_WA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Enlaces ---------- */
  function wireLinks(root) {
    $$("[data-wa]", root).forEach(function (a) { a.href = WA(a.getAttribute("data-wa")); });
    $$("[data-href]", root).forEach(function (a) { a.href = C[a.getAttribute("data-href")]; });
  }
  wireLinks();

  /* ---------- Iconos de línea ---------- */
  var ICON = {
    gota: '<svg viewBox="0 0 120 120"><path d="M60 10C76 34 92 52 92 72a32 32 0 0 1-64 0c0-20 16-38 32-62z"/><path class="acc" d="M46 76a15 15 0 0 0 14 14"/></svg>',
    pipa: '<svg viewBox="0 0 120 120"><ellipse cx="52" cy="22" rx="30" ry="8"/><path d="M22 22v74c0 4.4 13.4 8 30 8s30-3.6 30-8V22"/><path d="M22 47c0 4.4 13.4 8 30 8s30-3.6 30-8M22 73c0 4.4 13.4 8 30 8s30-3.6 30-8"/><path d="M82 62h14v8h-6v6"/><path class="acc" d="M93 84c3 5 5 8 5 10a5 5 0 0 1-10 0c0-2 2-5 5-10z"/></svg>',
    filtro: '<svg viewBox="0 0 120 120"><ellipse cx="60" cy="24" rx="28" ry="9"/><path d="M32 24v66c0 5 12.5 9 28 9s28-4 28-9V24"/><path d="M40 34v52M50 36v54M60 36v55M70 36v54M80 34v52"/><circle class="acc" cx="60" cy="24" r="7"/></svg>',
    bateria: '<svg viewBox="0 0 120 120"><rect x="16" y="34" width="88" height="60" rx="6"/><path d="M30 34v-8h14v8M76 34v-8h14v8"/><path class="acc" d="M31 60h12M37 54v12M77 60h12"/><path d="M16 46h88"/></svg>',
    bomba: '<svg viewBox="0 0 120 120"><rect x="40" y="36" width="40" height="70" rx="12"/><path d="M48 36V22h24v14M54 22V10M66 22v-8h8"/><path d="M48 50h24" /><path class="acc" d="M56 66l8-4-4 12 8-4"/></svg>',
    lavado: '<svg viewBox="0 0 120 120"><path d="M14 82h92v-14l-10-4-12-18H38L26 64l-12 4z"/><circle cx="34" cy="84" r="9"/><circle cx="86" cy="84" r="9"/><path d="M40 64l6-12h28l6 12z"/><circle class="acc" cx="30" cy="30" r="7"/><circle class="acc" cx="48" cy="20" r="4"/><circle class="acc" cx="62" cy="32" r="5"/></svg>',
    tractor: '<svg viewBox="0 0 120 120"><circle cx="36" cy="78" r="22"/><circle cx="36" cy="78" r="7"/><circle cx="92" cy="88" r="12"/><path d="M26 56V24h30l8 32h28l6 20"/><path d="M58 78h22M86 56V40"/><path class="acc" d="M86 40c0-6 4-8 4-12"/></svg>',
    botella: '<svg viewBox="0 0 120 120"><path d="M50 10h20v12l8 10v74H42V32l8-10z"/><path d="M42 52h36v34H42z"/><path class="acc" d="M54 64h12M54 72h8"/></svg>',
    engranaje: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="18"/><path d="M60 14v14M60 92v14M14 60h14M92 60h14M27 27l10 10M83 83l10 10M27 93l10-10M83 37l10-10"/><circle cx="60" cy="60" r="34"/><circle class="acc" cx="60" cy="60" r="5"/></svg>'
  };
  function drawIcon(el, name) {
    el.innerHTML = ICON[name] || ICON.gota;
    $$("path,circle,rect,ellipse,line,polyline", el).forEach(function (p) {
      var len = 600; try { len = Math.ceil(p.getTotalLength()) + 2; } catch (e) {}
      p.style.setProperty("--len", len);
    });
  }

  /* ---------- Toast ---------- */
  var toastT;
  function toast(msg) { var t = $("#toast"); t.textContent = msg; t.classList.add("is-on"); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("is-on"); }, 2200); }

  /* ---------- Precarga ---------- */
  var loader = $("#loader"), bar = $("#loaderBar"), loaded = false;
  if (bar) requestAnimationFrame(function () { bar.style.width = "70%"; });
  function finishLoad() {
    if (loaded) return; loaded = true;
    if (bar) bar.style.width = "100%";
    setTimeout(function () { loader && loader.classList.add("is-done"); revealHero(); }, reduce ? 0 : 350);
  }
  window.addEventListener("load", finishLoad);
  setTimeout(finishLoad, 2200);

  /* ---------- Aparición al hacer scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .12 }) : null;
  function observeIn(root) {
    $$("[data-in]", root).forEach(function (el, i) {
      if (el.closest(".hero")) return;
      var sib = el.parentElement ? $$(":scope > [data-in]", el.parentElement).indexOf(el) : 0;
      el.style.setProperty("--d", (Math.max(0, sib) * 0.09) + "s");
      io ? io.observe(el) : el.classList.add("is-in");
    });
  }
  function revealHero() {
    $$(".hero [data-in]").forEach(function (el, i) { el.style.setProperty("--d", (i * 0.08) + "s"); el.classList.add("is-in"); });
    $$(".hero__title .line").forEach(function (l, i) {
      if (!reduce && l.animate) l.animate([{ transform: "translateY(100%)" }, { transform: "none" }], { duration: 1100, delay: 120 + i * 110, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    });
    var hm = $(".hero__media");
    if (hm && !reduce && hm.animate) hm.animate([{ opacity: 0, transform: "translateY(40px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 1300, delay: 150, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    countUp();
  }
  function countUp() {
    $$("[data-count]").forEach(function (el) {
      var to = +el.getAttribute("data-count"); if (reduce || !to) { el.textContent = to; return; }
      var t0 = performance.now();
      (function f(now) { var x = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - x, 3))); if (x < 1) requestAnimationFrame(f); })(t0);
    });
  }

  /* ---------- Navegación ---------- */
  var nav = $("#nav");
  var menuBtn = $("#menuBtn"), menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open); menuBtn.setAttribute("aria-expanded", open); menu.setAttribute("aria-hidden", !open);
    document.body.classList.toggle("no-scroll", open);
  }
  menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("is-open")); });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });

  /* ---------- Vídeos: solo cuando se ven ---------- */
  var heroVideo = $("#heroVideo");
  var vids = (heroVideo ? [heroVideo] : []).concat($$("video[data-autoplay]"));
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduce) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); p && p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: .2 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- Parallax del hero ---------- */
  var depthEls = $$(".hero [data-depth]"), mx = 0, my = 0, cx = 0, cy = 0, raf = 0;
  if (finePointer && !reduce && $(".hero")) {
    $(".hero").addEventListener("pointermove", function (e) {
      mx = (e.clientX / innerWidth - .5); my = (e.clientY / innerHeight - .5);
      if (!raf) raf = requestAnimationFrame(tick);
    });
  }
  function tick() {
    cx += (mx - cx) * .08; cy += (my - cy) * .08;
    depthEls.forEach(function (el) { var d = +el.getAttribute("data-depth"); el.style.transform = "translate3d(" + (-cx * 40 * d) + "px," + (-cy * 30 * d) + "px,0)"; });
    raf = (Math.abs(mx - cx) > .001 || Math.abs(my - cy) > .001) ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- Scroll: mensaje, nav, sección activa ---------- */
  var msg = $("#mensaje"), rows = $$(".message__row"), photo = $("#msgPhoto"), ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    nav.classList.toggle("is-solid", y > 20);
    if (reduce || !msg) return;
    var r = msg.getBoundingClientRect(), total = msg.offsetHeight - innerHeight;
    if (r.top < innerHeight && r.bottom > 0) {
      var p = Math.min(1, Math.max(0, -r.top / total));
      rows.forEach(function (row) {
        var dir = +row.getAttribute("data-dir"), w = row.firstElementChild.offsetWidth - innerWidth;
        var x = dir > 0 ? -w * (1 - p) * .55 : -w * p * .55;
        row.style.transform = "translate3d(" + x + "px,0,0)";
      });
      photo.style.transform = "scale(" + (0.82 + p * 0.3) + ") rotate(" + (-4 + p * 6) + "deg)";
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- Lightbox del proceso ---------- */
  var closeLb = function () {};
  var lb = $("#lightbox"), lbv = $("#lbVideo"), seq = ["assets/video/jarra.mp4", "assets/video/embudo.mp4", "assets/video/tambor.mp4"], si = 0;
  if ($("#playBtn")) (function () {
  function playSeq() { lbv.src = seq[si]; var p = lbv.play(); p && p.catch(function () {}); }
  lbv.addEventListener("ended", function () { si = (si + 1) % seq.length; playSeq(); });
  $("#playBtn").addEventListener("click", function () { si = 0; lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); playSeq(); $(".lightbox__close").focus(); });
  closeLb = function () { lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true"); lbv.pause(); document.body.classList.remove("no-scroll"); };
  $$("[data-close]", lb).forEach(function (b) { b.addEventListener("click", closeLb); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  })();

  /* ---------- ACEITES ---------- */
  if ($("#oilCanvas")) (function () {
  var OILS = C.aceites, oilIdx = 0, vehSel = null, drumCache = {};
  function drumCanvas(o) { if (!drumCache[o.id]) drumCache[o.id] = window.MMDrum(o); return drumCache[o.id]; }
  var oilCanvas = $("#oilCanvas"), octx = oilCanvas.getContext("2d");
  var sw = $("#swatches"), drumsBox = $("#drums");
  OILS.forEach(function (o, i) {
    var b = document.createElement("button");
    b.className = "swatch"; b.style.setProperty("--c", o.punto); b.setAttribute("role", "radio");
    b.setAttribute("aria-label", o.marca + " " + o.sae + (o.sub ? " " + o.sub : "") + " " + o.tipo);
    b.addEventListener("click", function () { selectOil(i); });
    sw.appendChild(b);
    var card = document.createElement("button");
    card.className = "drum"; card.setAttribute("aria-label", "Ver " + b.getAttribute("aria-label"));
    card.innerHTML = '<canvas width="400" height="500" aria-hidden="true"></canvas><p>' + o.marca + " " + o.sae + (o.sub ? " " + o.sub : "") + "<span>" + o.tipo.toLowerCase() + "</span></p>";
    card.addEventListener("click", function () { selectOil(i); $("#oilStage").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); });
    drumsBox.appendChild(card);
  });
  function paintDrums() {
    OILS.forEach(function (o, i) {
      var cv = $$(".drum canvas")[i], g = cv.getContext("2d");
      g.clearRect(0, 0, 400, 500); g.drawImage(drumCanvas(o), 0, 0, 400, 500);
    });
    paintMain();
  }
  function paintMain() { octx.clearRect(0, 0, 800, 1000); octx.drawImage(drumCanvas(OILS[oilIdx]), 0, 0); }
  function oilLabel(o) { return o.marca + " " + o.sae + (o.sub ? " " + o.sub : ""); }
  function selectOil(i, silent) {
    oilIdx = i; var o = OILS[i];
    $$(".swatch").forEach(function (b, j) { b.setAttribute("aria-checked", j === i); b.tabIndex = j === i ? 0 : -1; });
    $$(".drum").forEach(function (b, j) { b.setAttribute("aria-current", j === i); });
    $("#oilName").textContent = oilLabel(o).toUpperCase();
    $("#oilType").textContent = o.tipo.toLowerCase();
    $("#oilDesc").textContent = o.desc;
    $("#oilSpecTipo").textContent = o.tipo;
    $("#oilSpecUso").textContent = o.uso;
    $("#oilWa").href = WA("Hola Monte Moro, quiero aceite " + oilLabel(o) + " " + o.tipo.toLowerCase() + " a granel" + (vehSel ? " para mi " + vehName(vehSel).toLowerCase() : "") + ". ¿Precio por litro y disponibilidad?");
    if (silent || reduce) { paintMain(); return; }
    oilCanvas.classList.add("is-swap");
    setTimeout(function () { paintMain(); oilCanvas.classList.remove("is-swap"); }, 260);
  }
  sw.addEventListener("keydown", function (e) {
    var d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return; e.preventDefault(); var n = (oilIdx + d + OILS.length) % OILS.length; selectOil(n); $$(".swatch")[n].focus();
  });
  function vehName(id) { for (var i = 0; i < C.vehiculos.length; i++) if (C.vehiculos[i].id === id) return C.vehiculos[i].nombre; return ""; }
  var chips = $("#vehChips");
  C.vehiculos.forEach(function (v) {
    var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = v.nombre; b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () {
      vehSel = vehSel === v.id ? null : v.id;
      $$(".chip", chips).forEach(function (c) { c.setAttribute("aria-pressed", c === b && vehSel ? "true" : "false"); });
      var first = -1;
      $$(".swatch").forEach(function (s, j) {
        var m = vehSel && OILS[j].para.indexOf(vehSel) > -1;
        s.classList.toggle("is-match", !!m); s.classList.toggle("is-dim", !!vehSel && !m);
        if (m && first < 0) first = j;
      });
      $$(".drum").forEach(function (d, j) { d.style.opacity = vehSel && OILS[j].para.indexOf(vehSel) < 0 ? ".35" : ""; });
      var n = $$(".swatch.is-match").length;
      $("#vehNote").textContent = vehSel ? (n + " aceite" + (n === 1 ? "" : "s") + " para " + v.nombre.toLowerCase() + ". Orientativo: te confirmamos el exacto por WhatsApp.") : "Orientativo. Te confirmamos el aceite exacto por WhatsApp.";
      if (first > -1) selectOil(first); else selectOil(oilIdx, true);
    });
    chips.appendChild(b);
  });
  // giro con el cursor / dedo
  var stage = $("#oilStage");
  function tilt(e) {
    var r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    oilCanvas.style.transform = "rotateY(" + (x * 34) + "deg) rotateX(" + (-y * 14) + "deg) translateZ(0)";
  }
  if (!reduce) {
    stage.addEventListener("pointermove", tilt);
    stage.addEventListener("pointerleave", function () { oilCanvas.style.transform = ""; });
  }
  $("#oilAdd").addEventListener("click", function () { var o = OILS[oilIdx]; addToCart("oil-" + o.id, "Aceite " + oilLabel(o) + " " + o.tipo.toLowerCase(), "a granel", 4, "L"); });
  var go = function () { paintDrums(); selectOil(0, true); };
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("900 40px Shoulders"), document.fonts.load("600 20px 'Inter Tight'")]).then(go, go); else go();
  })();

  /* ---------- SERVICIOS ---------- */
  var svcList = $("#svcList"), svcIdx = 0, sede = C.sedes[0].id;
  try { sede = localStorage.getItem("mm-sede") || sede; } catch (e) {}
  if (svcList) C.servicios.forEach(function (s, i) {
    var li = document.createElement("li");
    li.innerHTML = '<button role="tab" aria-selected="false"><span><b>' + s.nombre + "</b><small>" + s.sub + "</small></span><i></i></button>";
    li.firstChild.addEventListener("click", function () { selectSvc(i); });
    svcList.appendChild(li);
  });
  if (svcList) svcList.setAttribute("role", "tablist");
  function sedeChips(box, onPick) {
    box.innerHTML = "";
    C.sedes.forEach(function (s) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = s.nombre; b.setAttribute("aria-pressed", s.id === sede);
      b.addEventListener("click", function () { sede = s.id; try { localStorage.setItem("mm-sede", sede); } catch (e) {} $$(".chip", box).forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); onPick && onPick(); });
      box.appendChild(b);
    });
  }
  function sedeName() { for (var i = 0; i < C.sedes.length; i++) if (C.sedes[i].id === sede) return C.sedes[i].nombre; return ""; }
  function svcWa() { if (!$("#svcWa")) return; var s = C.servicios[svcIdx]; $("#svcWa").href = WA("Hola Monte Moro, quiero agendar: " + s.nombre.toLowerCase() + " en la sede " + sedeName() + ". ¿Qué día tienen disponible?"); }
  function selectSvc(i) {
    svcIdx = i; var s = C.servicios[i];
    $$("button", svcList).forEach(function (b, j) { b.setAttribute("aria-selected", j === i); });
    $("#svcName").textContent = s.nombre.toUpperCase();
    $("#svcKicker").textContent = s.sub;
    $("#svcIdeal").textContent = s.ideal; $("#svcIncluye").textContent = s.incluye; $("#svcPago").textContent = s.pago;
    drawIcon($("#svcIcon"), s.icono); svcWa();
  }
  if (svcList) { sedeChips($("#svcSede"), svcWa); selectSvc(0); }

  /* ---------- Calculadora ---------- */
  if ($("#calcForm")) (function () {
  var nextDate = null;
  function num(id) { var v = ($(id).value || "").replace(/[^\d]/g, ""); return v ? +v : NaN; }
  function fmt(n) { return n.toLocaleString("es-VE"); }
  function calc() {
    var last = num("#kmLast"), now = num("#kmNow"), day = num("#kmDay"), every = +$("#kmEvery").value;
    var fg = $("#gaugeFg"), res = $("#calcResult"), sub = $("#calcSub"), ics = $("#calcIcs");
    if (isNaN(last) || isNaN(now) || now < last) { fg.style.strokeDashoffset = 267; res.textContent = "Rellena tus datos"; sub.textContent = "Te quedan — km"; ics.disabled = true; nextDate = null; return; }
    var used = now - last, left = every - used, pct = Math.min(1, used / every);
    fg.style.strokeDashoffset = 267 * (1 - pct);
    fg.style.stroke = pct >= 1 ? "#ff6b5b" : pct > .8 ? "#E8962A" : "#7FB3F0";
    if (left <= 0) { res.textContent = "¡Ya te toca!"; sub.textContent = "Te pasaste " + fmt(-left) + " km"; nextDate = new Date(); }
    else if (!isNaN(day) && day > 0) {
      var d = Math.ceil(left / day); nextDate = new Date(Date.now() + d * 864e5);
      res.textContent = nextDate.toLocaleDateString("es-VE", { day: "numeric", month: "long" });
      sub.textContent = "En unos " + d + " días · te quedan " + fmt(left) + " km";
    } else { res.textContent = fmt(left) + " km"; sub.textContent = "Añade tus km diarios para ver la fecha"; nextDate = null; }
    ics.disabled = !nextDate;
    $("#calcWa").href = WA("Hola Monte Moro, quiero agendar mi cambio de aceite" + (nextDate ? " para el " + nextDate.toLocaleDateString("es-VE", { day: "numeric", month: "long" }) : "") + ". Llevo " + fmt(used) + " km desde el último cambio.");
  }
  $$("#calcForm input, #calcForm select").forEach(function (el) {
    el.addEventListener("input", function () {
      if (el.tagName === "INPUT") { var raw = el.value.replace(/[^\d]/g, ""); el.value = raw ? fmt(+raw) : ""; }
      calc();
    });
  });
  $("#calcForm").addEventListener("submit", function (e) { e.preventDefault(); });
  $("#calcWa").href = WA("Hola Monte Moro, quiero agendar mi cambio de aceite.");
  $("#calcIcs").addEventListener("click", function () {
    if (!nextDate) return;
    var d = nextDate, pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Monte Moro//Cambio de aceite//ES", "BEGIN:VEVENT",
      "UID:" + Date.now() + "@montemoro", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART;VALUE=DATE:" + ds, "SUMMARY:Cambio de aceite · Monte & Moro", "DESCRIPTION:Escríbenos por WhatsApp para agendarlo: https://wa.me/" + C.whatsapp,
      "BEGIN:VALARM", "TRIGGER:-P2D", "ACTION:DISPLAY", "DESCRIPTION:Se acerca tu cambio de aceite", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "cambio-de-aceite.ics";
    document.body.appendChild(a); a.click(); a.remove(); toast("Recordatorio descargado");
  });
  })();

  /* ---------- Tienda ---------- */
  var prodBox = $("#products");
  if (prodBox) C.productos.forEach(function (p) {
    var art = document.createElement("article"); art.className = "prod"; art.setAttribute("data-in", "");
    art.innerHTML = '<span class="tag tag--soft">' + p.tag + '</span><div class="prod__icon" aria-hidden="true">' + (ICON[p.icono] || "") + "</div><h3>" + p.nombre + "</h3><p>" + p.detalle + '</p><button class="round" aria-label="Añadir ' + p.nombre + ' a mi pedido"><svg viewBox="0 0 16 16"><path d="M8 2v12M2 8h12"/></svg></button>';
    art.querySelector(".round").addEventListener("click", function () { addToCart(p.id, p.nombre, p.detalle, 1, "u"); });
    prodBox.appendChild(art);
  });
  // litros a granel
  if ($(".qty")) (function () {
  var liters = 4, qOut = $(".qty output");
  $$(".qty [data-q]").forEach(function (b) { b.addEventListener("click", function () { liters = Math.max(1, Math.min(208, liters + +b.getAttribute("data-q"))); qOut.textContent = liters + " L"; }); });
  $(".qty__add").addEventListener("click", function () { addToCart("granel", "Aceite a granel", "Oilven o LMV", liters, "L"); });
  })();
  // Cashea
  function cashea() {
    var amt = +$("#csAmount").value, ini = +$("#csInit").value / 100, today = amt * ini, q = (amt - today) / 3;
    $("#csAmountOut").textContent = "$" + amt; $("#csInitOut").textContent = Math.round(ini * 100) + " %";
    $("#csToday").textContent = "$" + today.toFixed(today % 1 ? 2 : 0); $("#csQuota").textContent = "$" + q.toFixed(q % 1 ? 2 : 0);
  }
  if ($("#csAmount")) { $("#csAmount").addEventListener("input", cashea); $("#csInit").addEventListener("input", cashea); cashea(); }

  /* ---------- Marcas ---------- */
  var track = $("#brandTrack"), html = C.marcas.map(function (m) { return "<span>" + m + "</span>"; }).join("");
  if (track) track.innerHTML = html + html;

  /* ---------- Sedes ---------- */
  $("#sedesList").innerHTML = C.sedes.map(function (s) {
    return '<article class="sede"><h3>' + s.nombre + "</h3><p>" + s.direccion + "</p><p>" + s.telefono + (s.horario ? " · " + s.horario : " · Horario próximamente") + '</p><a class="btn btn--light" href="' + s.maps + '" target="_blank" rel="noopener">Cómo llegar</a></article>';
  }).join("");

  var locs = $("#locsGrid");
  if (locs) locs.innerHTML = C.sedes.map(function (s, i) {
    var q = encodeURIComponent("Monte Moro Autoservicios " + s.direccion);
    return '<article class="loc" data-in><div class="loc__map"><iframe title="Mapa de la sede ' + s.nombre + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + q + '&output=embed"></iframe></div>' +
      '<div class="loc__info"><span class="loc__n">0' + (i + 1) + '</span><h2>' + s.nombre + '</h2><p>' + s.direccion + '</p>' +
      '<dl><div><dt>Teléfono</dt><dd><a href="tel:' + s.telefono.replace(/\s/g, "") + '">' + s.telefono + '</a></dd></div><div><dt>Horario</dt><dd>' + (s.horario || "Próximamente") + '</dd></div></dl>' +
      '<div class="loc__actions"><a class="btn btn--dark" href="' + s.maps + '" target="_blank" rel="noopener">Cómo llegar</a><a class="btn btn--ghost" href="' + WA("Hola Monte Moro, voy a la sede " + s.nombre + ". ¿Están abiertos?") + '" target="_blank" rel="noopener">Escribir</a></div></div></article>';
  }).join("");

  /* ---------- Mi pedido ---------- */
  var KEY = "mm-pedido", cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  var drawer = $("#drawer"), lastFocus = null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function count() { return cart.length; }
  function addToCart(id, name, det, qty, unit) {
    var it = null; cart.forEach(function (c) { if (c.id === id) it = c; });
    if (it) it.qty += qty; else cart.push({ id: id, name: name, det: det, qty: qty, unit: unit });
    save(); renderCart(); toast("Añadido a tu pedido");
    var nc = $("#navCount"); nc.classList.remove("bump"); void nc.offsetWidth; nc.classList.add("bump"); setTimeout(function () { nc.classList.remove("bump"); }, 400);
  }
  function renderCart() {
    var n = count();
    $("#navCount").textContent = n; if ($("#storeCount")) $("#storeCount").textContent = n + (n === 1 ? " ARTÍCULO" : " ARTÍCULOS");
    $("#cartEmpty").style.display = n ? "none" : "block";
    $("#cartList").innerHTML = cart.map(function (c, i) {
      return '<li><b>' + c.name + "</b><small>" + c.det + '</small><div class="ctl"><button data-i="' + i + '" data-d="-1" aria-label="Quitar uno">−</button><span>' + c.qty + (c.unit === "L" ? " L" : "") + '</span><button data-i="' + i + '" data-d="1" aria-label="Añadir uno">+</button></div></li>';
    }).join("");
    var lines = cart.map(function (c) { return "• " + c.name + " — " + c.qty + (c.unit === "L" ? " litros" : " ud.") + (c.det ? " (" + c.det + ")" : ""); });
    var car = $("#cartCar").value.trim();
    var txt = "Hola Monte Moro, quiero hacer este pedido para recoger en la sede " + sedeName() + ":\n" + lines.join("\n") + (car ? "\nVehículo: " + car : "") + ($("#cartCashea").checked ? "\nQuiero pagar con Cashea." : "") + "\n¿Me confirman precio y disponibilidad?";
    var send = $("#cartSend"); send.href = WA(txt); send.classList.toggle("is-disabled", !n);
    if (!n) send.setAttribute("aria-disabled", "true"); else send.removeAttribute("aria-disabled");
  }
  $("#cartList").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    var i = +b.getAttribute("data-i"), d = +b.getAttribute("data-d"), c = cart[i];
    c.qty += d; if (c.qty <= 0) cart.splice(i, 1); save(); renderCart();
  });
  $("#cartCar").addEventListener("input", renderCart); $("#cartCashea").addEventListener("change", renderCart);
  $("#cartSend").addEventListener("click", function (e) { if (!count()) { e.preventDefault(); toast("Añade algo a tu pedido primero"); } });
  sedeChips($("#cartSede"), function () { renderCart(); svcWa(); sedeChips($("#svcSede"), svcWa); });
  function openDrawer() { lastFocus = document.activeElement; drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); setTimeout(function () { $(".drawer [data-close].round").focus(); }, 50); }
  function closeDrawer() { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); lastFocus && lastFocus.focus(); }
  $("#navPedido").addEventListener("click", openDrawer); if ($("#storeOpen")) $("#storeOpen").addEventListener("click", openDrawer);
  $$("[data-close]", drawer).forEach(function (b) { b.addEventListener("click", closeDrawer); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeDrawer(); closeLb(); setMenu(false); } });
  renderCart();

  /* ---------- Cambio de página suave ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    var href = a.getAttribute("href");
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;
    var here = location.pathname.split("/").pop() || "index.html";
    if (href.split("#")[0] === here && href.indexOf("#") > -1) return;
    e.preventDefault(); setMenu(false);
    document.body.classList.add("is-leaving");
    setTimeout(function () { location.href = href; }, 420);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("is-leaving"); });

  /* ---------- Arranque ---------- */
  observeIn(document);
  onScroll();
})();
