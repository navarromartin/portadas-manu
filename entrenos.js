// Plantilla de entrenos. Dos formatos:
// - «semanal»: calentamiento común + una tabla de ejercicios por día (Ejercicio · Series y repes · vídeo opcional).
//   Las tablas se reparten solas entre hojas A4 y repiten la cabecera al continuar.
// - «fichas»: portada + una hoja A4 por ejercicio (texto + vídeo con QR).
// Los planes se guardan en localStorage y se pueden exportar/importar como .json.
(function () {
  const $ = (id) => document.getElementById(id);
  const CLAVE = 'manu-entrenos-v1';
  const CLAVE_CONTACTO = 'manu-contacto-v1';
  const CLAVE_EJEMPLO_SEMANAL = 'manu-entrenos-ejemplo-semanal';

  const CONTACTO_INICIAL = { telefono: '658 146 167', email: 'manugolffitness@gmail.com', instagram: '@manugolffitness' };
  const ejercicioVacio = () => ({ bloque: '', nombre: '', series: '', reps: '', descanso: '', carga: '', texto: '', video: '' });
  const filaVacia = () => ({ nombre: '', pauta: '', video: '' });
  const diaVacio = (n) => ({ nombre: n ? `Día ${n}` : '', nota: '', video: '', ejercicios: [filaVacia()] });
  const nuevoId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const planVacio = () => ({
    id: nuevoId(), tipo: 'semanal', portada: true, diaPorHoja: false,
    titulo: '', cliente: '', periodo: '', objetivo: '', notas: '', calentamiento: '',
    dias: [diaVacio(1)], ejercicios: [ejercicioVacio()], editado: Date.now(),
  });
  const ejemploFichas = () => ({
    ...planVacio(), tipo: 'fichas',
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
  // Plan por días con la estructura que usa Manu (calentamiento común + tabla por día).
  const f = (nombre, pauta, video = '') => ({ nombre, pauta, video });
  const ejemploSemanal = () => ({
    ...planVacio(), tipo: 'semanal',
    titulo: 'Plan de noviembre', cliente: 'Cliente de ejemplo', periodo: 'Noviembre 2026',
    calentamiento: 'Haz el mismo calentamiento todos los días:\n1. Foam roller: le doy muchísima importancia.\n2. Movilidad: cada semana cambiamos los 4 ejercicios, aunque alguno se mantiene.\n\nMovilidad de esta semana: cada ejercicio 30–40 segundos, una sola vez.\n1. Cat-camel\n2. 90-90: nivel 2 (sin manos apoyadas) y nivel 3 (subiendo culo)\n3. Estiramiento de glúteo\n4. Movilidad torácica en cuadrupedia (mano en la cabeza y saludamos)',
    dias: [
      { nombre: 'Día 1', nota: '', video: 'https://www.instagram.com/manugolffitness/', ejercicios: [
        f('Hip thrust', '15 repes y 3 series'),
        f('Press hombro con mancuernas en banco casi inclinado del todo', '10 repes y 3 series'),
        f('Zancada atrás estática (notar culo)', '8 repes por pierna y 3 series'),
        f('Press inclinado (pecho) con mancuernas', '10 repes y 3 series'),
        f('Desde sentado en el cajón, salto explosivo a una pierna', '8 repes por pierna y 3 series'),
        f('En posición de golf, abrazando un balón medicinal pesado, hacemos el giro intentando girar lo máximo', '12 giros lado de lanzamiento y 8 al otro lado · 3 series'),
        f('Con un balón medicinal menos pesado, en posición de golf y haciendo el gesto normal: en la bajada lo soltamos a máxima velocidad, al lado de la pierna derecha', '10 lanzamientos lado de lanzamiento y 8 al otro lado · 3 series'),
        f('Plancha de codos levantando pies alternos (activa bien abdomen y glúteo)', '35″ y 2 series'),
        f('Boca arriba con balón medicinal en las manos: a la vez que bajamos el balón, bajamos pies alternos. Sin hueco en la zona lumbar', '35″ y 2 series'),
      ] },
      { nombre: 'Día 2', nota: 'Foam roller y movilidad', video: 'https://www.instagram.com/manugolffitness/', ejercicios: [
        f('Sentadilla con barra', '5–8 repes, 4 series. La primera con poco peso'),
        f('Dominadas', 'Máximas que puedas en cada serie · 3 series'),
        f('Máquina de extensión de cuádriceps', '10–12 repes y 3 series'),
        f('Remo unilateral en polea a altura de cadera', '10 repes por lado y 3 series'),
        f('Press Pallof (activa abdomen)', '8 repes por lado y 3 series'),
        f('Tríceps en polea', '15 repes y 3 series'),
        f('En posición de golf y con un medball, lanzamiento explosivo contra el suelo', '10 lanzamientos por lado y 3 series'),
        f('Swing de kettlebell', '15 repes y 3 series'),
        f('Plancha de manos levantando pie y brazo contrario', '30″ y 2 series'),
      ] },
      { nombre: 'Día 3', nota: 'Foam roller y movilidad', video: 'https://www.instagram.com/manugolffitness/', ejercicios: [
        f('Búlgara', '8 repes por lado y 3 series'),
        f('Press unilateral landmine', '8 repes por lado y 3 series'),
        f('Zancada atrás landmine + press bilateral', '14 repes alternas y 3 series'),
        f('Rotación con landmine (solo giran las manos, pies mirando al frente)', '14 repes alternas y 3 series'),
        f('Press banca', '5–8 repes, aumentando de peso en todas las series · 4 series'),
        f('Desde arriba del cajón y desde un lateral, bajamos a una pierna lentos echando el culo atrás', '6 repes por lado, bajada lo más lenta posible · 3 series'),
        f('Saltos al cajón, dejando la cadera lo más alta posible', '10 saltos y 2 series'),
        f('Lanzamiento de balón medicinal contra el suelo: impulso como un saque de banda, lanzamos explosivos a la vez que damos un pequeño salto', '12 lanzamientos · 2 series. Al coger el balón, espalda recta y baja el culo como en una sentadilla'),
        f('Core corredor: subo el pecho a la rodilla que se queda y la otra la estiramos', 'Máximo tiempo que aguantes · 3 series'),
      ] },
      { nombre: 'Día 4', nota: 'Foam roller y movilidad', video: 'https://www.instagram.com/manugolffitness/', ejercicios: [
        f('Peso muerto con barra hexagonal', '5–8 repes aumentando de peso · 4 series'),
        f('Jalón al pecho con agarre neutro', '12 repes y 4 series'),
        f('Press hombro con barra', '5–8 repes y 3 series'),
        f('Peso muerto unilateral con kettlebell', '8 repes por pierna y 3 series'),
        f('Remo gorila alterno con rotación (kettlebell)', '16 repes alternas y 3 series'),
        f('Sentadilla sumo con kettlebell', '10 repes y 3 series · mínimo 24 kg'),
        f('Rotación con landmine, con poco peso: primero la técnica', '8 repes por lado y 2 series'),
        f('Semiarrodillado, con un disco o balón de 5–6 kg en las dos manos: diagonal desde el bolsillo hasta arriba, activando abdomen', '10 repes por lado y 2 series'),
        f('Plancha de codos estirando pie y brazo contrario', '30″ y 2 series'),
        f('Plancha lateral con las dos piernas estiradas, levantando la de arriba', '30″ por lado y 2 series'),
      ] },
    ],
  });

  // ---------- Estado ----------
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  // Completa planes antiguos (antes solo existían las fichas).
  const normalizar = (p) => ({
    portada: true, diaPorHoja: false, calentamiento: '', ...p,
    tipo: p.tipo || 'fichas',
    dias: Array.isArray(p.dias) && p.dias.length ? p.dias : [diaVacio(1)],
    ejercicios: Array.isArray(p.ejercicios) && p.ejercicios.length ? p.ejercicios : [ejercicioVacio()],
  });
  let planes = leer(CLAVE, null);
  if (!Array.isArray(planes) || !planes.length) planes = [ejemploSemanal(), ejemploFichas()];
  else if (!leer(CLAVE_EJEMPLO_SEMANAL, false)) planes.push(ejemploSemanal());
  escribir(CLAVE_EJEMPLO_SEMANAL, true);
  planes = planes.map(normalizar);
  let actual = planes[0];
  let contacto = { ...CONTACTO_INICIAL, ...leer(CLAVE_CONTACTO, {}) };
  const guardar = () => { actual.editado = Date.now(); escribir(CLAVE, planes); escribir(CLAVE_CONTACTO, contacto); };

  // ---------- Utilidades ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dos = (n) => String(n).padStart(2, '0');
  const nombrePlan = (p) => [p.titulo || 'Plan sin título', p.cliente].filter(Boolean).join(' · ');
  const urlValida = (u) => /^https?:\/\/\S+\.\S+/i.test((u || '').trim());
  const urlCorta = (u) => u.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  const filasUsadas = (d) => d.ejercicios.filter((e) => (e.nombre || '').trim() || (e.pauta || '').trim());
  function qrSvg(texto) {
    const q = qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${d}" fill="#142116"/></svg>`;
  }
  // Párrafos y listas: «-» o «•» al principio hace viñetas; «1.» o «1)» hace una lista numerada.
  function textoHtml(t) {
    const out = []; let lista = [], tipo = '';
    const cerrar = () => { if (lista.length) { out.push(`<${tipo}>` + lista.map((l) => `<li>${esc(l)}</li>`).join('') + `</${tipo}>`); lista = []; } };
    for (const linea of String(t || '').split('\n')) {
      const l = linea.trim();
      if (!l) { cerrar(); continue; }
      const v = l.match(/^[-•·*]\s*(.+)/), n = l.match(/^\d+[.)]\s+(.+)/);
      const nuevo = v ? 'ul' : n ? 'ol' : '';
      if (nuevo) { if (tipo !== nuevo) cerrar(); tipo = nuevo; lista.push((v || n)[1]); }
      else { cerrar(); out.push(`<p>${esc(l)}</p>`); }
    }
    cerrar(); return out.join('');
  }
  const pieHoja = (n, total) => `<div class="pie-hoja"><span>${esc(contacto.telefono || '')}${contacto.telefono && contacto.instagram ? ' · ' : ''}${esc(contacto.instagram || '')}</span><span>${n} / ${total}</span></div>`;
  const cabHoja = (p) => `<div class="cab"><div class="m">${MARCA.simbolo}</div><span>Manu Golf Fitness</span>
        <span class="quien">${esc([p.cliente, p.titulo].filter(Boolean).join(' · '))}</span></div>`;

  // ---------- Portada (común a los dos formatos) ----------
  function portada(p) {
    let etiqueta, tituloIndice, items;
    if (p.tipo === 'semanal') {
      const dias = p.dias.filter((d) => (d.nombre || '').trim() || filasUsadas(d).length);
      const n = dias.reduce((s, d) => s + filasUsadas(d).length, 0);
      etiqueta = `${dias.length} ${dias.length === 1 ? 'día' : 'días'} · ${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}`;
      tituloIndice = 'Días';
      items = dias.map((d, i) => { const k = filasUsadas(d).length;
        return `<li><span>${dos(i + 1)}</span>${esc(d.nombre || `Día ${i + 1}`)}${k ? ` · ${k} ${k === 1 ? 'ejercicio' : 'ejercicios'}` : d.nota ? ` · ${esc(d.nota)}` : ''}</li>`; });
    } else {
      const total = p.ejercicios.length;
      etiqueta = `${total} ${total === 1 ? 'ejercicio' : 'ejercicios'}`;
      tituloIndice = 'Ejercicios';
      items = p.ejercicios.map((e, i) => `<li><span>${dos(i + 1)}</span>${esc(e.nombre || 'Ejercicio')}</li>`);
    }
    const info = [p.objetivo && `<div><h3>Objetivo</h3><p>${esc(p.objetivo)}</p></div>`, p.notas && `<div><h3>Indicaciones</h3><p>${esc(p.notas)}</p></div>`].filter(Boolean);
    return `<div class="hoja portada">
      <div class="m">${MARCA.simbolo}</div>
      <div class="etiqueta-sup">${etiqueta}</div>
      <div class="bloque">
        <p class="eyebrow">Plan de entrenamiento</p>
        <h1>${esc(p.titulo || 'Plan de entrenamiento')}</h1>
        ${p.cliente ? `<p class="para">Para ${esc(p.cliente)}</p>` : ''}
        ${p.periodo ? `<p class="periodo">${esc(p.periodo)}</p>` : ''}
      </div>
      <div class="info" ${info.length === 1 ? 'style="grid-template-columns:1fr"' : ''}>${info.join('')}</div>
      ${items.length ? `<div class="indice" style="position:absolute;left:18mm;right:18mm;top:${info.length ? 222 : 168}mm"><h3>${tituloIndice}</h3><ol>${items.join('')}</ol></div>` : ''}
      <div class="pie"><div class="wm">${MARCA.golfFitness}</div>
        <div class="contacto">${[contacto.telefono, contacto.email, contacto.instagram].filter(Boolean).map(esc).join('<br>')}</div></div>
    </div>`;
  }

  // ---------- Formato fichas ----------
  function hojaEjercicio(p, e, i, total, offset) {
    const datos = [['Series', e.series], ['Repeticiones', e.reps], ['Descanso', e.descanso], ['Carga', e.carga]]
      .filter(([, v]) => String(v || '').trim()).map(([k, v]) => `<div class="dato"><small>${k}</small><strong>${esc(v)}</strong></div>`).join('');
    const hayVideo = urlValida(e.video);
    const url = (e.video || '').trim();
    const video = hayVideo ? `<a class="video" href="${esc(url)}" target="_blank" rel="noopener">
        <div class="qr">${qrSvg(url)}</div>
        <div><p class="eyebrow">Vídeo del ejercicio</p><p class="accion">Escanea el código o pulsa aquí para verlo</p>
        <p class="url">${esc(urlCorta(url))}</p><span class="ir">Ver vídeo</span></div></a>` : '';
    return `<div class="hoja ejercicio">
      ${cabHoja(p)}
      <div class="titulo"><p class="numero"><b>${dos(i + 1)}</b>${e.bloque ? ' · ' + esc(e.bloque) : ''}</p>
        <h2>${esc(e.nombre || 'Ejercicio')}</h2>${datos ? `<div class="datos">${datos}</div>` : ''}</div>
      <div class="texto" data-hay-video="${hayVideo ? 1 : 0}">${e.texto ? '<h3>Cómo hacerlo</h3>' + textoHtml(e.texto) : ''}</div>
      ${video}
      ${pieHoja(i + 1 + offset, total + offset)}
    </div>`;
  }
  // Coloca el texto entre el título y el vídeo y avisa si no cabe.
  function encajar() {
    if (actual.tipo !== 'fichas') return;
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

  // ---------- Formato semanal ----------
  // Piezas que se van colocando hoja a hoja. «junto» = no dejarla sola al final de una hoja.
  function piezasSemanal(p) {
    const piezas = [];
    const conVideo = p.dias.some((d) => d.ejercicios.some((e) => urlValida(e.video)));
    if ((p.calentamiento || '').trim()) {
      piezas.push({ tipo: 'calent', html: `<section class="calent"><p class="eyebrow">Todos los días</p><h2>Calentamiento</h2><div class="txt">${textoHtml(p.calentamiento)}</div></section>` });
    }
    const cabTabla = (cont, nombre) => `<div class="tabla-cab${conVideo ? '' : ' sin-video'}">${cont ? `<p class="sigue">${esc(nombre)} · continuación</p>` : ''}
      <div class="fila-t"><span>#</span><span>Ejercicio</span><span>Series y repes</span>${conVideo ? '<span>Vídeo</span>' : ''}</div></div>`;
    p.dias.forEach((d, di) => {
      const filas = filasUsadas(d);
      const nombre = d.nombre || `Día ${di + 1}`;
      if (!filas.length && !(d.nombre || '').trim() && !(d.nota || '').trim()) return;
      const url = (d.video || '').trim();
      const video = urlValida(url) ? `<a class="video-dia" href="${esc(url)}" target="_blank" rel="noopener">
          <div class="qr">${qrSvg(url)}</div>
          <div class="txt"><p class="eyebrow">Vídeo del ${esc(nombre.toLowerCase().startsWith('día') ? nombre.toLowerCase() : 'día')}</p><p class="accion">Escanea el código o pulsa aquí para ver el entreno</p><p class="url">${esc(urlCorta(url))}</p></div>
          <span class="ir">Ver vídeo ▸</span></a>` : '';
      piezas.push({ tipo: 'dia', nuevaHoja: p.diaPorHoja, html: `<div class="dia-cab"><div class="dia-tit"><h2>${esc(nombre)}</h2>${d.nota ? `<p>${esc(d.nota)}</p>` : ''}</div>${video}</div>`, junto: filas.length ? 1 + Math.min(3, filas.length) : 0 });
      if (!filas.length) return;
      const cont = cabTabla(true, nombre);
      piezas.push({ tipo: 'tcab', html: cabTabla(false, nombre), cont, junto: 1 });
      filas.forEach((e, i) => {
        const v = urlValida(e.video) ? `<a class="ver" href="${esc(e.video.trim())}" target="_blank" rel="noopener">Ver vídeo ▸</a>` : '';
        piezas.push({ tipo: 'fila', cont, junto: i === filas.length - 2 ? 1 : 0, html: `<div class="fila-t fila${conVideo ? '' : ' sin-video'}${i === filas.length - 1 ? ' ultima' : ''}">
          <span class="n">${dos(i + 1)}</span><span class="nom">${esc(e.nombre)}</span><span class="pau">${esc(e.pauta)}</span>${conVideo ? `<span>${v}</span>` : ''}</div>` });
      });
    });
    return piezas;
  }
  function paginarSemanal(p, vista, offset) {
    const piezas = piezasSemanal(p);
    const hojas = [];
    let flujo;
    const nuevaHoja = () => {
      const marco = document.createElement('div'); marco.className = 'hoja-marco';
      marco.innerHTML = `<div class="hoja plan">${cabHoja(p)}<div class="flujo"></div></div>`;
      vista.appendChild(marco); hojas.push(marco.firstElementChild);
      flujo = marco.querySelector('.flujo');
    };
    const nodo = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
    const desborda = () => flujo.scrollHeight > flujo.clientHeight + 1;
    nuevaHoja();
    piezas.forEach((pz, i) => {
      if (pz.nuevaHoja && flujo.children.length) nuevaHoja();
      const el = nodo(pz.html); flujo.appendChild(el);
      // Prueba con las piezas siguientes para no dejar un título solo al pie de la hoja.
      const extra = []; for (let k = 1; k <= (pz.junto || 0) && piezas[i + k]; k++) extra.push(flujo.appendChild(nodo(piezas[i + k].html)));
      const noCabe = desborda(); extra.forEach((x) => x.remove());
      if (noCabe && flujo.children.length > 1) {
        el.remove(); nuevaHoja();
        if (pz.tipo === 'fila' && pz.cont) flujo.appendChild(nodo(pz.cont));
        flujo.appendChild(el);
      }
    });
    if (!piezas.length) flujo.innerHTML = '<p class="vacio">Añade el calentamiento y los días en el panel de la izquierda.</p>';
    hojas.forEach((h, i) => h.insertAdjacentHTML('beforeend', pieHoja(i + 1 + offset, hojas.length + offset)));
  }

  // ---------- Vista previa ----------
  function escala() {
    const vista = $('vista');
    const ancho = vista.clientWidth - 32;
    const mm = 3.7795;
    const s = Math.min(1, Math.max(0.3, ancho / (210 * mm)));
    vista.style.setProperty('--escala', s.toFixed(3));
  }
  function pintarVista() {
    const p = actual, vista = $('vista');
    const conPortada = p.portada !== false;
    escala();
    if (p.tipo === 'semanal') {
      vista.innerHTML = conPortada ? `<div class="hoja-marco">${portada(p)}</div>` : '';
      paginarSemanal(p, vista, conPortada ? 1 : 0);
    } else {
      const total = p.ejercicios.length, off = conPortada ? 1 : 0;
      const hojas = [...(conPortada ? [portada(p)] : []), ...p.ejercicios.map((e, i) => hojaEjercicio(p, e, i, total, off))];
      vista.innerHTML = hojas.map((h) => `<div class="hoja-marco">${h}</div>`).join('');
      encajar();
    }
    document.title = ['Plan', p.titulo, p.cliente].filter(Boolean).join(' - ');
  }

  // ---------- Editor: general ----------
  const camposPlan = ['titulo', 'cliente', 'periodo', 'objetivo', 'notas', 'calentamiento'];
  const camposContacto = ['telefono', 'email', 'instagram'];

  function pintarLista() {
    const sel = $('lista');
    planes.sort((a, b) => b.editado - a.editado);
    sel.innerHTML = planes.map((p) => `<option value="${p.id}">${esc(nombrePlan(p))}</option>`).join('');
    sel.value = actual.id;
  }
  function mostrarTipo() {
    $('sec-semanal').hidden = actual.tipo !== 'semanal';
    $('sec-fichas').hidden = actual.tipo !== 'fichas';
  }

  // ---------- Editor: fichas ----------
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
    if (a === 'quitar') { L.splice(i, 1); if (!L.length) L.push(ejercicioVacio()); abrir = -1; }
    pintarEjercicios(abrir); cambio();
  }

  // ---------- Editor: días ----------
  function pintarDias(abrir) {
    const cont = $('dias');
    const abiertos = new Set([...cont.querySelectorAll('details[open]')].map((d) => +d.dataset.di));
    if (typeof abrir === 'number') abiertos.add(abrir);
    cont.innerHTML = actual.dias.map((d, di) => `
      <details class="tarjeta" data-di="${di}" ${abiertos.has(di) ? 'open' : ''}>
        <summary><span class="num">${dos(di + 1)}</span><span class="tit">${esc(d.nombre || `Día ${di + 1}`)}</span><span class="cuantos">${filasUsadas(d).length}</span></summary>
        <div class="cuerpo">
          <div class="fila">
            <div class="campo"><label for="d${di}-nombre">Nombre</label><input id="d${di}-nombre" data-d="nombre" value="${esc(d.nombre)}" placeholder="Día ${di + 1}"></div>
            <div class="campo"><label for="d${di}-nota">Nota del día</label><input id="d${di}-nota" data-d="nota" value="${esc(d.nota)}" placeholder="Foam roller y movilidad"></div>
          </div>
          <div class="campo"><label for="d${di}-video">Vídeo del día</label><input id="d${di}-video" data-d="video" type="url" value="${esc(d.video || '')}" placeholder="https://… (sale con QR y botón junto al título del día)"></div>
          <div class="filas-ed">${d.ejercicios.map((e, fi) => `
            <div class="fila-ed" data-fi="${fi}">
              <span class="n">${dos(fi + 1)}</span>
              <div class="cols">
                <textarea data-f="nombre" rows="1" aria-label="Ejercicio ${fi + 1}" placeholder="Ejercicio">${esc(e.nombre)}</textarea>
                <textarea data-f="pauta" rows="1" aria-label="Series y repes ${fi + 1}" placeholder="Series y repes · 10 repes y 3 series">${esc(e.pauta)}</textarea>
                <input data-f="video" type="url" aria-label="Vídeo ${fi + 1}" value="${esc(e.video)}" placeholder="Enlace del vídeo (opcional)">
              </div>
              <div class="mini">
                <button data-a="f-subir" title="Subir" aria-label="Subir">↑</button>
                <button data-a="f-bajar" title="Bajar" aria-label="Bajar">↓</button>
                <button data-a="f-copiar" title="Duplicar" aria-label="Duplicar">⧉</button>
                <button data-a="f-quitar" title="Quitar" aria-label="Quitar">✕</button>
              </div>
            </div>`).join('')}
          </div>
          <div class="botonera">
            <button class="btn peq" data-a="f-anadir">Añadir ejercicio</button>
            <button class="btn peq sec" data-a="pegar-abrir">Pegar tabla</button>
          </div>
          <div class="pegar" hidden>
            <p class="ayuda">Copia la tabla de Word, Pages o Excel y pégala aquí: la primera columna va a «Ejercicio» y la segunda a «Series y repes». Se añaden al final de este día.</p>
            <textarea rows="6" data-pegar placeholder="Hip thrust&#9;15 repes y 3 series"></textarea>
            <div class="botonera"><button class="btn peq" data-a="pegar">Añadir a este día</button><button class="btn peq sec" data-a="pegar-cerrar">Cancelar</button></div>
          </div>
          <div class="botonera sep">
            <button class="btn peq sec" data-a="d-subir">Subir día</button>
            <button class="btn peq sec" data-a="d-bajar">Bajar día</button>
            <button class="btn peq sec" data-a="d-copiar">Duplicar día</button>
            <button class="btn peq sec" data-a="d-quitar">Quitar día</button>
          </div>
        </div>
      </details>`).join('');
    $('cuentaDias').textContent = `(${actual.dias.length})`;
    $('dias').querySelectorAll('details[open] .fila-ed textarea').forEach(crecer);
  }
  // Los cuadros de texto de cada ejercicio crecen con lo que se escribe.
  function crecer(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
  // Tabla pegada (columnas separadas por tabulador) → filas.
  function leerPegado(texto) {
    return String(texto || '').split(/\r?\n/).map((l) => l.split('\t').map((c) => c.trim()))
      .filter((c) => c.some(Boolean))
      .filter((c) => !/^ejercicios?$/i.test(c[0]))
      .map((c) => ({ nombre: c[0] || '', pauta: c.slice(1).filter(Boolean).join(' · '), video: '' }));
  }
  $('dias').addEventListener('input', (ev) => {
    const t = ev.target, card = t.closest('[data-di]'); if (!card) return;
    if (t.matches('.fila-ed textarea')) crecer(t);
    const d = actual.dias[+card.dataset.di];
    if (t.dataset.d) {
      d[t.dataset.d] = t.value;
      if (t.dataset.d === 'nombre') card.querySelector('.tit').textContent = t.value || `Día ${+card.dataset.di + 1}`;
    } else if (t.dataset.f) {
      d.ejercicios[+t.closest('[data-fi]').dataset.fi][t.dataset.f] = t.value;
      card.querySelector('.cuantos').textContent = filasUsadas(d).length;
    } else return;
    cambio();
  });
  $('dias').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-a]'); if (!b) return;
    ev.preventDefault();
    const card = b.closest('[data-di]'), di = +card.dataset.di, D = actual.dias, d = D[di];
    const fi = b.closest('[data-fi]') ? +b.closest('[data-fi]').dataset.fi : -1, L = d.ejercicios;
    let abrir = di, foco = null;
    switch (b.dataset.a) {
      case 'f-subir': if (fi > 0) [L[fi - 1], L[fi]] = [L[fi], L[fi - 1]]; break;
      case 'f-bajar': if (fi < L.length - 1) [L[fi + 1], L[fi]] = [L[fi], L[fi + 1]]; break;
      case 'f-copiar': L.splice(fi + 1, 0, { ...L[fi] }); break;
      case 'f-quitar': L.splice(fi, 1); if (!L.length) L.push(filaVacia()); break;
      case 'f-anadir': L.push(filaVacia()); foco = L.length - 1; break;
      case 'pegar-abrir': card.querySelector('.pegar').hidden = false; card.querySelector('[data-pegar]').focus(); return;
      case 'pegar-cerrar': card.querySelector('.pegar').hidden = true; return;
      case 'pegar': {
        const nuevas = leerPegado(card.querySelector('[data-pegar]').value); if (!nuevas.length) return;
        const vacias = L.every((e) => !e.nombre && !e.pauta && !e.video);
        d.ejercicios = vacias ? nuevas : L.concat(nuevas); break;
      }
      case 'd-subir': if (di > 0) { [D[di - 1], D[di]] = [D[di], D[di - 1]]; abrir = di - 1; } break;
      case 'd-bajar': if (di < D.length - 1) { [D[di + 1], D[di]] = [D[di], D[di + 1]]; abrir = di + 1; } break;
      case 'd-copiar': D.splice(di + 1, 0, JSON.parse(JSON.stringify(d))); D[di + 1].nombre = `Día ${di + 2}`; abrir = di + 1; break;
      case 'd-quitar': {
        if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { b.dataset.seguro = ''; b.textContent = 'Quitar día'; }, 3000); return; }
        D.splice(di, 1); if (!D.length) D.push(diaVacio(1)); abrir = -1; break;
      }
      default: return;
    }
    // Al mover días, las tarjetas abiertas cambian de sitio: se vuelve a abrir solo la del día afectado.
    if (b.dataset.a.startsWith('d-')) $('dias').querySelectorAll('details[open]').forEach((x) => x.removeAttribute('open'));
    pintarDias(abrir);
    if (foco !== null) { const t = $('dias').querySelector(`[data-di="${di}"] [data-fi="${foco}"] textarea`); t && t.focus(); }
    cambio();
  });
  // Al abrir un día, ajusta la altura de sus cuadros (cerrados no se pueden medir).
  $('dias').addEventListener('toggle', (ev) => { if (ev.target.open) ev.target.querySelectorAll('.fila-ed textarea').forEach(crecer); }, true);
  $('anadirDia').addEventListener('click', () => {
    actual.dias.push(diaVacio(actual.dias.length + 1));
    $('dias').querySelectorAll('details[open]').forEach((x) => x.removeAttribute('open'));
    pintarDias(actual.dias.length - 1); cambio();
  });

  // ---------- Carga y cambios ----------
  function cargarFormulario() {
    camposPlan.forEach((k) => { $(k).value = actual[k] || ''; });
    camposContacto.forEach((k) => { $(k).value = contacto[k] || ''; });
    $('tipo').value = actual.tipo; $('conPortada').checked = actual.portada !== false; $('diaPorHoja').checked = !!actual.diaPorHoja;
    $('dias').innerHTML = '';
    mostrarTipo(); pintarLista(); pintarEjercicios(0); pintarDias(0); pintarVista();
  }
  let t;
  function cambio() { guardar(); clearTimeout(t); t = setTimeout(() => { pintarVista(); const o = $('lista').selectedOptions[0]; if (o) o.textContent = nombrePlan(actual); }, 150); }

  camposPlan.forEach((k) => $(k).addEventListener('input', () => { actual[k] = $(k).value; cambio(); }));
  camposContacto.forEach((k) => $(k).addEventListener('input', () => { contacto[k] = $(k).value; cambio(); }));
  $('tipo').addEventListener('change', () => { actual.tipo = $('tipo').value; mostrarTipo(); cambio(); });
  $('conPortada').addEventListener('change', () => { actual.portada = $('conPortada').checked; cambio(); });
  $('diaPorHoja').addEventListener('change', () => { actual.diaPorHoja = $('diaPorHoja').checked; cambio(); });
  $('anadir').addEventListener('click', () => { actual.ejercicios.push(ejercicioVacio()); pintarEjercicios(actual.ejercicios.length - 1); cambio(); });
  $('lista').addEventListener('change', () => { actual = planes.find((p) => p.id === $('lista').value) || planes[0]; cargarFormulario(); });
  $('nuevo').addEventListener('click', () => { actual = planVacio(); planes.unshift(actual); guardar(); cargarFormulario(); $('titulo').focus(); });
  $('duplicar').addEventListener('click', () => {
    const copia = JSON.parse(JSON.stringify(actual)); copia.id = nuevoId(); copia.cliente = ''; copia.titulo = (actual.titulo || 'Plan') + ' (copia)';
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
    const fl = $('archivo').files[0]; if (!fl) return;
    try {
      const p = JSON.parse(await fl.text());
      if (!Array.isArray(p.ejercicios) && !Array.isArray(p.dias)) throw new Error('formato');
      p.id = nuevoId(); const n = normalizar(p); planes.unshift(n); actual = n; guardar(); cargarFormulario();
    } catch { alert('Ese archivo no es un plan de entrenamiento válido.'); }
    $('archivo').value = '';
  });
  $('pdf').addEventListener('click', () => { pintarVista(); window.print(); });
  // La vista previa se pinta a escala; las hojas se reparten con su tamaño real, así que no hace falta repaginar al cambiar el ancho.
  window.addEventListener('resize', () => { escala(); });
  window.addEventListener('beforeprint', () => { $('vista').style.setProperty('--escala', 1); });
  window.addEventListener('afterprint', escala);

  // Pinta el símbolo de la barra.
  document.querySelectorAll('[data-marca]').forEach((el) => { el.innerHTML = MARCA[el.dataset.marca]; });
  guardar();
  cargarFormulario();
  // Con la fuente ya cargada, las alturas cambian: se vuelve a repartir.
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => pintarVista());
})();
