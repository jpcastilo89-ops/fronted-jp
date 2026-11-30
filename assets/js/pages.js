/* Herramientas de las páginas internas: cotizadores, calculadoras, agenda, preguntas y blog */
(function () {
  const C = window.PGS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const num = v => { const n = parseFloat(String(v || '').replace(/[^\d.,-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  const usd = n => '$' + Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
  $$('[data-print]').forEach(b => b.addEventListener('click', () => print()));

  // ---------- Salud: cotizador completo con familia ----------
  const fs = $('#form-salud');
  if (fs) {
    const list = $('[data-family]', fs);
    $$('[data-add]', fs).forEach(b => b.addEventListener('click', () => {
      const tipo = b.dataset.add;
      if (tipo === 'Cónyuge' && $('[data-tipo="Cónyuge"]', list)) return;
      const row = document.createElement('div');
      row.className = 'member'; row.dataset.tipo = tipo;
      const id = Math.random().toString(36).slice(2, 7);
      row.innerHTML = `<b>${tipo}</b>
        <label class="sr-only" for="e${id}">Edad de ${tipo}</label><input id="e${id}" type="number" min="0" max="99" inputmode="numeric" placeholder="Edad">
        <label class="sr-only" for="x${id}">Sexo de ${tipo}</label><select id="x${id}"><option>Femenino</option><option>Masculino</option></select>
        <button type="button" aria-label="Quitar ${tipo}">×</button>`;
      $('button', row).addEventListener('click', () => { row.remove(); b.disabled = false; });
      list.append(row); $('input', row).focus();
      if (tipo === 'Cónyuge') b.disabled = true;
    }));
    fs.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('[data-error]', fs), d = new FormData(fs);
      const pais = d.get('pais'), edad = d.get('edad');
      if (!pais) { err.textContent = 'Elige tu país de residencia.'; fs.pais.focus(); return; }
      if (!edad || edad < 0 || edad > 99) { err.textContent = 'Escribe tu edad (entre 0 y 99 años).'; fs.edad.focus(); return; }
      const fam = $$('.member', list).map(r => ({ tipo: r.dataset.tipo, edad: $('input', r).value, sexo: $('select', r).value }));
      const falta = fam.find(f => !f.edad);
      if (falta) { err.textContent = `Escribe la edad de ${falta.tipo.toLowerCase()}.`; return; }
      err.textContent = '';
      const famTxt = fam.map(f => `${f.tipo}: ${f.edad} años, ${f.sexo.toLowerCase()}`);
      PGSResult({
        filas: [['Seguro', 'Salud internacional'], ['País', pais], ['Titular', `${edad} años, ${d.get('sexo').toLowerCase()}`],
                ['Pago', d.get('frecuencia')], ['Familiares', famTxt.length ? famTxt.join('<br>') : 'Ninguno']],
        mensaje: `Hola PGS, quiero cotizar un seguro de salud internacional.\nPaís: ${pais}\nTitular: ${edad} años, ${d.get('sexo')}\nFrecuencia de pago: ${d.get('frecuencia')}` +
          (famTxt.length ? `\nFamiliares:\n- ${famTxt.join('\n- ')}` : ''),
        asunto: 'Cotización de seguro de salud',
        agendar: { seguro: 'salud', pais, edad, quien: fam.length ? 'familia' : 'yo' }
      });
    });
  }

  // ---------- Viajeros ----------
  const fv = $('#form-viaje');
  if (fv) {
    const hoy = new Date().toISOString().slice(0, 10);
    fv.ida.min = hoy; fv.vuelta.min = hoy;
    fv.ida.addEventListener('change', () => { fv.vuelta.min = fv.ida.value || hoy; });
    fv.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('[data-error]', fv), d = new FormData(fv);
      if (!d.get('origen')) { err.textContent = 'Elige tu país de residencia.'; fv.origen.focus(); return; }
      if (!d.get('destino').trim()) { err.textContent = 'Escribe tu destino.'; fv.destino.focus(); return; }
      if (!d.get('ida') || !d.get('vuelta') || d.get('vuelta') < d.get('ida')) { err.textContent = 'Revisa las fechas de salida y regreso.'; fv.ida.focus(); return; }
      err.textContent = '';
      const f = s => new Date(s + 'T12:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
      PGSResult({
        filas: [['Seguro', 'Viaje'], ['Desde', d.get('origen')], ['Destino', d.get('destino')], ['Fechas', `${f(d.get('ida'))} al ${f(d.get('vuelta'))}`],
                ['Viajeros', `${d.get('viajeros')}${d.get('edades') ? ' (' + d.get('edades') + ' años)' : ''}`]],
        mensaje: `Hola PGS, quiero cotizar un seguro de viaje.\nVivo en: ${d.get('origen')}\nDestino: ${d.get('destino')}\nSalida: ${f(d.get('ida'))}\nRegreso: ${f(d.get('vuelta'))}\nViajeros: ${d.get('viajeros')}${d.get('edades') ? '\nEdades: ' + d.get('edades') : ''}`,
        asunto: 'Cotización de seguro de viaje',
        agendar: { seguro: 'viajeros', pais: d.get('origen') }
      });
    });
  }

  // ---------- Vida: calculadora del beneficio ----------
  const cv = $('#calc-vida');
  if (cv) {
    const calc = () => {
      const sum = g => $$(`[data-sum="${g}"]`, cv).reduce((a, i) => a + num(i.value), 0);
      const k = n => num($(`[data-k="${n}"]`, cv).value);
      const inm = sum('inm'), act = sum('act');
      const sub = (k('mensual') + k('educacion')) * 12 * k('anios');
      const res = Math.max(0, inm + sub - act);
      $('[data-total="inm"]', cv).textContent = usd(inm);
      $('[data-total="sub"]', cv).textContent = usd(sub);
      $('[data-total="act"]', cv).textContent = usd(act);
      $('[data-total="res"]', cv).textContent = usd(res);
      return { inm, sub, act, res };
    };
    cv.addEventListener('input', calc);
    cv.addEventListener('submit', e => {
      e.preventDefault();
      const r = calc();
      PGSResult({
        titulo: 'Tu diagnóstico', tituloEm: 'de seguro de vida',
        texto: 'Con este monto un asesor de PGS te propone planes temporal, universal o indexada. Elige cómo prefieres seguir:',
        filas: [['Necesidades inmediatas', usd(r.inm)], ['Necesidades de subsistencia', usd(r.sub)], ['Tus activos', usd(r.act)], ['Seguro a cubrir', `<strong>${usd(r.res)}</strong>`]],
        mensaje: `Hola PGS, usé la calculadora de vida.\nSeguro a cubrir: ${usd(r.res)}\n(Necesidades inmediatas ${usd(r.inm)}, subsistencia ${usd(r.sub)}, activos ${usd(r.act)})\nQuiero cotizar una póliza de vida.`,
        asunto: 'Cotización de seguro de vida', agendar: { seguro: 'vida' }
      });
    });
  }

  // ---------- Ahorro: calculadora de jubilación ----------
  const cr = $('#calc-retiro');
  if (cr) {
    const calc = () => {
      const k = n => num($(`[data-k="${n}"]`, cr).value);
      const actual = k('actual'), retiro = k('retiro'), vida = k('vida'), gasto = k('gasto');
      const anios = Math.max(0, retiro - actual), aRetiro = Math.max(0, vida - retiro);
      const meta = gasto * 12 * aRetiro, mensual = anios ? meta / (anios * 12) : 0;
      $('[data-out="meta"]', cr).textContent = usd(meta);
      $('[data-out="anios"]', cr).textContent = anios;
      $('[data-out="retiro"]', cr).textContent = aRetiro;
      $('[data-out="mensual"]', cr).textContent = usd(mensual);
      return { actual, retiro, vida, gasto, anios, aRetiro, meta, mensual };
    };
    cr.addEventListener('input', calc);
    cr.addEventListener('submit', e => {
      e.preventDefault();
      const r = calc();
      PGSResult({
        titulo: 'Tu meta', tituloEm: 'para el retiro',
        texto: 'Un asesor de PGS te muestra planes de ahorro a 10, 15 o 20 años para alcanzarla. Elige cómo prefieres seguir:',
        filas: [['Meta financiera', `<strong>${usd(r.meta)}</strong>`], ['Años productivos', r.anios], ['Años de retiro', r.aRetiro], ['Ahorro mensual sin rendimientos', usd(r.mensual)]],
        mensaje: `Hola PGS, usé la calculadora de jubilación.\nEdad actual: ${r.actual} · Retiro: ${r.retiro} · Vida: ${r.vida}\nGasto mensual: ${usd(r.gasto)}\nMeta financiera: ${usd(r.meta)}\nQuiero un plan de ahorro.`,
        asunto: 'Plan de ahorro para la jubilación', agendar: { seguro: 'ahorro', edad: r.actual }
      });
    });
  }

  // ---------- Agenda ----------
  const cal = $('[data-cal]'), fc = $('#form-cita');
  if (cal && fc) {
    const A = C.agenda, q = new URLSearchParams(location.search);
    const temas = { salud: 'Salud', vida: 'Vida', viajeros: 'Viajeros', ahorro: 'Ahorro' };
    if (temas[q.get('seguro')]) fc.tema.value = temas[q.get('seguro')];
    const extra = [q.get('pais') && `País: ${q.get('pais')}`, q.get('edad') && `Edad: ${q.get('edad')}`].filter(Boolean).join(' · ');
    if (extra) fc.nota.value = `Vengo del cotizador. ${extra}`;
    $('[data-tz]').textContent = `· ${A.zona}`;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const limit = new Date(today); limit.setDate(limit.getDate() + A.semanas * 7);
    let view = new Date(today.getFullYear(), today.getMonth(), 1), pick = { dia: null, hora: null };
    const fmtDia = d => d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    const showPick = () => {
      $('[data-pick]').innerHTML = pick.dia ? `Cita: <b>${fmtDia(pick.dia)}</b>${pick.hora ? ` a las <b>${pick.hora}</b>` : ' · elige una hora'}` : 'Sin día ni hora elegidos todavía.';
    };
    const render = () => {
      const mt = view.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); $('[data-month]').textContent = mt[0].toUpperCase() + mt.slice(1);
      const first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      let h = '<span></span>'.repeat(first);
      for (let i = 1; i <= days; i++) {
        const d = new Date(view.getFullYear(), view.getMonth(), i), dow = d.getDay() || 7;
        const ok = d > today && d <= limit && A.dias.includes(dow);
        const sel = pick.dia && d.getTime() === pick.dia.getTime();
        h += `<button type="button" ${ok ? '' : 'disabled'} aria-pressed="${sel}" data-d="${d.getTime()}" aria-label="${fmtDia(d)}${ok ? '' : ', no disponible'}" class="${d.getTime() === today.getTime() ? 'is-today' : ''}">${i}</button>`;
      }
      $('[data-days]').innerHTML = h;
      $('[data-prev]').disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
      $('[data-next]').disabled = new Date(view.getFullYear(), view.getMonth() + 1, 1) > limit;
    };
    const renderSlots = () => {
      $('[data-slots]').innerHTML = A.horas.map(t => `<button type="button" aria-pressed="${pick.hora === t}" data-h="${t}">${t}</button>`).join('');
    };
    $('[data-prev]').addEventListener('click', () => { view.setMonth(view.getMonth() - 1); render(); });
    $('[data-next]').addEventListener('click', () => { view.setMonth(view.getMonth() + 1); render(); });
    $('[data-days]').addEventListener('click', e => {
      const b = e.target.closest('button[data-d]'); if (!b || b.disabled) return;
      pick = { dia: new Date(+b.dataset.d), hora: null }; render(); renderSlots(); showPick();
    });
    $('[data-slots]').addEventListener('click', e => {
      const b = e.target.closest('button[data-h]'); if (!b) return;
      pick.hora = b.dataset.h; renderSlots(); showPick();
    });
    const hasDay = m => { for (let i = 1; i <= 31; i++) { const d = new Date(m.getFullYear(), m.getMonth(), i); if (d.getMonth() !== m.getMonth()) break; if (d > today && d <= limit && A.dias.includes(d.getDay() || 7)) return true; } return false; };
    if (!hasDay(view)) view.setMonth(view.getMonth() + 1);
    render(); showPick();
    fc.addEventListener('submit', e => {
      e.preventDefault();
      const err = $('[data-error]', fc);
      if (!pick.dia || !pick.hora) { err.textContent = 'Elige un día y una hora en el calendario.'; return; }
      if (!fc.nombre.value.trim()) { err.textContent = 'Escribe tu nombre.'; fc.nombre.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fc.email.value)) { err.textContent = 'Escribe un correo válido.'; fc.email.focus(); return; }
      err.textContent = '';
      const msg = `Hola PGS, quiero agendar una asesoría gratuita.\nDía: ${fmtDia(pick.dia)}\nHora: ${pick.hora} (${A.zona})\nNombre: ${fc.nombre.value}\nCorreo: ${fc.email.value}\nTeléfono: ${fc.tel.value || '-'}\nMe interesa: ${fc.tema.value}${fc.nota.value ? '\nComentario: ' + fc.nota.value : ''}`;
      if (C.whatsapp) open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      else location.href = `mailto:${C.email}?subject=${encodeURIComponent('Asesoría gratuita: ' + fmtDia(pick.dia) + ' ' + pick.hora)}&body=${encodeURIComponent(msg)}`;
      $('[data-pick]').innerHTML = `Solicitud preparada para el <b>${fmtDia(pick.dia)}</b> a las <b>${pick.hora}</b>. Envía el correo que se abrió y un asesor te confirmará la cita.`;
    });
  }

  // ---------- Preguntas frecuentes ----------
  const faq = $('[data-faq]'), fsr = $('#f-search');
  if (faq && fsr) {
    const items = $$('.qa', faq);
    items.forEach(it => { it._q = $('summary', it).textContent; it._a = $('.qa__a', it).textContent; });
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const filter = () => {
      const q = norm(fsr.value.trim()); let n = 0;
      items.forEach(it => {
        const hit = !q || norm(it._q + ' ' + it._a).includes(q);
        it.hidden = !hit; if (hit) n++;
        const s = $('summary', it);
        if (!q) s.textContent = it._q;
        else { const i = norm(it._q).indexOf(q); s.innerHTML = i < 0 ? it._q : it._q.slice(0, i) + '<mark>' + it._q.slice(i, i + q.length) + '</mark>' + it._q.slice(i + q.length); }
      });
      $('#f-count').innerHTML = q ? (n ? `${n} ${n === 1 ? 'pregunta encontrada' : 'preguntas encontradas'}` : 'No encontramos esa pregunta. <a class="link" href="/agendar/">Pregúntanos en una asesoría</a>.') : '';
    };
    fsr.addEventListener('input', filter);
    $$('[data-sugs] button').forEach(b => b.addEventListener('click', () => { fsr.value = b.textContent; filter(); fsr.focus(); }));
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t && t.tagName === 'DETAILS') t.open = true; }
  }

  // ---------- Blog por categorías ----------
  const fl = $('[data-filter]'), posts = $$('[data-posts] .post');
  if (fl && posts.length) {
    const set = cat => {
      $$('button', fl).forEach(b => b.setAttribute('aria-selected', b.dataset.cat === cat));
      posts.forEach(p => { p.hidden = !!cat && p.dataset.cat !== cat; if (!p.hidden) p.classList.add('is-in'); });
    };
    fl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(b.dataset.cat); history.replaceState(null, '', b.dataset.cat ? `?categoria=${b.dataset.cat}` : location.pathname); });
    const c = new URLSearchParams(location.search).get('categoria');
    if (c) set(c);
  }
})();
