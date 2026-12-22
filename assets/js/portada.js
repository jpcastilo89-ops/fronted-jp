/* FACTU · Portada (Fase 01): menú accesible, bajada suave y botón fijo de WhatsApp */
(function () {
  "use strict";
  var cab = document.querySelector(".cab--riel"), boton = cab.querySelector(".cab__menu"), nav = cab.querySelector(".cab__nav");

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

  /* «Descubrir FACTU» baja a la presentación de la empresa */
  var baja = document.querySelector("[data-baja]"), destino = document.getElementById("factu");
  baja.addEventListener("click", function (e) {
    e.preventDefault();
    var suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: destino.getBoundingClientRect().top + window.scrollY - cab.offsetHeight, behavior: suave ? "smooth" : "auto" });
    destino.tabIndex = -1;
    destino.focus({ preventScroll: true });
  });

  new IntersectionObserver(function (es) {
    document.body.classList.toggle("en-portada", es[0].isIntersecting);
  }, { rootMargin: "-80px 0px 0px" }).observe(document.querySelector(".portada"));
})();
