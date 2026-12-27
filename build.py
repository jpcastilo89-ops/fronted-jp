#!/usr/bin/env python3
"""Genera las páginas de FACTU con cabecera y pie compartidos. Uso: python3 build.py"""
import os

BASE = "https://factu-web.onrender.com"
V = "6"
WA_SVG = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8 0-1.4.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.8-.2 1.5Z"/></svg>'
ORDEN = ["inicio", "productos", "proceso", "cobertura", "pedido", "contacto"]
NOMBRE = {"inicio": "Inicio", "productos": "Productos", "proceso": "Proceso", "cobertura": "Cobertura", "pedido": "Pedido", "contacto": "Contacto", "404": "FACTU"}
NAV = [("productos", "Productos"), ("proceso", "Proceso"), ("cobertura", "Cobertura"), ("pedido", "Pedido"), ("contacto", "Contacto")]


# Cabecera de Inicio (Fase 01). El resto de páginas conserva la suya hasta la Fase 04.
CAB_INICIO = """<header class="cab cab--riel">
  <div class="cab__barra">
    <a class="cab__logo" href="/" aria-label="FACTU, inicio" aria-current="page"><img src="/assets/img/portada/logo.webp" alt="" width="689" height="202"></a>
    <nav class="cab__nav" id="menu" aria-label="Principal">
      <a href="/productos/">Productos</a>
      <a href="/proceso/">Proceso</a>
      <a href="/cobertura/">Cobertura</a>
      <a href="/contacto/">Contacto</a>
      <a class="cab__nav-pedido" href="/pedido/">Solicitar pedido</a>
    </nav>
    <a class="cab__pedido" href="/pedido/">Solicitar pedido</a>
    <button class="cab__menu" aria-expanded="false" aria-controls="menu" aria-label="Menú"><span></span><span></span></button>
  </div>
</header>"""
V_PORTADA = "2"
FOTO = "/assets/img/portada/riel"
FOTO_SET = f"{FOTO}-1280.webp 1280w, {FOTO}-1920.webp 1920w, {FOTO}-2720.webp 2720w"
FOTO_MOVIL = f"{FOTO}-movil-640.webp 640w, {FOTO}-movil-900.webp 900w, {FOTO}-movil-1339.webp 1339w"
FOTO_SIZES = "max(100vw, 178vh - 128px)"
MQ_MOVIL = "(max-width:760px), (max-aspect-ratio:1/1)"
HEAD_INICIO = f"""<link rel="preload" as="image" href="{FOTO}-1920.webp" imagesrcset="{FOTO_SET}" imagesizes="{FOTO_SIZES}" media="(min-width:761px) and (min-aspect-ratio:1001/1000)" fetchpriority="high">
<link rel="preload" as="image" href="{FOTO}-movil-900.webp" imagesrcset="{FOTO_MOVIL}" imagesizes="100vw" media="{MQ_MOVIL}" fetchpriority="high">
<link rel="preload" href="/assets/fonts/instrument.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/portada.css?v={V_PORTADA}">
"""


