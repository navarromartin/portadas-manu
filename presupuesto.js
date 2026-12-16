// Presupuestos: una hoja A4 con conceptos, impuestos y condiciones. Se guardan en localStorage.
(function () {
  const $ = (id) => document.getElementById(id);
  const CLAVE = 'manu-presupuestos-v1';
  const CLAVE_EMISOR = 'manu-emisor-v1';
  const MAX_LINEAS = 9;

  const hoy = () => new Date().toISOString().slice(0, 10);
  const anio = () => new Date().getFullYear();
  const lineaVacia = () => ({ concepto: '', detalle: '', cantidad: 1, precio: 0 });
  const EMISOR_INICIAL = { eNombre: 'Manuel Martinez', eNif: '', eTelefono: '658 146 167', eEmail: 'manugolffitness@gmail.com', eInstagram: '@manugolffitness', eDireccion: '' };
  const PAGO_INICIAL = 'Transferencia bancaria o Bizum.\n50 % al aceptar el presupuesto y 50 % al empezar el plan.';
  const COND_INICIAL = 'Las sesiones no realizadas sin aviso con 24 h de antelación se dan por hechas.\nPrecios válidos durante el periodo indicado.';

  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let lista = leer(CLAVE, null);
  let emisor = { ...EMISOR_INICIAL, ...leer(CLAVE_EMISOR, {}) };
  const siguienteNumero = () => {
    const nums = (lista || []).map((p) => parseInt(String(p.numero).split('-').pop(), 10)).filter((n) => !isNaN(n));
    return `${anio()}-${String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, '0')}`;
  };
  const nuevo = (base) => ({
    id: 'q' + Date.now().toString(36), numero: siguienteNumero(), fecha: hoy(), validez: 15,
    asunto: '', cNombre: '', cNif: '', cContacto: '', cDireccion: '',
    lineas: [lineaVacia()], conIva: false, iva: 21, irpf: 0, descuento: 0, pago: PAGO_INICIAL, condiciones: COND_INICIAL, editado: Date.now(), ...base,
  });
  if (!Array.isArray(lista) || !lista.length) {
    lista = [];
    lista.push(nuevo({ asunto: 'Plan de entrenamiento personalizado', cNombre: 'Cliente de ejemplo',
      lineas: [
        { concepto: 'Valoración física inicial', detalle: 'Tests de movilidad, fuerza y rotación', cantidad: 1, precio: 40 },
        { concepto: 'Plan mensual de entrenamiento', detalle: '8 sesiones + vídeos de cada ejercicio', cantidad: 3, precio: 120 },
      ] }));
  }
  let actual = lista[0];
  const guardar = () => { actual.editado = Date.now(); escribir(CLAVE, lista); escribir(CLAVE_EMISOR, emisor); };

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isNaN(n) ? 0 : n; };
  const eur = (n) => n.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  const pct = (n) => n.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + ' %';
  const fechaLarga = (iso) => { if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const sumarDias = (iso, dias) => { if (!iso) return ''; const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + num(dias)); return d.toISOString().slice(0, 10); };
  const nombre = (p) => `${p.numero} · ${p.cNombre || 'Sin cliente'}`;

  function calcular(p) {
    const subtotal = p.lineas.reduce((s, l) => s + num(l.cantidad) * num(l.precio), 0);
    const descuento = subtotal * num(p.descuento) / 100;
    const base = subtotal - descuento;
    const iva = p.conIva ? base * num(p.iva) / 100 : 0;
    const irpf = base * num(p.irpf) / 100;
    return { subtotal, descuento, base, iva, irpf, total: base + iva - irpf };
  }

  function hoja(p) {
    const t = calcular(p);
    const filas = p.lineas.map((l) => `<tr><td class="c">${esc(l.concepto || 'Concepto')}${l.detalle ? `<small>${esc(l.detalle)}</small>` : ''}</td>
      <td class="n">${esc(num(l.cantidad).toLocaleString('es-ES'))}</td><td class="n">${eur(num(l.precio))}</td><td class="n">${eur(num(l.cantidad) * num(l.precio))}</td></tr>`).join('');
    const emisorTxt = [`<strong>${esc(emisor.eNombre)}</strong>`, 'Manu Golf Fitness', emisor.eNif && 'NIF ' + esc(emisor.eNif), esc(emisor.eDireccion), esc(emisor.eTelefono), esc(emisor.eEmail)].filter(Boolean).join('<br>');
    const clienteTxt = [`<strong>${esc(p.cNombre || 'Cliente')}</strong>`, p.cNif && 'NIF ' + esc(p.cNif), esc(p.cDireccion), esc(p.cContacto)].filter(Boolean).join('<br>');
    const tot = [
      (num(p.descuento) || num(p.irpf) || (p.conIva && num(p.iva))) && `<div><span>Subtotal</span><span>${eur(t.subtotal)}</span></div>`,
      num(p.descuento) && `<div><span>Descuento ${pct(num(p.descuento))}</span><span>−${eur(t.descuento)}</span></div>`,
      num(p.descuento) && `<div><span>Base imponible</span><span>${eur(t.base)}</span></div>`,
      p.conIva && `<div><span>IVA ${pct(num(p.iva))}</span><span>${eur(t.iva)}</span></div>`,
      num(p.irpf) && `<div><span>Retención IRPF ${pct(num(p.irpf))}</span><span>−${eur(t.irpf)}</span></div>`,
      `<div class="total"><span>Total</span><span>${eur(t.total)}</span></div>`,
    ].filter(Boolean).join('');
    return `<div class="hoja presu">
      <div class="banda"><div class="m">${MARCA.simbolo}</div>
        <dl class="meta"><dt>Nº</dt><dd>${esc(p.numero)}</dd><dt>Fecha</dt><dd>${esc(fechaLarga(p.fecha))}</dd>
          <dt>Válido hasta</dt><dd>${esc(fechaLarga(sumarDias(p.fecha, p.validez)))}</dd></dl>
        <p class="eyebrow">Manu Golf Fitness</p><h1>Presupuesto</h1>${p.asunto ? `<p class="asunto">${esc(p.asunto)}</p>` : ''}</div>
      <div class="partes"><div><h3>De</h3><p>${emisorTxt}</p></div><div><h3>Para</h3><p>${clienteTxt}</p></div></div>
      <table><thead><tr><th>Concepto</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Importe</th></tr></thead><tbody>${filas}</tbody></table>
      <div class="totales">${tot}</div>
      <div class="bloques">${p.pago ? `<div class="bloque"><h3>Forma de pago</h3><p>${esc(p.pago)}</p></div>` : ''}${p.condiciones ? `<div class="bloque"><h3>Condiciones</h3><p>${esc(p.condiciones)}</p></div>` : ''}</div>
      <div class="pie"><div class="wm">${MARCA.golfFitness}</div><span>${[emisor.eTelefono, emisor.eEmail, emisor.eInstagram].filter(Boolean).map(esc).join(' · ')}</span></div>
    </div>`;
  }

  function escala() {
    const v = $('vista'); const s = Math.min(1, Math.max(0.3, (v.clientWidth - 32) / (210 * 3.7795)));
    v.style.setProperty('--escala', s.toFixed(3));
  }
  function pintarVista() {
    $('vista').innerHTML = `<div class="hoja-marco">${hoja(actual)}</div>`;
    const h = document.querySelector('.presu'), partes = h.querySelector('.partes'), tabla = h.querySelector('table'), tot = h.querySelector('.totales'), bloques = h.querySelector('.bloques');
    tabla.style.top = (partes.offsetTop + partes.offsetHeight + 34) + 'px';
    tot.style.top = (tabla.offsetTop + tabla.offsetHeight + 12) + 'px';
    const choca = tot.offsetTop + tot.offsetHeight > bloques.offsetTop - 10;
    $('avisoLargo').hidden = !choca && actual.lineas.length <= MAX_LINEAS;
    escala();
    document.title = `Presupuesto ${actual.numero}${actual.cNombre ? ' - ' + actual.cNombre : ''}`;
  }

  const campos = ['numero', 'fecha', 'validez', 'asunto', 'cNombre', 'cNif', 'cContacto', 'cDireccion', 'iva', 'irpf', 'descuento', 'pago', 'condiciones'];
  const camposEmisor = Object.keys(EMISOR_INICIAL);

  function pintarLista() {
    lista.sort((a, b) => b.editado - a.editado);
    $('lista').innerHTML = lista.map((p) => `<option value="${p.id}">${esc(nombre(p))}</option>`).join('');
    $('lista').value = actual.id;
  }
  function pintarLineas() {
    const cont = $('lineas'); cont.innerHTML = '';
    actual.lineas.forEach((l, i) => {
      const n = $('tpl-linea').content.firstElementChild.cloneNode(true);
      n.querySelectorAll('[data-k]').forEach((inp) => {
        inp.id = `l${i}-${inp.dataset.k}`; inp.previousElementSibling.htmlFor = inp.id;
        inp.value = l[inp.dataset.k] ?? '';
        inp.addEventListener('input', () => { l[inp.dataset.k] = inp.type === 'number' ? inp.value : inp.value; cambio(); });
      });
      n.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
        const L = actual.lineas;
        if (b.dataset.a === 'subir' && i > 0) [L[i - 1], L[i]] = [L[i], L[i - 1]];
        if (b.dataset.a === 'bajar' && i < L.length - 1) [L[i + 1], L[i]] = [L[i], L[i + 1]];
        if (b.dataset.a === 'quitar') L.splice(i, 1);
        pintarLineas(); cambio();
      }));
      cont.appendChild(n);
    });
  }
  // IVA: por defecto no se aplica. Con la casilla apagada no sale ni en el PDF.
  $('conIva').addEventListener('change', () => { actual.conIva = $('conIva').checked; $('campoIva').hidden = !actual.conIva; cambio(); });
  function cargar() {
    campos.forEach((k) => { $(k).value = actual[k] ?? ''; });
    $('conIva').checked = !!actual.conIva; $('campoIva').hidden = !actual.conIva;
    camposEmisor.forEach((k) => { $(k).value = emisor[k] ?? ''; });
    pintarLista(); pintarLineas(); pintarVista();
  }
  let t;
  function cambio() { guardar(); clearTimeout(t); t = setTimeout(() => { pintarVista(); const o = $('lista').selectedOptions[0]; if (o) o.textContent = nombre(actual); }, 120); }

  campos.forEach((k) => $(k).addEventListener('input', () => { actual[k] = $(k).value; cambio(); }));
  camposEmisor.forEach((k) => $(k).addEventListener('input', () => { emisor[k] = $(k).value; cambio(); }));
  $('anadir').addEventListener('click', () => { actual.lineas.push(lineaVacia()); pintarLineas(); cambio(); });
  $('lista').addEventListener('change', () => { actual = lista.find((p) => p.id === $('lista').value) || lista[0]; cargar(); });
  $('nuevo').addEventListener('click', () => { actual = nuevo(); lista.unshift(actual); guardar(); cargar(); $('cNombre').focus(); });
  $('duplicar').addEventListener('click', () => {
    const c = JSON.parse(JSON.stringify(actual)); Object.assign(c, { id: 'q' + Date.now().toString(36), numero: siguienteNumero(), fecha: hoy() });
    lista.unshift(c); actual = c; guardar(); cargar();
  });
  $('borrar').addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = '¿Seguro? Pulsa otra vez'; setTimeout(() => { b.dataset.seguro = ''; b.textContent = 'Borrar'; }, 3000); return; }
    lista = lista.filter((p) => p !== actual); if (!lista.length) lista = [nuevo()];
    actual = lista[0]; b.dataset.seguro = ''; b.textContent = 'Borrar'; guardar(); cargar();
  });
  $('pdf').addEventListener('click', () => { pintarVista(); window.print(); });
  window.addEventListener('resize', escala);
  window.addEventListener('beforeprint', () => $('vista').style.setProperty('--escala', 1));
  window.addEventListener('afterprint', escala);

  document.querySelectorAll('[data-marca]').forEach((el) => { el.innerHTML = MARCA[el.dataset.marca]; });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(pintarVista);
  cargar();
})();
