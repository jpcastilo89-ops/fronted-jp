/* Movimiento (2026-12-01): botones magnéticos (solo ordenador con ratón) y barra de progreso con los colores de la marca.
   El cursor propio se quitó a petición de Juanpo. Respeta «reducir movimiento». */
(function(){
  var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FINE=matchMedia("(hover: hover) and (pointer: fine)").matches;
  var root=document.documentElement;

  /* Progreso de lectura (también en móvil: es solo una línea fina) */
  var bar=document.createElement("div");bar.className="mv-prog";bar.setAttribute("aria-hidden","true");
  document.body.appendChild(bar);
  var pend=false;
  function prog(){pend=false;var m=root.scrollHeight-innerHeight;bar.style.transform="scaleX("+(m>4?Math.min(1,scrollY/m):0)+")"}
  addEventListener("scroll",function(){if(!pend){pend=true;requestAnimationFrame(prog)}},{passive:true});
  addEventListener("resize",prog);prog();

  if(RM||!FINE)return;

  /* Botones magnéticos: usan «translate» para no pisar los efectos que ya tienen */
  var MAG=".hc-btn,.cta,.nx-ar,#play,.ct-buy,.fi-add,.tb-wa";
  document.addEventListener("pointermove",function(e){
    if(e.pointerType!=="mouse")return;
    var b=e.target.closest&&e.target.closest(MAG);
    if(b){var r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      b.style.translate=(dx*.22).toFixed(1)+"px "+(dy*.3).toFixed(1)+"px";b.classList.add("mv-mag")}
  },{passive:true});
  document.addEventListener("pointerout",function(e){
    var b=e.target.closest&&e.target.closest(MAG);
    if(b&&!(e.relatedTarget&&b.contains(e.relatedTarget)))b.style.translate="";
  },{passive:true});
})();