def page(slug, title, desc, body, extra_js=""):
    inicio = slug == "inicio"
    nav = "\n".join(
        f'<a href="/{s}/"{" aria-current=\"page\"" if s == slug else ""}>{n}</a>' for s, n in NAV)
    url = BASE + ("/" if slug == "inicio" else f"/{slug}/")
    cabecera = CAB_INICIO if inicio else f"""<header class="cab">
  <div class="cab__barra">
    <a class="cab__logo" href="/" aria-label="FACTU, inicio"><img src="/assets/img/logo.webp" alt="FACTU" width="689" height="202"></a>
    <nav class="cab__nav" id="menu" aria-label="Principal">
{nav}
    </nav>
    <a class="btn btn--rojo cab__cta" data-wa href="#">Pedir lote <span class="mas" aria-hidden="true">+</span></a>
    <button class="cab__menu" aria-expanded="false" aria-controls="menu" aria-label="Abrir menú"><span></span><span></span></button>
  </div>
</header>"""
    return f"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="{'#F5F3EF' if inicio else '#f3f3f4'}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{BASE}/assets/img/og.jpg">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="preload" href="/assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/styles.css?v={V}">
{HEAD_INICIO if inicio else ""}<script>(function(d){{d.classList.add("js");try{{if(sessionStorage.getItem("factu-cortina")){{d.classList.add("entrando");sessionStorage.removeItem("factu-cortina")}}}}catch(e){{}}}})(document.documentElement)</script>
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"LocalBusiness","name":"FACTU","description":"Distribuidora de carne en canal de vaca, toro y búfalo por lotes.","telephone":"+584125798469","address":{{"@type":"PostalAddress","addressLocality":"Caracas","addressCountry":"VE"}},"areaServed":"VE"}}</script>
</head>
<body>
<div class="cortina" aria-hidden="true"><span class="cortina__logo">FACTU<i>.</i></span><span class="cortina__destino mono">{NOMBRE.get(slug, "FACTU")}</span></div>
<a class="saltar" href="#contenido">Saltar al contenido</a>
{cabecera}
<main id="contenido">
{body}
{siguiente(slug)}
</main>
<footer class="pie">
  <div class="pie__grid">
    <h2>Carne en canal, bajo control total.</h2>
    <nav aria-label="Pie">
      <span class="mono">Páginas</span>
      <a href="/">Inicio</a>
{nav}
    </nav>
    <div>
      <span class="mono">Contacto</span>
      <a data-wa href="#" data-wa-txt>+58 412 579 8469</a>
      <span>Caracas, Venezuela</span>
      <span>RIF J407969005</span>
      <p data-ig hidden><a href="#" target="_blank" rel="noopener"></a></p>
    </div>
  </div>
  <p class="pie__marca" aria-hidden="true">FACTU<span>.</span></p>
  <div class="pie__legal mono"><span>© <span data-anio></span> FACTU · Distribuidora de carne en canal</span><span>Propuesta de web · versión de muestra</span></div>
</footer>
<a class="wa-fija" data-wa href="#" aria-label="Escribir a FACTU por WhatsApp">{WA_SVG}</a>
<script src="/assets/js/config.js?v={V}"></script>
{extra_js}<script src="/vendor/lenis.min.js" defer></script>
<script src="/assets/js/main.js?v={V}" defer></script>
</body>
</html>
"""


def siguiente(slug):
    if slug not in ORDEN:
        return ""
    i = ORDEN.index(slug)
    n = ORDEN[(i + 1) % len(ORDEN)]
    href = "/" if n == "inicio" else f"/{n}/"
    return f"""<nav class="siguiente contenedor" aria-label="Página siguiente"><a href="{href}">
  <span class="mono">Siguiente · {(i + 2 - 1) % len(ORDEN) + 1:02d} / {len(ORDEN):02d}</span>
  <span class="siguiente__nombre">{NOMBRE[n]}<span class="siguiente__flecha" aria-hidden="true">→</span></span>
</a></nav>"""


def banda(titulo, texto):
    return f"""<section class="contenedor"><div class="banda rv">
  <div><h2>{titulo}</h2><p>{texto}</p></div>
  <div class="banda__acc"><a class="btn btn--rojo" data-wa href="#">{WA_SVG} Escribir por WhatsApp</a><a class="btn btn--claro" href="/pedido/">Calcular mi lote <span class="mas">+</span></a></div>
