/* FACTU · Portada (Fase 01): menú accesible, ficha de pedido por WhatsApp y botón fijo */
(function () {
  "use strict";
  var cab = document.querySelector(".cab--riel"), boton = cab.querySelector(".cab__menu"), C = window.FACTU;

  /* main.js abre y cierra el menú; aquí se añade Escape y cerrar al salir de él */
  function cerrar(foco) {
    if (!cab.classList.contains("abierta")) return;
    cab.classList.remove("abierta");
    boton.setAttribute("aria-expanded", "false");
    if (foco) boton.focus();
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(true); });
  cab.addEventListener("focusout", function (e) { if (e.relatedTarget && !cab.contains(e.relatedTarget)) cerrar(false); });
  window.matchMedia("(min-width:901px)").addEventListener("change", function () { cerrar(false); });

  /* La ficha termina en un mensaje de WhatsApp con lo que el comprador haya rellenado.
     Cantidad y ciudad son opcionales. Sin JavaScript, el formulario lleva a /pedido/. */
  var ficha = document.querySelector("[data-ficha]"), cantidad = ficha.elements.cantidad, ciudad = ficha.elements.ciudad,
    error = document.getElementById("f-error");
  function marcar(texto) {
    error.textContent = texto;
    if (texto) cantidad.setAttribute("aria-invalid", "true"); else cantidad.removeAttribute("aria-invalid");
  }
  cantidad.addEventListener("input", function () { marcar(""); });
  ficha.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = cantidad.value.trim(), lugar = ciudad.value.trim();
    if (n && !/^0*[1-9]\d*$/.test(n)) {
      marcar("Escribe un número de canales, por ejemplo 4.");
      if (cantidad.offsetParent) { cantidad.focus(); return; }
      n = ""; /* campo oculto en móvil: no bloquea el pedido */
    }
    var lineas = ["Hola FACTU, quiero hacer un pedido de carne en canal.", "• Tipo: " + ficha.elements.canal.value];
    if (n) lineas.push("• Cantidad: " + (+n) + (+n === 1 ? " canal" : " canales"));
    if (lugar) lineas.push("• Ciudad de entrega: " + lugar);
    lineas.push("¿Me confirman precio y disponibilidad?");
    var url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(lineas.join("\n")), w = window.open(url, "_blank");
    if (w) w.opener = null; else location.href = url;
  });

  new IntersectionObserver(function (es) {
    document.body.classList.toggle("en-portada", es[0].isIntersecting);
  }, { rootMargin: "-80px 0px 0px" }).observe(document.querySelector(".portada"));
})();
