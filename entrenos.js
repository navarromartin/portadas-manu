// Plantilla de entrenos: portada + una hoja A4 por ejercicio (texto + vídeo con QR).
// Los planes se guardan en localStorage y se pueden exportar/importar como .json.
(function () {
  const $ = (id) => document.getElementById(id);
  const CLAVE = 'manu-entrenos-v1';
  const CLAVE_CONTACTO = 'manu-contacto-v1';

  const CONTACTO_INICIAL = { telefono: '658 146 167', email: 'manugolffitness@gmail.com', instagram: '@manugolffitness' };
  const ejercicioVacio = () => ({ bloque: '', nombre: '', series: '', reps: '', descanso: '', carga: '', texto: '', video: '' });
  const planVacio = () => ({ id: 'p' + Date.now().toString(36), titulo: '', cliente: '', periodo: '', objetivo: '', notas: '', ejercicios: [ejercicioVacio()], editado: Date.now() });
  const ejemplo = () => ({
    ...planVacio(),
    titulo: 'Fuerza y rotación', cliente: 'Cliente de ejemplo', periodo: 'Semanas 1–4 · Diciembre 2026',
    objetivo: 'Ganar estabilidad de cadera y velocidad de rotación para sumar distancia en el drive sin perder control.',
    notas: '2–3 sesiones por semana, con al menos un día de descanso entre ellas.\nCalienta 10 minutos antes de empezar.\nApunta la carga que usas en cada sesión.',
    ejercicios: [
      { bloque: 'Día 1 · Bloque A', nombre: 'Rotación con balón medicinal', series: '3', reps: '8 por lado', descanso: '60 s', carga: '4 kg',
        texto: 'Colócate de lado a la pared, en posición de golpeo, con el balón a la altura de la cadera.\n- Gira desde la cadera, no desde los brazos.\n- Lanza el balón contra la pared con toda la intención y recógelo controlado.\n- Mantén el pie de atrás apoyado hasta el final del giro.\nSi notas molestias en la zona lumbar, reduce el peso del balón.',
        video: 'https://www.instagram.com/manugolffitness/' },
      { bloque: 'Día 1 · Bloque A', nombre: 'Landmine con giro', series: '3', reps: '10 por lado', descanso: '75 s', carga: 'Barra + 5 kg',
        texto: 'Sujeta el extremo de la barra con las dos manos a la altura del pecho.\n- Lleva la barra de un lado a otro girando el tronco y pivotando el pie contrario.\n- Brazos casi estirados: el movimiento sale del tronco y la cadera.\nControla la bajada en cada lado; no dejes que la barra te arrastre.',
        video: '' },
    ],
  });

  // ---------- Estado ----------
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let planes = leer(CLAVE, null);
  if (!Array.isArray(planes) || !planes.length) planes = [ejemplo()];
  let actual = planes[0];
  let contacto = { ...CONTACTO_INICIAL, ...leer(CLAVE_CONTACTO, {}) };
  const guardar = () => { actual.editado = Date.now(); escribir(CLAVE, planes); escribir(CLAVE_CONTACTO, contacto); };

  // ---------- Utilidades ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dos = (n) => String(n).padStart(2, '0');
  const nombrePlan = (p) => [p.titulo || 'Plan sin título', p.cliente].filter(Boolean).join(' · ');
  const urlValida = (u) => /^https?:\/\/\S+\.\S+/i.test((u || '').trim());
  const urlCorta = (u) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  function qrSvg(texto) {
    const q = qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#142116"/></svg>`;
  }
  // Párrafos y listas: las líneas que empiezan por «-» o «•» forman una lista.
  function textoHtml(t) {
    const out = []; let lista = [];
    const cerrar = () => { if (lista.length) { out.push('<ul>' + lista.map((l) => `<li>${esc(l)}</li>`).join('') + '</ul>'); lista = []; } };
    for (const linea of String(t || '').split('\n')) {
      const l = linea.trim();
      if (!l) { cerrar(); continue; }
      const m = l.match(/^[-•·*]\s*(.+)/);
      if (m) lista.push(m[1]); else { cerrar(); out.push(`<p>${esc(l)}</p>`); }
    }
    cerrar(); return out.join('');
  }

  // ---------- Hojas ----------
  function portada(p, total) {
    const lista = p.ejercicios.map((e, i) => `<li><span>${dos(i + 1)}</span>${esc(e.nombre || 'Ejercicio')}</li>`).join('');
    const info = [p.objetivo && `<div><h3>Objetivo</h3><p>${esc(p.objetivo)}</p></div>`, p.notas && `<div><h3>Indicaciones</h3><p>${esc(p.notas)}</p></div>`].filter(Boolean);
    return `<div class="hoja portada">
      <div class="m">${MARCA.m}</div>
      <div class="etiqueta-sup">${total} ${total === 1 ? 'ejercicio' : 'ejercicios'}</div>
      <div class="bloque">
        <p class="eyebrow">Plan de entrenamiento</p>
        <h1>${esc(p.titulo || 'Plan de entrenamiento')}</h1>
        ${p.cliente ? `<p class="para">Para ${esc(p.cliente)}</p>` : ''}
        ${p.periodo ? `<p class="periodo">${esc(p.periodo)}</p>` : ''}
      </div>
      <div class="info" ${info.length === 1 ? 'style="grid-template-columns:1fr"' : ''}>${info.join('')}</div>
      ${total ? `<div class="indice" style="position:absolute;left:18mm;right:18mm;top:${info.length ? 222 : 168}mm"><h3>Ejercicios</h3><ol>${lista}</ol></div>` : ''}
      <div class="pie"><div class="wm">${MARCA.golfFitness}</div>
        <div class="contacto">${[contacto.telefono, contacto.email, contacto.instagram].filter(Boolean).map(esc).join('<br>')}</div></div>
    </div>`;
  }
  function hojaEjercicio(p, e, i, total) {
    const datos = [['Series', e.series], ['Repeticiones', e.reps], ['Descanso', e.descanso], ['Carga', e.carga]]
      .filter(([, v]) => String(v || '').trim()).map(([k, v]) => `<div class="dato"><small>${k}</small><strong>${esc(v)}</strong></div>`).join('');
    const hayVideo = urlValida(e.video);
    const url = (e.video || '').trim();
    const video = hayVideo ? `<a class="video" href="${esc(url)}" target="_blank" rel="noopener">
        <div class="qr">${qrSvg(url)}</div>
        <div><p class="eyebrow">Vídeo del ejercicio</p><p class="accion">Escanea el código o pulsa aquí para verlo</p>
        <p class="url">${esc(urlCorta(url))}</p><span class="ir">Ver vídeo</span></div></a>` : '';
    return `<div class="hoja ejercicio">
      <div class="cab"><div class="m">${MARCA.m}</div><span>Manu Golf Fitness</span>
        <span class="quien">${esc([p.cliente, p.titulo].filter(Boolean).join(' · '))}</span></div>
      <div class="titulo"><p class="numero"><b>${dos(i + 1)}</b>${e.bloque ? ' · ' + esc(e.bloque) : ''}</p>
        <h2>${esc(e.nombre || 'Ejercicio')}</h2>${datos ? `<div class="datos">${datos}</div>` : ''}</div>
      <div class="texto" data-hay-video="${hayVideo ? 1 : 0}">${e.texto ? '<h3>Cómo hacerlo</h3>' + textoHtml(e.texto) : ''}</div>
      ${video}
      <div class="pie-hoja"><span>${esc(contacto.telefono || '')}${contacto.telefono && contacto.instagram ? ' · ' : ''}${esc(contacto.instagram || '')}</span><span>${i + 2} / ${total + 1}</span></div>
    </div>`;
  }

  // Ajusta la escala de la vista previa al ancho disponible.
  function escala() {
    const vista = $('vista');
    const ancho = vista.clientWidth - 32;
    const mm = 3.7795;
    const s = Math.min(1, Math.max(0.3, ancho / (210 * mm)));
    vista.style.setProperty('--escala', s.toFixed(3));
  }

  // Coloca el texto entre el título y el vídeo y avisa si no cabe.
  function encajar() {
    const hojas = [...document.querySelectorAll('.hoja.ejercicio')];
    const mm = 3.7795;
    hojas.forEach((h, i) => {
      const titulo = h.querySelector('.titulo'), texto = h.querySelector('.texto'), video = h.querySelector('.video');
      const top = titulo.offsetTop + titulo.offsetHeight + 9 * mm;
      const limite = video ? video.offsetTop - 8 * mm : h.offsetHeight - 20 * mm;
      texto.style.top = top + 'px';
      texto.style.height = Math.max(0, limite - top) + 'px';
      const desborda = texto.scrollHeight > texto.clientHeight + 1;
      const aviso = document.querySelectorAll('#ejercicios [data-aviso]')[i];
      if (aviso) aviso.hidden = !desborda;
    });
  }

  function pintarVista() {
    const p = actual, total = p.ejercicios.length;
    const hojas = [portada(p, total), ...p.ejercicios.map((e, i) => hojaEjercicio(p, e, i, total))];
    $('vista').innerHTML = hojas.map((h) => `<div class="hoja-marco">${h}</div>`).join('');
    escala(); encajar();
    document.title = ['Plan', p.titulo, p.cliente].filter(Boolean).join(' - ');
  }

  // ---------- Editor ----------
  const camposPlan = ['titulo', 'cliente', 'periodo', 'objetivo', 'notas'];
  const camposContacto = ['telefono', 'email', 'instagram'];

  function pintarLista() {
    const sel = $('lista');
    planes.sort((a, b) => b.editado - a.editado);
    sel.innerHTML = planes.map((p) => `<option value="${p.id}">${esc(nombrePlan(p))}</option>`).join('');
    sel.value = actual.id;
  }
  function pintarEjercicios(abrir) {
    const cont = $('ejercicios'); cont.innerHTML = '';
    const tpl = $('tpl-ejercicio');
    actual.ejercicios.forEach((e, i) => {
      const n = tpl.content.firstElementChild.cloneNode(true);
      n.querySelector('.num').textContent = dos(i + 1);
      n.querySelector('.tit').textContent = e.nombre || 'Ejercicio sin nombre';
      n.querySelectorAll('[data-k]').forEach((inp) => {
        inp.id = `e${i}-${inp.dataset.k}`; inp.previousElementSibling && (inp.previousElementSibling.htmlFor = inp.id);
        inp.value = e[inp.dataset.k] || '';
        inp.addEventListener('input', () => {
          e[inp.dataset.k] = inp.value;
          if (inp.dataset.k === 'nombre') n.querySelector('.tit').textContent = inp.value || 'Ejercicio sin nombre';
          cambio();
        });
      });
      n.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', (ev) => { ev.preventDefault(); accion(b.dataset.a, i); }));
      if (i === abrir) n.open = true;
      cont.appendChild(n);
    });
    $('cuenta').textContent = `(${actual.ejercicios.length})`;
  }
  function accion(a, i) {
    const L = actual.ejercicios; let abrir = i;
    if (a === 'subir' && i > 0) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; abrir = i - 1; }
    if (a === 'bajar' && i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; abrir = i + 1; }
    if (a === 'copiar') { L.splice(i + 1, 0, { ...L[i] }); abrir = i + 1; }
    if (a === 'quitar') { L.splice(i, 1); abrir = -1; }
    pintarEjercicios(abrir); cambio();
  }
  function cargarFormulario() {
    camposPlan.forEach((k) => { $(k).value = actual[k] || ''; });
    camposContacto.forEach((k) => { $(k).value = contacto[k] || ''; });
    pintarLista(); pintarEjercicios(0); pintarVista();
  }
  let t;
  function cambio() { guardar(); clearTimeout(t); t = setTimeout(() => { pintarVista(); const o = $('lista').selectedOptions[0]; if (o) o.textContent = nombrePlan(actual); }, 150); }

  camposPlan.forEach((k) => $(k).addEventListener('input', () => { actual[k] = $(k).value; cambio(); }));
  camposContacto.forEach((k) => $(k).addEventListener('input', () => { contacto[k] = $(k).value; cambio(); }));
  $('anadir').addEventListener('click', () => { actual.ejercicios.push(ejercicioVacio()); pintarEjercicios(actual.ejercicios.length - 1); cambio(); });
  $('lista').addEventListener('change', () => { actual = planes.find((p) => p.id === $('lista').value) || planes[0]; cargarFormulario(); });
  $('nuevo').addEventListener('click', () => { actual = planVacio(); planes.unshift(actual); guardar(); cargarFormulario(); $('titulo').focus(); });
  $('duplicar').addEventListener('click', () => {
    const copia = JSON.parse(JSON.stringify(actual)); copia.id = 'p' + Date.now().toString(36); copia.cliente = ''; copia.titulo = (actual.titulo || 'Plan') + ' (copia)';
    planes.unshift(copia); actual = copia; guardar(); cargarFormulario(); $('cliente').focus();
  });
  // Borrar con confirmación en dos pasos (los diálogos del navegador no siempre se muestran).
  $('borrarPlan').addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { b.dataset.seguro = ''; b.textContent = 'Borrar'; }, 3000); return; }
    planes = planes.filter((p) => p !== actual); if (!planes.length) planes = [planVacio()];
    actual = planes[0]; b.dataset.seguro = ''; b.textContent = 'Borrar'; guardar(); cargarFormulario();
  });
  $('exportar').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(actual, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = (nombrePlan(actual).replace(/[^\wáéíóúñü· -]/gi, '').trim() || 'plan') + '.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('importar').addEventListener('click', () => $('archivo').click());
  $('archivo').addEventListener('change', async () => {
    const f = $('archivo').files[0]; if (!f) return;
    try {
      const p = JSON.parse(await f.text());
      if (!Array.isArray(p.ejercicios)) throw new Error('formato');
      p.id = 'p' + Date.now().toString(36); planes.unshift(p); actual = p; guardar(); cargarFormulario();
    } catch { alert('Ese archivo no es un plan de entrenamiento válido.'); }
    $('archivo').value = '';
  });
  $('pdf').addEventListener('click', () => { pintarVista(); window.print(); });
  window.addEventListener('resize', () => { escala(); });
  window.addEventListener('beforeprint', () => { $('vista').style.setProperty('--escala', 1); });
  window.addEventListener('afterprint', escala);

  // Pinta el símbolo de la barra.
  document.querySelectorAll('[data-marca]').forEach((el) => { el.innerHTML = MARCA[el.dataset.marca]; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => encajar());
  cargarFormulario();
})();
