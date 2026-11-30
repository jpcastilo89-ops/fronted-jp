/* Globo grabado: puntos de tierra + meridianos finos + países de cobertura.
   Proyección ortográfica en canvas 2D. Sin librerías. */
(function () {
  const canvas = document.querySelector('[data-globe]');
  if (!canvas || !canvas.getContext || !window.PGS_LAND) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const D = Math.PI / 180;
  const land = window.PGS_LAND;
  const N = land.length / 2;
  const lons = new Float32Array(N), lats = new Float32Array(N);
  for (let i = 0; i < N; i++) { lons[i] = land[2 * i] / 10 * D; lats[i] = land[2 * i + 1] / 10 * D; }
  const seen = new Set();
  const countries = (window.PGS && PGS.paises || []).filter(([n, c]) => {
    const k = c.join(); if (seen.has(k)) return false; seen.add(k); return true;
  }).map(([name, [lo, la]]) => ({ name, lon: lo * D, lat: la * D }));

  const NAVY = '18,41,65';
  let w, h, dpr, R, cx, cy;
  let rot = 70 * D, tilt = 14 * D;              // centrado en Latinoamérica (rot = -longitud)
  let target = null, active = null, pulse = 0, visible = true, last = 0;

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w < 600;
    R = mobile ? Math.min(w * 0.7, 300) : Math.min(h * 0.47, w * 0.34, 520);
    cx = w / 2;
    cy = mobile ? h * 0.40 : h * 0.56;
  }

  function project(lon, lat, sinT, cosT) {
    const dl = lon + rot;
    const cl = Math.cos(lat), sl = Math.sin(lat), cdl = Math.cos(dl);
    const z = sinT * sl + cosT * cl * cdl;
    return [cx + R * cl * Math.sin(dl), cy - R * (cosT * sl - sinT * cl * cdl), z];
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const sinT = Math.sin(tilt), cosT = Math.cos(tilt);

    // halo grabado: anillos finos concéntricos
    ctx.lineWidth = 1;
    for (let k = 1; k <= 4; k++) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * (1 + k * 0.045), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${NAVY},${0.09 - k * 0.017})`;
      ctx.setLineDash(k % 2 ? [] : [2, 5]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // volumen de la esfera
    const g = ctx.createRadialGradient(cx - R * .35, cy - R * .45, R * .1, cx, cy, R);
    g.addColorStop(0, 'rgba(255,253,247,.9)');
    g.addColorStop(.7, 'rgba(244,238,226,.55)');
    g.addColorStop(1, 'rgba(231,223,206,.75)');
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = `rgba(${NAVY},.22)`; ctx.stroke();

    // meridianos y paralelos (líneas de grabado)
    ctx.lineWidth = .6;
    ctx.strokeStyle = `rgba(${NAVY},.10)`;
    ctx.beginPath();
    for (let lo = -180; lo < 180; lo += 10) {
      let pen = false;
      for (let la = -90; la <= 90; la += 3) {
        const [x, y, z] = project(lo * D, la * D, sinT, cosT);
        if (z > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
      }
    }
    for (let la = -80; la <= 80; la += 10) {
      let pen = false;
      for (let lo = -180; lo <= 180; lo += 3) {
        const [x, y, z] = project(lo * D, la * D, sinT, cosT);
        if (z > 0) { pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } else pen = false;
      }
    }
    ctx.stroke();

    // tierra en puntos
    const dot = Math.max(1.1, R / 210);
    for (let i = 0; i < N; i++) {
      const [x, y, z] = project(lons[i], lats[i], sinT, cosT);
      if (z <= 0.02) continue;
      ctx.fillStyle = `rgba(${NAVY},${(0.16 + 0.62 * z).toFixed(3)})`;
      const s = dot * (0.55 + 0.45 * z);
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    // países donde cotiza PGS
    for (const c of countries) {
      const [x, y, z] = project(c.lon, c.lat, sinT, cosT);
      if (z <= 0.05) continue;
      const isA = false;
      const r = (isA ? 4.5 : 2.4) * (0.6 + 0.4 * z) * Math.max(1, R / 420);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = '#F7DA50'; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${NAVY},${.55 * z + .2})`; ctx.stroke();
      if (false) {
        const p = (pulse % 1);
        ctx.beginPath(); ctx.arc(x, y, r + 4 + p * 18, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${NAVY},${(1 - p) * .5})`; ctx.stroke();
        ctx.font = '600 12px Manrope, system-ui, sans-serif';
        ctx.fillStyle = `rgba(${NAVY},.9)`;
        ctx.fillText(c.name, x + r + 8, y + 4);
      }
    }
    drawActive(sinT, cosT);
  }

  function drawActive(sinT, cosT) {
    if (!active) return;
    const [x, y, z] = project(active.lon, active.lat, sinT, cosT);
    if (z <= 0.05) return;
    const r = 4.5 * Math.max(1, R / 420);
    const p = pulse % 1;
    ctx.beginPath(); ctx.arc(x, y, r + 4 + p * 18, 0, Math.PI * 2);
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${NAVY},${((1 - p) * .5).toFixed(3)})`; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#F7DA50'; ctx.fill(); ctx.strokeStyle = `rgba(${NAVY},.9)`; ctx.stroke();
    ctx.font = '600 13px Manrope, system-ui, sans-serif';
    const tw = ctx.measureText(active.name).width;
    ctx.fillStyle = 'rgba(255,253,248,.92)';
    ctx.fillRect(x + r + 8, y - 10, tw + 14, 20);
    ctx.fillStyle = `rgba(${NAVY},1)`;
    ctx.fillText(active.name, x + r + 15, y + 4.5);
  }

  function tick(t) {
    const dt = Math.min(64, t - (last || t)); last = t;
    if (target) {
      let d = ((target.rot - rot + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      rot += d * Math.min(1, dt * 0.004);
      tilt += (target.tilt - tilt) * Math.min(1, dt * 0.004);
      if (Math.abs(d) < 0.001) target = null;
    } else if (!reduce) {
      rot += dt * 0.00003;
    }
    pulse += dt * 0.0008;
    draw();
    if (visible && (!reduce || target || active)) requestAnimationFrame(tick);
    else last = 0;
  }

  function start() { if (visible) requestAnimationFrame(tick); }

  window.PGSGlobe = {
    focus(name) {
      const row = (PGS.paises || []).find(([n]) => n === name);
      if (!row) { active = null; draw(); return; }
      const c = { name: name.replace(' (VEN)', ''), lon: row[1][0] * D, lat: row[1][1] * D };
      active = c;
      // el país queda un poco por debajo del centro, entre el texto y el cotizador
      const off = (w < 600 ? 4 : 8) * D;
      target = { rot: -c.lon, tilt: Math.max(-50 * D, Math.min(60 * D, c.lat * D + off)) };
      if (reduce) { rot = target.rot; tilt = target.tilt; target = null; draw(); return; }
      last = 0; start();
    }
  };

  new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) start(); })
    .observe(canvas);
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); draw(); }, 120); });
  layout(); draw();
  if (!reduce) start();
})();