</div></section>"""


def cab(etq, h1, p, n=None):
    num = f'<span class="pag-cab__num mono">{n:02d} / 06</span>' if n else ""
    return f"""<section class="pag-cab"><div class="pag-cab__fila mono"><span>{etq}</span>{num}</div><h1 class="rv-linea letras">{h1}</h1><p class="rv">{p}</p></section>"""


INICIO = f"""
<section class="portada" aria-labelledby="titular">
  <div class="portada__escena">
    <picture class="portada__foto">
      <source media="{MQ_MOVIL}" sizes="100vw" width="1339" height="1530" srcset="{FOTO_MOVIL}">
      <img src="{FOTO}-1920.webp" sizes="{FOTO_SIZES}" width="1920" height="1080" fetchpriority="high" srcset="{FOTO_SET}"
        alt="Media canal de res colgada de un riel de acero, delante de una pared de paneles metálicos">
    </picture>
  </div>
  <h1 class="portada__titular" id="titular"><span class="linea"><span>Carne</span></span> <span class="linea"><span>en canal</span></span></h1>
  <p class="portada__texto">Vaca, toro y búfalo por lotes para negocios<span class="largo">. Seleccionada, inspeccionada y despachada en camiones refrigerados propios</span>, desde Caracas a toda Venezuela.</p>
  <form class="ficha" action="/pedido/" method="get" data-ficha>
    <span class="ficha__hilo" aria-hidden="true"></span>
    <h2 class="ficha__titulo">Tu lote</h2>
    <fieldset class="ficha__tipos">
      <legend>¿Qué necesita tu negocio?</legend>
      <label><input type="radio" name="canal" value="Vaca" checked><span>Vaca</span></label>
      <label><input type="radio" name="canal" value="Toro"><span>Toro</span></label>
      <label><input type="radio" name="canal" value="Búfalo"><span>Búfalo</span></label>
    </fieldset>
    <div class="ficha__campos">
      <label for="f-cantidad">Cantidad de canales</label>
      <input id="f-cantidad" name="cantidad" type="text" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="Por ejemplo, 4" aria-describedby="f-error">
      <p class="ficha__error" id="f-error" role="alert"></p>
      <label for="f-ciudad">Ciudad de entrega</label>
      <input id="f-ciudad" name="ciudad" type="text" autocomplete="address-level2" maxlength="60" placeholder="Escribe tu ciudad">
    </div>
    <button class="ficha__boton" type="submit">Solicitar pedido</button>
    <p class="ficha__nota">Lo envías por WhatsApp.</p>
  </form>
  <p class="portada__credito">Imagen conceptual</p>
</section>

<section class="bloque contenedor" id="factu">
  <div class="declaracion">
    <p class="mono etiqueta">Quiénes somos</p>
    <div>
      <p class="grande rv">Abastecemos tu negocio con carne en canal. <span>Seleccionada, inspeccionada y despachada en frío.</span></p>
      <a class="btn btn--tinta rv" href="/proceso/">Así trabajamos <span class="mas">+</span></a>
    </div>
  </div>
</section>

<section class="viaje" data-viaje aria-label="Recorrido de un despacho de Caracas a Maracaibo">
  <div class="viaje__fijo">
    <div class="viaje__tarjeta">
      <div class="viaje__cab mono"><span>Ruta de ejemplo · Caracas → Maracaibo</span><span data-v-km>0 km</span></div>
      <div class="viaje__temps">
        <div class="viaje__temp viaje__temp--dentro"><span class="mono">Dentro del camión</span><strong><span data-v-dentro>2</span><small>°C</small></strong><em class="mono">Constante</em></div>
        <div class="viaje__temp viaje__temp--fuera"><span class="mono">Afuera</span><strong><span data-v-fuera>26</span><small>°C</small></strong><em class="mono" data-v-lugar>Carga en Caracas</em></div>
      </div>
      <p class="viaje__frase">Afuera sube el calor.<br><span>Dentro, todo sigue bajo control.</span></p>
      <div class="viaje__ruta">
        <div class="viaje__linea"><i data-v-progreso></i></div>
        <ol class="viaje__paradas mono">
          <li style="--x:0">Caracas</li><li style="--x:.24">Valencia</li><li style="--x:.5">Barquisimeto</li><li style="--x:1">Maracaibo</li>
        </ol>
        <svg class="viaje__camion" data-v-camion viewBox="0 0 96 44" aria-hidden="true"><rect x="2" y="4" width="58" height="30" rx="3" fill="#fff"/><rect x="6" y="9" width="22" height="3" fill="#d3141b"/><path d="M62 12h16l12 12v10H62z" fill="#fff"/><path d="M66 15h10l8 8H66z" fill="#0e0e10" opacity=".75"/><circle cx="18" cy="36" r="6" fill="#0e0e10" stroke="#fff" stroke-width="2"/><circle cx="76" cy="36" r="6" fill="#0e0e10" stroke="#fff" stroke-width="2"/><rect x="50" y="0" width="10" height="5" rx="1" fill="#a3a6ab"/></svg>
      </div>
    </div>
  </div>
