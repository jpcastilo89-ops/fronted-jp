/* La carta: categorías, añadir platos y enviar el pedido por WhatsApp. Sin librerías. */
(function () {
  var CARTA = window.MADREVIEJA_CARTA, D = window.MADREVIEJA;
  var raiz = document.getElementById("carta");
  if (!CARTA || !raiz) return;
  var cats = raiz.querySelector("[data-cats]"), lista = raiz.querySelector("[data-lista]");
  var lineas = raiz.querySelector("[data-lineas]"), vacio = raiz.querySelector("[data-vacio]"), pie = raiz.querySelector("[data-pie]");
  var total = raiz.querySelector("[data-total]"), enviar = raiz.querySelector("[data-enviar]");
  var flot = raiz.querySelector("[data-abrir-pedido]"), cuenta = raiz.querySelector("[data-cuenta]"), totalFlot = raiz.querySelector("[data-total-flot]");
  var panel = raiz.querySelector("[data-pedido]");
  var CLAVE = "madrevieja-pedido";

  function precio(p) { return "$ " + p.toFixed(2).replace(".", ","); }
  function id(c, i) { return c + "·" + i; }
  var porId = {};
  CARTA.forEach(function (c, ci) { c.platos.forEach(function (p, pi) { porId[id(ci, pi)] = p; }); });

  /* Pedido guardado en este navegador (si se puede) */
  var pedido = {};
  try { pedido = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { pedido = {}; }
  Object.keys(pedido).forEach(function (k) { if (!porId[k] || pedido[k] < 1) delete pedido[k]; });
  function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch (e) {} }

  /* Categorías */
  var actual = 0;
  CARTA.forEach(function (c, ci) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = c.categoria; b.setAttribute("data-cat", ci);
    b.addEventListener("click", function () { mostrar(ci, true); });
    cats.appendChild(b);
  });

  function boton(k) {
    var n = pedido[k] || 0;
    if (!n) return '<button type="button" class="plato__mas" data-mas="' + k + '" aria-label="Añadir ' + porId[k].n + '">+</button>';
    return '<span class="plato__cant"><button type="button" data-menos="' + k + '" aria-label="Quitar uno de ' + porId[k].n + '">−</button><b aria-live="polite">' + n + '</b><button type="button" data-mas="' + k + '" aria-label="Añadir otro ' + porId[k].n + '">+</button></span>';
  }
  function esc(t) { return t.replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); }

  function mostrar(ci, animar) {
    actual = ci;
    cats.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-cat") === ci)); });
    var c = CARTA[ci], html = '<h3 class="carta__cat">' + esc(c.categoria) + ' <span>' + c.platos.length + '</span></h3><ul class="platos">';
    c.platos.forEach(function (p, pi) {
      var k = id(ci, pi);
      html += '<li class="plato" style="--i:' + pi + '"><div class="plato__linea"><span class="plato__nombre">' + esc(p.n) + '</span><span class="corte__puntos" aria-hidden="true"></span><span class="plato__precio">' + precio(p.p) + '</span></div>' +
        (p.d ? '<p class="plato__desc">' + esc(p.d) + '</p>' : '') + '<div class="plato__accion" data-accion="' + k + '">' + boton(k) + '</div></li>';
    });
    lista.innerHTML = html + "</ul>";
    if (animar) { lista.classList.remove("entra"); void lista.offsetWidth; lista.classList.add("entra"); }
    var activo = cats.querySelector('[aria-pressed="true"]');
    if (activo && activo.scrollIntoView && animar) activo.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  function cambiar(k, delta) {
    pedido[k] = Math.max(0, (pedido[k] || 0) + delta);
    if (!pedido[k]) delete pedido[k];
    guardar(); pintarPedido();
    var cel = lista.querySelector('[data-accion="' + k + '"]');
    if (cel) { cel.innerHTML = boton(k); var f = cel.querySelector(delta > 0 ? "[data-mas]" : "[data-menos],[data-mas]"); if (f) f.focus(); }
  }

  function texto() {
    var t = "Hola Madrevieja, quiero hacer este pedido:\n", suma = 0;
    Object.keys(pedido).forEach(function (k) { var p = porId[k]; suma += p.p * pedido[k]; t += "• " + pedido[k] + " × " + p.n + " (" + precio(p.p) + ")\n"; });
    var modo = raiz.querySelector('input[name="modo"]:checked');
    t += "\nTotal de referencia: " + precio(suma) + "\n" + (modo ? modo.value : "") + "\nNombre: \nHora: ";
    return t;
  }

  function pintarPedido() {
    var ks = Object.keys(pedido), n = 0, suma = 0, html = "";
    ks.forEach(function (k) {
      var p = porId[k], q = pedido[k]; n += q; suma += p.p * q;
      html += '<li class="linea"><span class="linea__q">' + q + '×</span><span class="linea__n">' + esc(p.n) + '</span><span class="linea__p">' + precio(p.p * q) + '</span>' +
        '<span class="linea__btns"><button type="button" data-menos="' + k + '" aria-label="Quitar uno de ' + esc(p.n) + '">−</button><button type="button" data-mas="' + k + '" aria-label="Añadir otro ' + esc(p.n) + '">+</button></span></li>';
    });
    lineas.innerHTML = html;
    vacio.hidden = n > 0; pie.hidden = n === 0;
    total.textContent = precio(suma); totalFlot.textContent = precio(suma); cuenta.textContent = n;
    flot.hidden = n === 0;
    enviar.href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(texto());
  }

  raiz.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-mas")) cambiar(b.getAttribute("data-mas"), 1);
    else if (b.hasAttribute("data-menos")) cambiar(b.getAttribute("data-menos"), -1);
    else if (b.hasAttribute("data-vaciar")) { pedido = {}; guardar(); pintarPedido(); mostrar(actual, false); }
    else if (b.hasAttribute("data-abrir-pedido")) { panel.classList.add("abierto"); document.documentElement.classList.add("pedido-abierto"); panel.querySelector("[data-cerrar-pedido]").focus(); }
    else if (b.hasAttribute("data-cerrar-pedido")) { cerrar(); }
  });
  function cerrar() { panel.classList.remove("abierto"); document.documentElement.classList.remove("pedido-abierto"); }
  document.addEventListener("click", function (e) {
    if (panel.classList.contains("abierto") && !panel.contains(e.target) && !e.target.closest("[data-abrir-pedido]")) cerrar();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("abierto")) { cerrar(); flot.focus(); } });
  raiz.addEventListener("change", function (e) { if (e.target.name === "modo") pintarPedido(); });

  /* El botón flotante solo se ve mientras la carta está en pantalla */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { raiz.classList.toggle("en-vista", en[0].isIntersecting); }, { rootMargin: "-20% 0px -20% 0px" }).observe(raiz);
  } else raiz.classList.add("en-vista");

  mostrar(0, false); pintarPedido();
})();
