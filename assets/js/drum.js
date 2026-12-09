/* Dibuja un tambor de aceite (Canvas 2D) con su etiqueta. Uso: MMDrum(aceite) -> canvas 800x1000 */
(function(){
"use strict";
  function hex(h) { h = h.replace("#", ""); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function tone(c, t) { // t<0 sombra, t>0 hacia blanco
    return c.map(function (v) { return Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t); });
  }
  function rgb(c, a) { return a == null ? "rgb(" + c.join(",") + ")" : "rgba(" + c.join(",") + "," + a + ")"; }
  var TW = 800, TH = 1000, BL = 120, BW = 560, YT = 150, YB = 900, RY = 46, MID = 525, GROUND = 946;

  function drumTexture(o) {
    var cv = document.createElement("canvas"); cv.width = TW; cv.height = TH;
    var g = cv.getContext("2d"), base = hex(o.tambor), L = BL, R = BL + BW, cx = TW / 2, rx = BW / 2;
    // sombra en el suelo
    var sh = g.createRadialGradient(cx, GROUND - 4, 0, cx, GROUND - 4, 1);
    g.save(); g.translate(cx, GROUND - 4); g.scale(380, 44);
    sh = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    sh.addColorStop(0, "rgba(10,18,48,.35)"); sh.addColorStop(.5, "rgba(10,18,48,.15)"); sh.addColorStop(1, "rgba(0,2,12,0)");
    g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore();

    // cuerpo
    function bodyPath() {
      g.beginPath(); g.moveTo(L, YT); g.lineTo(L, YB);
      g.ellipse(cx, YB, rx, RY, 0, Math.PI, 0, true);
      g.lineTo(R, YT); g.ellipse(cx, YT, rx, RY, 0, 0, Math.PI, false); g.closePath();
    }
    var lg = g.createLinearGradient(L, 0, R, 0);
    [[0, -.72], [.06, -.45], [.18, -.08], [.3, .28], [.36, .42], [.42, .18], [.6, -.05], [.8, -.32], [.93, -.55], [1, -.7]]
      .forEach(function (s) { lg.addColorStop(s[0], rgb(tone(base, s[1]))); });
    bodyPath(); g.fillStyle = lg; g.fill();
    // luz ámbar lateral (la única luz cálida)
    g.save(); bodyPath(); g.clip();
    var am = g.createLinearGradient(L, 0, R, 0);
    am.addColorStop(.9, "rgba(242,169,59,0)"); am.addColorStop(.975, "rgba(242,169,59,.28)"); am.addColorStop(1, "rgba(242,169,59,.05)");
    g.fillStyle = am; g.fillRect(L, 0, BW, TH);
    // brillo vertical fino
    var sp = g.createLinearGradient(L, 0, R, 0);
    sp.addColorStop(.31, "rgba(255,255,255,0)"); sp.addColorStop(.335, "rgba(255,255,255,.22)"); sp.addColorStop(.36, "rgba(255,255,255,0)");
    g.fillStyle = sp; g.fillRect(L, 0, BW, TH);
    // aros de rodadura y bordes
    [YT + 18, YT + (YB - YT) * .34, YT + (YB - YT) * .67, YB - 18].forEach(function (y, k) {
      var big = k === 1 || k === 2;
      g.lineWidth = big ? 9 : 6;
      g.strokeStyle = rgb(tone(base, -.6), .85); g.beginPath(); g.ellipse(cx, y + (big ? 4 : 3), rx + 1, RY, 0, 0, Math.PI); g.stroke();
      g.strokeStyle = rgb(tone(base, .45), .55); g.beginPath(); g.ellipse(cx, y - (big ? 3 : 2), rx + 1, RY, 0, 0, Math.PI); g.stroke();
    });
    // etiqueta (curvada por sombreado)
    var ly = YT + (YB - YT) * .37, lh = (YB - YT) * .29, lw = BW * .6, lx = cx - lw / 2;
    var lab = g.createLinearGradient(lx, 0, lx + lw, 0);
    lab.addColorStop(0, "#c9cfdb"); lab.addColorStop(.25, "#f4f6fa"); lab.addColorStop(.6, "#eef1f6"); lab.addColorStop(1, "#b9c0cf");
    g.fillStyle = lab; g.fillRect(lx, ly, lw, lh);
    g.textAlign = "center"; g.textBaseline = "alphabetic";
    // marca
    g.fillStyle = "#1d2b55"; g.font = "800 " + Math.round(lh * .2) + "px Shoulders, Arial Narrow, sans-serif";
    g.fillText(o.marca.toUpperCase(), cx + 8, ly + lh * .25);
    g.fillStyle = "#F2A93B"; g.beginPath();
    var dx = cx - g.measureText(o.marca.toUpperCase()).width / 2 - 6, dy = ly + lh * .13;
    g.moveTo(dx, dy - 9); g.bezierCurveTo(dx + 7, dy + 1, dx + 6, dy + 9, dx, dy + 9); g.bezierCurveTo(dx - 6, dy + 9, dx - 7, dy + 1, dx, dy - 9); g.fill();
    // franja con viscosidad
    var by = ly + lh * .32, bh = lh * .42;
    var band = g.createLinearGradient(lx, 0, lx + lw, 0);
    band.addColorStop(0, "#0b1d55"); band.addColorStop(.3, "#1c47a0"); band.addColorStop(1, "#0a1a4d");
    g.fillStyle = band; g.fillRect(lx, by, lw, bh);
    g.fillStyle = "#fff"; g.font = "900 " + Math.round(bh * .62) + "px Shoulders, Arial Narrow, sans-serif";
    g.fillText(o.sae, cx, by + bh * .66);
    g.font = "600 " + Math.round(bh * .17) + "px 'Inter Tight', Arial, sans-serif";
    g.fillText((o.sub ? o.sub + " · " : "") + o.tipo.toUpperCase(), cx, by + bh * .9);
    // firma Monte Moro
    g.fillStyle = "#1d2b55"; g.font = "900 " + Math.round(lh * .13) + "px Shoulders, Arial Narrow, sans-serif";
    g.fillText("MONTE MORO", cx, ly + lh * .93);
    g.restore();

    // tapa superior
    var top = g.createLinearGradient(L, YT - RY, R, YT + RY);
    top.addColorStop(0, rgb(tone(base, -.25))); top.addColorStop(.5, rgb(tone(base, .12))); top.addColorStop(1, rgb(tone(base, -.5)));
    g.fillStyle = top; g.beginPath(); g.ellipse(cx, YT, rx, RY, 0, 0, Math.PI * 2); g.fill();
    g.lineWidth = 7; g.strokeStyle = rgb(tone(base, .4), .7); g.beginPath(); g.ellipse(cx, YT, rx - 4, RY - 3, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    g.lineWidth = 3; g.strokeStyle = rgb(tone(base, -.6), .8); g.beginPath(); g.ellipse(cx, YT + 2, rx - 18, RY - 10, 0, 0, Math.PI * 2); g.stroke();
    // reflejo ámbar sobre la tapa
    g.save(); g.beginPath(); g.ellipse(cx, YT, rx, RY, 0, 0, Math.PI * 2); g.clip();
    g.translate(cx + rx * .35, YT - 6); g.scale(rx * .7, RY * .8);
    var ag = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    ag.addColorStop(0, "rgba(242,169,59,.45)"); ag.addColorStop(1, "rgba(242,169,59,0)");
    g.fillStyle = ag; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore();
    // tapones
    [[cx - rx * .52, YT + 6, 26], [cx + rx * .5, YT - 4, 17]].forEach(function (b) {
      g.fillStyle = rgb(tone(base, -.65)); g.beginPath(); g.ellipse(b[0], b[1] + 3, b[2], b[2] * .42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = rgb(tone(base, .3)); g.beginPath(); g.ellipse(b[0], b[1], b[2] * .78, b[2] * .32, 0, 0, Math.PI * 2); g.fill();
    });
    return cv;
  }
  window.MMDrum = drumTexture;
})();