</section>

<section class="contenedor">
  <a class="aviso-plan rv" href="/pedido/">
    <span class="mono rojo">Planificador de lote</span>
    <span class="aviso-plan__txt">¿No sabes cuántas canales pedir? <span>Dinos cuánto vendes y te lo calculamos.</span></span>
    <span class="btn btn--rojo">Calcular mi lote <span class="mas">+</span></span>
  </a>
</section>

<section class="bloque contenedor">
  <p class="mono etiqueta">Explora</p>
  <h2 class="rv-linea" style="font-size:clamp(2.2rem,4.6vw,4.2rem)">Todo lo que necesitas<br>para pedir con confianza.</h2>
  <div class="tarjetas">
    <a class="tarjeta rv" href="/productos/"><span class="tarjeta__foto"><img src="/assets/img/seleccion.webp" alt="" loading="lazy" width="470" height="339"></span>
      <span class="tarjeta__pie"><span><span class="mono rojo">01</span><h3>Productos</h3><p>Canales de vaca, toro y búfalo.</p></span><span class="flecha" aria-hidden="true">→</span></span></a>
    <a class="tarjeta rv" href="/proceso/"><span class="tarjeta__foto"><img src="/assets/img/inspeccion.webp" alt="" loading="lazy" width="470" height="338"></span>
      <span class="tarjeta__pie"><span><span class="mono rojo">02</span><h3>Proceso</h3><p>Selección, inspección y despacho.</p></span><span class="flecha" aria-hidden="true">→</span></span></a>
    <a class="tarjeta rv" href="/cobertura/"><span class="tarjeta__foto"><img src="/assets/img/despacho.webp" alt="" loading="lazy" width="470" height="342"></span>
      <span class="tarjeta__pie"><span><span class="mono rojo">03</span><h3>Cobertura</h3><p>Rutas desde Caracas al país.</p></span><span class="flecha" aria-hidden="true">→</span></span></a>
  </div>
</section>

"""

def producto(n, nombre, img, w, h, texto, filas):
    lis = "".join(f"<li><span>{a}</span><span>{b}</span></li>" for a, b in filas)
    return f"""<article class="producto contenedor rv">
  <div class="producto__foto"><img src="/assets/img/{img}.webp" alt="Canal de {nombre.lower()}" loading="lazy" width="{w}" height="{h}"></div>
  <div>
    <span class="mono producto__num">{n} / 03</span>
    <h2>{nombre}</h2>
    <p>{texto}</p>
    <ul>{lis}</ul>
    <div style="display:flex;flex-wrap:wrap;gap:10px">
      <a class="btn btn--rojo" data-wa data-msg="Hola FACTU, quiero consultar pesos y disponibilidad de canal de {nombre.upper()}." href="#">Pedir {nombre.lower()} <span class="mas">+</span></a>
      <a class="btn btn--linea" href="/pedido/?canal={nombre}">Calcular mi lote</a>
    </div>
  </div>
