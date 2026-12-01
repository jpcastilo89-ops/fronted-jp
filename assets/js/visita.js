/* Arma tu visita: tres preguntas → mesa, platos y habitación sugeridos → WhatsApp */
(function () {
  var raiz = document.querySelector("[data-visita]");
  var D = window.MADREVIEJA, C = window.MADREVIEJA_CARTA;
  if (!raiz || !D || !C) return;

  var PRECIO_HAB = { 2: 50, 3: 60, 4: 70 };
  var NOMBRE_HAB = { 2: "dos", 3: "tres", 4: "cuatro" };
  var PLATOS = {
    paso: ["Tostada Caroreña", "Sopa de pollo de la abuela", "Limonada frappé con papelón"],
    familia: ["Parrilla mixta (2 personas)", "Pollo de Doña Carmen Alicia", "Pasticho madrevieja", "Quesillo"],
    celebra: ["Parrilla mixta (2 personas)", "Tequeños", "Sangría caroreña (copa)", "Marquesa de chocolate negro"],
    escapada: ["Desayuno criollo", "Lomito a las brasas", "Dulce de paleta"]
  };
  var FRASE = {
    paso: "Una parada con sabor de Carora, sin prisa pero sin demora.",
    familia: "La mesa grande, la parrilla al centro y nadie se queda con hambre.",
    celebra: "El jardín, los faroles y algo que brindar.",
    escapada: "Cena a la brasa, dormir a unos pasos y desayuno criollo."
  };
  var COMO_TXT = { paso: "De paso", familia: "En familia", celebra: "A celebrar", escapada: "Escapada de fin de semana" };
  var QUE_TXT = { comer: "Comer", dormir: "Dormir", ambas: "Comer y dormir" };

  var indice = {};
  C.forEach(function (c) { c.platos.forEach(function (p) { indice[p.n] = p.p; }); });
  var dinero = function (n) { return "$ " + n.toFixed(2).replace(".", ",").replace(",00", ""); };

  var estado = { como: "paso", n: 2, que: "comer" };
  var $ = function (s) { return raiz.querySelector(s); };

  function habitaciones(n) {
    var r = [];
    while (n > 4) { r.push(4); n -= 4; }
    r.push(n <= 2 ? 2 : n);
    return r;
  }

  var plan = raiz.querySelector(".plan"), primera = true;
  function pinta() {
    if (!primera && plan) { plan.classList.remove("cambia"); void plan.offsetWidth; plan.classList.add("cambia"); }
    primera = false;
    var e = estado, comer = e.que !== "dormir", dormir = e.que !== "comer";
    $("[data-personas]").textContent = e.n === 12 ? "12+" : e.n;
    $("[data-personas-txt]").textContent = e.n === 1 ? "persona" : "personas";
    $("[data-v-menos]").disabled = e.n <= 1;
    $("[data-v-mas]").disabled = e.n >= 12;
    $("[data-plan-frase]").textContent = FRASE[e.como];

    $("[data-plan-mesa]").hidden = !comer;
    $("[data-plan-platos]").hidden = !comer;
    $("[data-plan-hab]").hidden = !dormir;

    var mesa = "Mesa para " + (e.n === 12 ? "12 o más" : e.n) + (e.n === 1 ? " persona" : " personas");
    if (e.como === "celebra" || e.como === "familia" || e.n >= 6) mesa += ", en el jardín";
    $("[data-mesa-txt]").textContent = mesa + ".";

    var platos = PLATOS[e.como].filter(function (n) { return indice[n] != null; });
    $("[data-platos]").innerHTML = platos.map(function (n) {
      return "<li><span>" + n + "</span><b>" + dinero(indice[n]) + "</b></li>";
    }).join("");

    var habs = habitaciones(e.n), noche = 0;
    var cuenta = {};
    habs.forEach(function (h) { cuenta[h] = (cuenta[h] || 0) + 1; noche += PRECIO_HAB[h]; });
    $("[data-habs]").innerHTML = Object.keys(cuenta).sort().reverse().map(function (h) {
      var k = cuenta[h];
      return "<li><span>" + k + (k > 1 ? " habitaciones" : " habitación") + " para " + NOMBRE_HAB[h] + "</span><b>" + dinero(PRECIO_HAB[h] * k) + "</b></li>";
    }).join("") + (habs.length > 1 || e.n > 2 ? "<li class=\"plan__total\"><span>Por noche</span><b>" + dinero(noche) + "</b></li>" : "");

    var txt = "Hola Madrevieja, armé mi visita en su web.\n" +
      "Vengo: " + COMO_TXT[e.como] + "\n" +
      "Personas: " + (e.n === 12 ? "12 o más" : e.n) + "\n" +
      "Quiero: " + QUE_TXT[e.que] + "\n";
    if (comer) txt += "Nos antoja: " + platos.join(", ") + "\n";
    if (dormir) txt += "Habitaciones: " + Object.keys(cuenta).sort().reverse().map(function (h) {
      return cuenta[h] + " para " + NOMBRE_HAB[h];
    }).join(" + ") + "\n" + "Noches: \n";
    txt += "Día: \nNombre: ";
    $("[data-plan-enviar]").href = "https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(txt);
  }

  raiz.addEventListener("change", function (ev) {
    var i = ev.target;
    if (i.name === "como") {
      estado.como = i.value;
      if (i.value === "escapada" && estado.que === "comer") {
        estado.que = "ambas";
        raiz.querySelector('input[name="que"][value="ambas"]').checked = true;
      }
    }
    if (i.name === "que") estado.que = i.value;
    pinta();
  });
  $("[data-v-menos]").addEventListener("click", function () { if (estado.n > 1) { estado.n--; pinta(); } });
  $("[data-v-mas]").addEventListener("click", function () { if (estado.n < 12) { estado.n++; pinta(); } });
  pinta();
})();

/* Visítanos: datos y enlaces desde config.js (lo vacío dice "Información próximamente") */
(function () {
  var D = window.MADREVIEJA; if (!D) return;
  document.querySelectorAll("[data-dato]").forEach(function (el) {
    var v = D[el.getAttribute("data-dato")];
    el.textContent = v || "Información próximamente";
    if (!v) el.classList.add("dato--pendiente");
  });
  document.querySelectorAll("[data-enlace]").forEach(function (a) {
    var v = D[a.getAttribute("data-enlace")];
    if (v) a.href = v; else a.hidden = true;
  });
})();

/* Mapa diferido: solo se carga Google Maps si la persona lo pide */
(function () {
  var caja = document.querySelector("[data-mapa]"), D = window.MADREVIEJA;
  if (!caja || !D) return;
  var m = /@(-?[\d.]+),(-?[\d.]+)/.exec(D.maps || "");
  if (!m) { caja.hidden = true; return; }
  caja.querySelector("[data-mapa-cargar]").addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.src = "https://www.google.com/maps?q=" + m[1] + "," + m[2] + "&z=16&output=embed";
    f.title = "Mapa de Posada Madrevieja en Carora";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.setAttribute("allowfullscreen", "");
    caja.innerHTML = "";
    caja.appendChild(f);
    caja.classList.add("cargado");
  });
})();
