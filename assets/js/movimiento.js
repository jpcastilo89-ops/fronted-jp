/* Movimiento (2026-12-01): botones magnéticos (solo ordenador con ratón), barra de progreso y pasada de rodillo entre páginas, con los colores de la marca.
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

  /* Pasada de rodillo al llegar desde otra página de la web (no al abrir el enlace por primera vez) */
  (function(){if(RM)return;var r;try{r=new URL(document.referrer)}catch(e){return}
    if(r.origin!==location.origin||r.pathname===location.pathname)return;
    try{var nv=performance.getEntriesByType("navigation")[0];if(nv&&nv.type==="reload")return}catch(e){}
    var el=document.createElement("div");el.className="mv-roll"+(root.classList.contains("dir-prev")?" rev":"");el.setAttribute("aria-hidden","true");
    el.innerHTML="<i></i><i></i><i></i><i></i>";document.body.appendChild(el);setTimeout(function(){el.remove()},1300)})();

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