</article>"""

PRODUCTOS = cab("Productos · 3 canales", "Un mismo estándar<br>en cada canal.", "Distribuimos carne en canal por lotes para negocios. Consulta pesos y disponibilidad de la semana por WhatsApp.", 2) + f"""
<section>
{producto("01", "Vaca", "vaca", 556, 1131, "Canal de vaca seleccionada para carnicerías, frigoríficos y producción.", [("Formato", "Canal entera, por lotes"), ("Ideal para", "Carnicerías y frigoríficos"), ("Pesos", "Consultar disponibilidad")])}
{producto("02", "Toro", "toro", 655, 1261, "Canal de toro con buen rendimiento para tus ventas de temporada.", [("Formato", "Canal entera, por lotes"), ("Ideal para", "Venta al detal y producción"), ("Pesos", "Consultar disponibilidad")])}
{producto("03", "Búfalo", "bufalo", 520, 1041, "Canal de búfalo por lotes. Pregunta por la disponibilidad de la semana.", [("Formato", "Canal entera, por lotes"), ("Ideal para", "Negocios y producción"), ("Pesos", "Consultar disponibilidad")])}
</section>
<div class="bloque">{banda("¿Ya sabes lo<br>que necesitas?", "Arma tu lote y recibe respuesta con pesos y disponibilidad.")}</div>
"""

def paso_html(n, titulo, texto, img, w, h):
    return f"""<article class="paso"><img class="paso__foto-movil" src="/assets/img/{img}.webp" alt="" loading="lazy" width="{w}" height="{h}">
      <span class="paso__num">{n}</span><h2>{titulo}</h2><p>{texto}</p></article>"""

PROCESO = cab("Proceso · Bajo control total", "Tres controles<br>antes de llegar a ti.", "Así operamos en FACTU: cada canal se selecciona, se inspecciona y se despacha refrigerada.", 3) + f"""
<section class="contenedor">
  <div class="pasos">
    <div class="pasos__fotos" aria-hidden="true">
      <figure class="on"><img src="/assets/img/seleccion.webp" alt="" width="470" height="339"><figcaption class="mono">01 · Selección</figcaption></figure>
      <figure><img src="/assets/img/inspeccion.webp" alt="" width="470" height="338"><figcaption class="mono">02 · Inspección</figcaption></figure>
      <figure><img src="/assets/img/despacho.webp" alt="" width="470" height="342"><figcaption class="mono">03 · Despacho</figcaption></figure>
    </div>
    <div>
      {paso_html("01", "Selección", "Elegimos cada canal en cámara antes de armar tu lote.", "seleccion", 470, 339)}
      {paso_html("02", "Inspección", "Nuestro equipo revisa pieza por pieza antes de cargar.", "inspeccion", 470, 338)}
      {paso_html("03", "Despacho", "Sale en camión refrigerado directo a tu negocio.", "despacho", 470, 342)}
    </div>
  </div>
</section>
<section class="bloque contenedor">
  <div class="frio">
    <div class="frio__foto rv"><img src="/assets/img/flota.webp" alt="Camiones refrigerados de FACTU" loading="lazy" width="1099" height="729"></div>
    <div>
      <p class="mono etiqueta">Flota propia</p>
      <h2 class="rv-linea">Del frigorífico<br>a tu negocio,<br><span class="rojo">sin romper el frío.</span></h2>
      <p class="rv">Nuestros camiones refrigerados mantienen la cadena de frío durante todo el trayecto.</p>
      <div class="termo rv"><div class="termo__fila mono"><span>Cadena de frío</span><span data-termo-txt>Conectando…</span></div><div class="termo__tubo"><i></i></div></div>
    </div>
  </div>
</section>
{banda("Pide con la<br>tranquilidad del control.", "Escríbenos y te contamos el día de despacho para tu zona.")}
"""

COBERTURA = cab("Cobertura · Nacional", "Salimos de Caracas.<br>Llegamos a toda Venezuela.", "Despachamos a nivel nacional con flota refrigerada. Pregunta por la ruta y el día de entrega para tu ciudad.", 4) + f"""
<section class="contenedor">
  <div class="cobertura">
    <div>
      <p class="mono etiqueta">Rutas de despacho</p>
      <h2 class="rv-linea">Un mismo origen,<br>todo el país.</h2>
      <ul class="ciudades mono" data-ciudades></ul>
      <p class="nota">Ciudades de referencia. Confirma tu zona por WhatsApp.</p>
    </div>
    <div class="mapa-caja rv"><div class="mapa" data-mapa role="img" aria-label="Mapa de Venezuela con rutas de despacho desde Caracas"></div></div>
  </div>
