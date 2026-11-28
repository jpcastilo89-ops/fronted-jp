/* Tiendas Montana · fotos de ambientes (referencia Céragrès):
   vitrina con cortina de abajo arriba + zoom, datos bajo la foto, revelado al hacer scroll y parallax suave */
(function(){
  var RM=matchMedia("(prefers-reduced-motion: reduce)").matches,IO="IntersectionObserver" in window;
  var root=document.documentElement;
  function pad(n){return n<10?"0"+n:""+n}

  /* Revelado al entrar en pantalla */
  if(IO&&!RM){
    root.classList.add("js-rv");
    /* el marco con recorte se observa a través de su padre: el recorte lo haría «invisible» para el observador */
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){var t=x.target.__rv||x.target;t.classList.add("in");io.unobserve(x.target)}})},{threshold:.15,rootMargin:"0px 0px -6% 0px"});
    document.querySelectorAll(".rv,.casa-h").forEach(function(e){io.observe(e)});
    document.querySelectorAll(".rv-ph").forEach(function(e){var w=e.parentNode;w.__rv=e;io.observe(w)});
  }

  /* Vitrina */
  document.querySelectorAll("[data-vx]").forEach(function(box){
    var sec=box.closest(".casa"),S=[].slice.call(box.querySelectorAll(".vx-s")),T=[].slice.call(box.querySelectorAll(".vx-t"));
    if(!S.length)return;
    function f(n){return box.querySelector('[data-f="'+n+'"]')}
    var fn=f("n"),fu=f("u"),fc=f("c"),ti=box.querySelector(".vx-ti"),num=box.querySelector(".vx-n");
    var i=0,timer=null,vis=!IO,hover=false,D=6500,busy=null;
    box.style.setProperty("--d",D+"ms");
    function eager(k){var im=S[k].querySelector("img");if(im&&im.loading==="lazy")im.loading="eager"}
    function paint(anim){
      var s=S[i];sec.style.setProperty("--vc",s.dataset.c);box.style.setProperty("--vc",s.dataset.c);
      fn.textContent=s.dataset.n;fu.textContent=s.dataset.u;fc.textContent=s.dataset.c;
      if(num)num.textContent=pad(i+1)+" / "+pad(S.length);
      T.forEach(function(t,j){var on=j===i;t.classList.toggle("on",on);t.setAttribute("aria-selected",on?"true":"false");t.tabIndex=on?0:-1});
      if(anim&&!RM){ti.classList.remove("sw");void ti.offsetWidth;ti.classList.add("sw")}
    }
    function go(k){
      k=(k+S.length)%S.length;if(k===i)return restart();
      clearTimeout(busy);S.forEach(function(s){s.classList.remove("out","in-go")});
      eager(k);var old=S[i];old.classList.remove("on");old.classList.add("out");
      i=k;var nw=S[i];nw.classList.add("on");if(!RM)nw.classList.add("in-go");
      busy=setTimeout(function(){old.classList.remove("out");nw.classList.remove("in-go")},RM?0:1850);
      paint(true);eager((i+1)%S.length);restart();
    }
    function restart(){
      clearTimeout(timer);box.classList.remove("run");
      if(RM||!vis||hover||document.hidden)return;
      void box.offsetWidth;box.classList.add("run");
      timer=setTimeout(function(){go(i+1)},D);
    }
    T.forEach(function(t,j){t.addEventListener("click",function(){go(j)});
      t.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"||e.key==="ArrowDown"?1:e.key==="ArrowLeft"||e.key==="ArrowUp"?-1:0;if(d){e.preventDefault();go(i+d);T[i].focus()}})});
    var pv=box.querySelector(".vx-prev"),nx=box.querySelector(".vx-next");
    if(pv)pv.addEventListener("click",function(){go(i-1)});
    if(nx)nx.addEventListener("click",function(){go(i+1)});
    var st=box.querySelector(".vx-stage");
    st.addEventListener("mouseenter",function(){hover=true;restart()});
    st.addEventListener("mouseleave",function(){hover=false;restart()});
    var tx=null,ty=null;
    st.addEventListener("touchstart",function(e){if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY}},{passive:true});
    st.addEventListener("touchend",function(e){if(tx===null)return;var t=e.changedTouches[0],dx=t.clientX-tx,dy=t.clientY-ty;tx=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)go(i+(dx<0?1:-1))},{passive:true});
    document.addEventListener("visibilitychange",restart);
    if(IO){new IntersectionObserver(function(en){vis=en[0].isIntersecting;if(vis)eager((i+1)%S.length);restart()},{threshold:.35}).observe(st.parentNode)}
    S[0].classList.add("on");paint(false);restart();
  });

  /* Parallax suave: la foto se desliza dentro de su marco */
  var P=[].slice.call(document.querySelectorAll("[data-px]"));
  if(P.length&&!RM){
    var tick=false;
    function upd(){tick=false;var h=innerHeight;P.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>h)return;var k=((r.top+r.height/2)-h/2)/h;el.style.setProperty("--py",(k*-6).toFixed(2)+"%")})}
    addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});
    addEventListener("resize",upd);upd();
  }
})();