</section>
<div class="bloque">{banda("¿Tu ciudad<br>está en ruta?", "Escríbenos y te decimos el próximo despacho a tu zona.")}</div>
"""

PEDIDO = cab("Pedido · Planificador de lote", "¿Cuántas canales<br>necesitas?", "Dinos cuánto vendes y te armamos el lote ideal. Luego lo envías por WhatsApp con un toque.", 5) + """
<section class="contenedor">
  <div class="plan" data-plan>
    <form class="form plan__form rv" novalidate onsubmit="return false">
      <fieldset><legend><span class="mono rojo">01</span> Tu negocio</legend>
        <div class="chips">
          <label><input type="radio" name="negocio" value="Carnicería" checked><span>Carnicería</span></label>
          <label><input type="radio" name="negocio" value="Frigorífico"><span>Frigorífico</span></label>
          <label><input type="radio" name="negocio" value="Supermercado"><span>Supermercado</span></label>
          <label><input type="radio" name="negocio" value="Restaurante"><span>Restaurante</span></label>
        </div></fieldset>
      <fieldset><legend><span class="mono rojo">02</span> ¿Cuánta carne vendes por semana?</legend>
        <div class="plan__kg"><output data-p-kg>400</output><span>kg / semana</span></div>
        <input class="plan__rango" type="range" name="kg" min="50" max="3000" step="50" value="400" aria-label="Kilos de carne que vendes por semana">
        <div class="plan__marcas mono"><span>50 kg</span><span>3.000 kg</span></div></fieldset>
      <fieldset><legend><span class="mono rojo">03</span> ¿Qué canales trabajas?</legend>
        <div class="chips">
          <label><input type="checkbox" name="animal" value="Vaca" checked><span>Vaca</span></label>
          <label><input type="checkbox" name="animal" value="Toro"><span>Toro</span></label>
          <label><input type="checkbox" name="animal" value="Búfalo"><span>Búfalo</span></label>
        </div></fieldset>
      <fieldset><legend><span class="mono rojo">04</span> ¿Cada cuánto quieres recibir?</legend>
        <div class="chips">
          <label><input type="radio" name="frecuencia" value="1" checked><span>Cada semana</span></label>
          <label><input type="radio" name="frecuencia" value="2"><span>Cada 15 días</span></label>
        </div></fieldset>
      <label class="campo"><span><span class="mono rojo">05</span> Ciudad de entrega</span><input name="ciudad" list="ciudades-lista" placeholder="Ej.: Valencia" autocomplete="address-level2"></label>
      <datalist id="ciudades-lista"><option value="Caracas"><option value="Valencia"><option value="Maracay"><option value="Barquisimeto"><option value="Maracaibo"><option value="Barcelona"><option value="Puerto La Cruz"><option value="Maturín"><option value="Ciudad Guayana"><option value="Mérida"><option value="San Cristóbal"><option value="Barinas"></datalist>
      <label class="plan__fijo"><input type="checkbox" name="fijo"><span><strong>Quiero un pedido fijo</strong> FACTU me reserva el lote en cada despacho.</span></label>
    </form>

    <aside class="camara" aria-live="polite">
      <div class="camara__cab mono"><span>Cámara de frío · tu lote</span><span class="camara__temp">2 °C</span></div>
      <div class="camara__riel" data-p-riel aria-hidden="true"></div>
      <div class="camara__res">
        <p class="camara__total"><strong data-p-total>2</strong> <span data-p-total-txt>canales por despacho</span></p>
        <p class="camara__mix mono" data-p-mix>2 vaca</p>
        <dl class="camara__datos">
          <div><dt class="mono">Peso en canal</dt><dd data-p-canal>≈ 460 kg</dd></div>
          <div><dt class="mono">Carne aprovechable</dt><dd data-p-util>≈ 320 kg</dd></div>
          <div><dt class="mono">Te cubre</dt><dd data-p-cubre>1 semana</dd></div>
        </dl>
        <a class="btn btn--rojo btn--ancho" data-p-enviar href="#">Pedir este lote por WhatsApp <span class="mas">+</span></a>
        <p class="camara__nota">Cálculo orientativo con pesos de referencia por canal (vaca 230 kg, toro 300 kg, búfalo 260 kg) y un 70 % de carne aprovechable. FACTU te confirma pesos reales y disponibilidad.</p>
      </div>
    </aside>
  </div>
</section>
"""

CONTACTO = cab("Contacto", "Tu aliado<br>confiable.", "Escríbenos por WhatsApp para pesos, disponibilidad y rutas de despacho.", 6) + f"""
<section class="contenedor">
  <div class="contacto">
    <a class="contacto__wa rv" data-wa href="#"><span class="mono">Escríbenos por WhatsApp</span><strong data-wa-txt>+58 412 579 8469</strong><span>Respuesta con pesos y disponibilidad →</span></a>
    <div class="contacto__datos rv">
      <p><span class="mono">Sede</span>Caracas, Venezuela</p>
      <p><span class="mono">Cobertura</span>Despacho a toda Venezuela</p>
      <p><span class="mono">RIF</span>J407969005</p>
      <p data-ig hidden><span class="mono">Instagram</span><a href="#" target="_blank" rel="noopener"></a></p>
    </div>
  </div>
</section>
"""

PAGES = [
    ("inicio", "FACTU · Carne en canal bajo control total | Caracas, Venezuela", "FACTU distribuye carne en canal de vaca, toro y búfalo por lotes. Selección, inspección y despacho refrigerado desde Caracas a toda Venezuela.", INICIO, f'<script src="/assets/js/portada.js?v={V_PORTADA}" defer></script>\n'),
    ("productos", "Productos · Canal de vaca, toro y búfalo | FACTU", "Carne en canal de vaca, toro y búfalo por lotes para carnicerías y frigoríficos. Consulta pesos y disponibilidad.", PRODUCTOS, ""),
    ("proceso", "Proceso · Selección, inspección y despacho | FACTU", "Así operamos en FACTU: selección, inspección y despacho refrigerado con flota propia.", PROCESO, ""),
    ("cobertura", "Cobertura · Despacho a toda Venezuela | FACTU", "Despacho refrigerado de carne en canal desde Caracas a toda Venezuela.", COBERTURA, '<script src="/assets/js/mapa-data.js"></script>\n'),
    ("pedido", "Planificador de lote · ¿Cuántas canales necesitas? | FACTU", "Calcula cuántas canales de vaca, toro o búfalo necesita tu negocio según lo que vendes, y pide el lote por WhatsApp.", PEDIDO, ""),
    ("contacto", "Contacto · WhatsApp +58 412 579 8469 | FACTU", "Contacta con FACTU por WhatsApp. Sede en Caracas, despacho a toda Venezuela.", CONTACTO, ""),
]

for slug, title, desc, body, js in PAGES:
    path = "index.html" if slug == "inicio" else f"{slug}/index.html"
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    open(path, "w", encoding="utf-8").write(page(slug, title, desc, body, js))
    print("ok", path)

open("404.html", "w", encoding="utf-8").write(page("404", "Página no encontrada | FACTU", "Esta página no existe.",
    cab("Error 404", "Esta canal<br>no está en cámara.", "La página que buscas no existe.") +
    '<section class="contenedor"><a class="btn btn--tinta" href="/">Volver al inicio <span class="mas">+</span></a></section>'))
open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    "".join(f"  <url><loc>{BASE}{'/' if s == 'inicio' else '/' + s + '/'}</loc></url>\n" for s, *_ in PAGES) + "</urlset>\n")
print("ok 404.html sitemap.xml")
