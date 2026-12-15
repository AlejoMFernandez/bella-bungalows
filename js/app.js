(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const celu = () => innerWidth < 768;
  const listaImg = (img, fn) => { if (img.complete && img.naturalWidth) fn(); else img.addEventListener('load', fn, { once: true }); };
  $$('.ph').forEach(ph => { const im = $('img', ph); if (im) listaImg(im, () => ph.classList.add('cargada')); });

  /* ---------- intro: el ramo florece, sube el telón y el cartel cae colgado ---------- */
  const intro = $('#intro');
  const abrir = () => { html.classList.remove('con-intro'); html.classList.add('abierto'); document.body.style.overflow = ''; };
  if (html.classList.contains('con-intro')) {
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => intro.classList.add('vamos'));
    const img = $('.foto-rasgada img');
    const foto = new Promise(r => { if (img.complete) r(); else { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); } });
    const minimo = new Promise(r => setTimeout(r, celu() ? 850 : 1000));
    const tope = new Promise(r => setTimeout(r, celu() ? 1500 : 2300));
    Promise.race([Promise.all([document.fonts ? document.fonts.ready : null, foto, minimo]), tope]).then(() => {
      intro.classList.add('sale'); setTimeout(() => { intro.remove(); abrir(); }, 380);
    });
  } else { intro.remove(); html.classList.add('abierto'); }

  /* ---------- entradas: cuelgan ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .14 });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- menú celu ---------- */
  const menu = $('#menu');
  let scrollMenu = 0;
  const bloquear = () => { scrollMenu = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollMenu}px;left:0;right:0`; html.classList.add('popup-on'); };
  const liberar = () => { document.body.style.cssText = ''; html.style.scrollBehavior = 'auto'; scrollTo(0, scrollMenu); html.style.scrollBehavior = ''; html.classList.remove('popup-on'); };
  $('#abrirMenu').addEventListener('click', e => { e.preventDefault(); menu.hidden = false; bloquear(); $('#cerrarMenu').focus(); });
  const cerrarMenu = () => { if (menu.hidden) return; menu.hidden = true; liberar(); };
  $('#cerrarMenu').addEventListener('click', cerrarMenu);
  $$('a', menu).forEach(a => a.addEventListener('click', e => { e.preventDefault(); cerrarMenu(); const t = $(a.getAttribute('href')); setTimeout(() => t && t.scrollIntoView({ behavior: 'smooth' }), 30); }));

  /* ---------- botón fijo Reservar y píldora del panel ---------- */
  const rf = $('#reservarFijo');
  let enHero = true, enFechas = false, enTienda = false;
  const fijos = () => { rf.classList.toggle('ver', !enHero && !enFechas && !enTienda); html.classList.toggle('en-hero', enHero || enTienda || enFechas); };
  new IntersectionObserver(es => { enHero = es[0].isIntersecting; fijos(); }, { threshold: .08 }).observe($('.hero'));
  new IntersectionObserver(es => { enFechas = es[0].isIntersecting; fijos(); }, { threshold: 0, rootMargin: '0px 0px -25% 0px' }).observe($('.tablero'));
  new IntersectionObserver(es => { enTienda = es[0].isIntersecting; fijos(); }, { threshold: 0, rootMargin: '0px 0px -10% 0px' }).observe($('#guirnalda'));
  html.classList.add('en-hero');

  /* ---------- las etiquetas del menú se esconden al bajar y vuelven al subir ---------- */
  const nav = $('.nav'); let yAnt = scrollY;
  addEventListener('scroll', () => requestAnimationFrame(() => { const y = scrollY; if (Math.abs(y - yAnt) < 6) return; nav.classList.toggle('oculta', y > yAnt && y > innerHeight * .6); yAnt = y; }), { passive: true });

  /* ---------- el kit (estadías, bolsita y panel): se carga al acercarse ---------- */
  let kit = null, kitCargando = null;
  const cargarKit = () => kitCargando ||= import('../kit/kit.js?v=1')
    .then(m => m.initKit({ config: 'cliente.json', carrito: { fab: false, label: 'Tu bolsita' }, badgeTexto: 'Probá el panel de la casa' }))
    .then(async k => { kit = k; try { await k.estadias?.listo; } catch (e) {} pintar(); productosDelKit(); contarBolsa(); vigilarPopups(); return k; })
    .catch(e => { console.error('[bella] kit', e); kitCargando = null; });
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { cargarKit(); o.disconnect(); } }), { rootMargin: '900px 0px' }).observe($('#fechas'));
  addEventListener('load', () => setTimeout(cargarKit, 2600), { once: true });
  // con un popup del kit abierto se esconden el botón fijo y la píldora
  function vigilarPopups() {
    new MutationObserver(() => html.classList.toggle('popup-on', html.classList.contains('kit-lock') || !menu.hidden || !$('#visor').hidden)).observe(html, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- ELEGÍ TUS FECHAS ---------- */
  const HABS = [
    { id: 'dos', nom: 'Cabaña para 2', det: 'Sommier queen y deck privado', cap: '2 adultos', fotos: 8 },
    { id: 'familia', nom: 'Cabaña familiar', det: 'Con sofá cama para un niño', cap: '2 adultos + 1 niño', fotos: 8 }
  ];
  const TAR = { base: { dos: 140, familia: 165 }, fiestas: { dos: 195, familia: 225 }, verano: { dos: 165, familia: 190 } };
  const temporada = d => { const m = d.getMonth(), dia = d.getDate(); if ((m === 11 && dia >= 24) || (m === 0 && dia <= 20)) return 'fiestas'; if (m === 0 || m === 1 || (m === 2 && dia <= 5)) return 'verano'; return 'base'; };
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  const p2 = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const vacio = new Set();
  const ocupadas = id => (kit && kit.estadias ? kit.estadias.ocupadas(id) : vacio);
  const st = { hab: 'dos', ll: null, sa: null, mes: new Date(hoy.getFullYear(), hoy.getMonth(), 1) };
  const MIN_MES = new Date(st.mes), MAX_MES = new Date(hoy.getFullYear(), hoy.getMonth() + 6, 1);
  const tipos = $('#tipos'), cFoto = $('#cFoto');
  HABS.forEach(h => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tipo'; b.setAttribute('role', 'radio'); b.dataset.id = h.id;
    b.innerHTML = `<img src="img/hab/${h.id}-mini.webp" alt="" width="240" height="240" loading="lazy" decoding="async"><span><b>${h.nom}</b><small>${h.cap}</small></span>`;
    b.addEventListener('click', () => { st.hab = h.id; if (st.ll && st.sa && choca(st.ll, st.sa)) st.ll = st.sa = null; pintar(); });
    tipos.appendChild(b);
    const im = new Image(); im.src = `img/hab/${h.id}-1.webp`; im.alt = ''; im.width = 1100; im.height = 825; im.decoding = 'async'; im.loading = 'lazy'; im.dataset.id = h.id;
    listaImg(im, () => { im.classList.add('ok'); if (h.id === st.hab) cFoto.classList.add('cargada'); });
    cFoto.appendChild(im);
  });
  const choca = (a, b) => { const o = ocupadas(st.hab); const d = new Date(a); while (d < b) { if (o.has(iso(d))) return true; d.setDate(d.getDate() + 1); } return false; };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const corta = d => `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
  const usd = n => 'U$S ' + n.toLocaleString('es-UY');
  const grilla = $('#calGrilla'), desg = $('#cDesg'), pedir = $('#cPedir');
  const minNoches = () => 2;
  let aviso = '';
  const tocar = d => {
    aviso = '';
    if (!st.ll || st.sa || d <= st.ll) { st.ll = d; st.sa = null; }
    else if (choca(st.ll, d)) { st.ll = d; st.sa = null; }
    else {
      const n = Math.round((d - st.ll) / 864e5), min = minNoches(st.ll);
      if (n < min) { aviso = `La estadía mínima es de ${min} noches.`; }
      else st.sa = d;
    }
    pintar();
  };
  function pintar() {
    $$('.tipo', tipos).forEach(b => b.setAttribute('aria-checked', b.dataset.id === st.hab));
    $$('img', cFoto).forEach(im => { const on = im.dataset.id === st.hab; if (on) im.loading = 'eager'; im.classList.toggle('on', on); if (on) cFoto.classList.toggle('cargada', im.classList.contains('ok')); });
    const h = HABS.find(x => x.id === st.hab);
    $('#calMes').textContent = `${MESES[st.mes.getMonth()]} ${st.mes.getFullYear()}`;
    $('#calPrev').disabled = st.mes <= MIN_MES; $('#calNext').disabled = st.mes >= MAX_MES;
    grilla.innerHTML = '';
    const primero = (st.mes.getDay() + 6) % 7;
    const d = new Date(st.mes); d.setDate(1 - primero);
    for (let k = 0; k < 42; k++) {
      const dd = new Date(d), b = document.createElement('button');
      b.type = 'button'; b.className = 'dia';
      const fuera = dd.getMonth() !== st.mes.getMonth();
      if (fuera) { b.style.visibility = 'hidden'; b.disabled = true; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      b.textContent = dd.getDate();
      const ocu = ocupadas(st.hab).has(iso(dd));
      if (dd < hoy) b.disabled = true;
      else if (ocu && !(st.ll && !st.sa && dd > st.ll && !choca(st.ll, dd))) { b.classList.add('ocup'); b.disabled = true; b.setAttribute('aria-label', `${dd.getDate()}, ocupada`); }
      if (st.ll && +dd === +st.ll) { b.classList.add('ini'); if (!st.sa) b.classList.add('solo'); }
      if (st.sa && +dd === +st.sa) b.classList.add('fin');
      if (st.ll && st.sa && dd > st.ll && dd < st.sa) b.classList.add('rango');
      if (!b.disabled && !fuera) b.addEventListener('click', () => tocar(dd));
      grilla.appendChild(b); d.setDate(d.getDate() + 1);
    }
    $('#cHab').textContent = h.nom;
    if (st.ll && st.sa) {
      const q = kit && kit.estadias ? kit.estadias.cotizar(h.id, iso(st.ll), iso(st.sa)) : null;
      let precios = [];
      if (q && q.total != null && q.detalle) precios = q.detalle.map(x => x.precio);
      else { const y = new Date(st.ll); while (y < st.sa) { precios.push(TAR[temporada(y)][h.id]); y.setDate(y.getDate() + 1); } }
      const tot = q && q.total != null ? q.total : precios.reduce((a, b) => a + b, 0), n = precios.length;
      const grupos = []; precios.forEach(pr => { const g = grupos.find(x => x.p === pr); g ? g.n++ : grupos.push({ p: pr, n: 1 }); });
      desg.innerHTML = grupos.map(g => `<div><dt>${g.n} ${g.n === 1 ? 'noche' : 'noches'} × ${usd(g.p)}</dt><dd>${usd(g.n * g.p)}</dd></div>`).join('');
      $('#cFechas').textContent = `${corta(st.ll)} → ${corta(st.sa)} · ${n} ${n === 1 ? 'noche' : 'noches'}`;
      $('#cTotal').textContent = usd(tot);
      const msg = `¡Hola Bella Bungalows! Quería pedir la ${h.nom.toLowerCase()} del ${corta(st.ll)} al ${corta(st.sa)} ${st.sa.getFullYear()} (${n} noches, ${usd(tot)} según la web). ¿Está disponible?`;
      pedir.href = 'https://wa.me/59891552211?text=' + encodeURIComponent(msg);
      pedir.dataset.ll = iso(st.ll); pedir.dataset.sa = iso(st.sa);
      pedir.classList.remove('is-off'); pedir.removeAttribute('aria-disabled');
    } else {
      $('#cFechas').textContent = aviso || (st.ll ? `Llegás el ${corta(st.ll)}. Ahora tocá el día que te vas.` : 'Tocá el día que llegás y el día que te vas.');
      desg.innerHTML = '<div><dt>Noches</dt><dd>—</dd></div>'; $('#cTotal').textContent = '—';
      pedir.href = '#fechas'; pedir.classList.add('is-off'); pedir.setAttribute('aria-disabled', 'true');
    }
  }
  $('#calPrev').addEventListener('click', () => { st.mes = new Date(st.mes.getFullYear(), st.mes.getMonth() - 1, 1); pintar(); });
  $('#calNext').addEventListener('click', () => { st.mes = new Date(st.mes.getFullYear(), st.mes.getMonth() + 1, 1); pintar(); });
  // "Pedir estas noches": la solicitud del kit (datos + WhatsApp + panel); sin kit, WhatsApp directo
  pedir.addEventListener('click', async e => {
    if (pedir.classList.contains('is-off')) { e.preventDefault(); return; }
    e.preventDefault();
    await cargarKit();
    if (kit && kit.estadias) kit.estadias.abrir({ habitacion: st.hab, llegada: pedir.dataset.ll, salida: pedir.dataset.sa });
    else window.open(pedir.href, '_blank', 'noopener');
  });

  /* ---------- LAS CABAÑAS (tarjetas + visor) ---------- */
  const INFO = {
    dos: { txt: 'Monoambiente con baño privado, sommier queen y deck privado: pensada para una escapada en pareja.', chips: ['30 m²', 'Sommier queen', 'Ducha de lluvia', 'Ducha exterior', 'Deck privado', 'Aire frío y calor', 'Wi-Fi por fibra', 'TV 40″ con Roku'] },
    familia: { txt: 'La misma superficie y el mismo equipamiento, con un sofá cama para el niño. Desayuno para los tres.', chips: ['30 m²', '2 adultos + 1 niño', 'Sofá cama', 'Ducha de lluvia', 'Deck privado', 'Aire frío y calor', 'Frigobar y microondas', 'Equipo de playa'] }
  };
  const FOTOS = Object.fromEntries(HABS.map(h => [h.id, Array.from({ length: h.fotos }, (_, i) => `img/hab/${h.id}-${i + 1}.webp`)]));
  const cajaC = $('#hcards');
  HABS.forEach(h => {
    const fs = FOTOS[h.id];
    const art = document.createElement('article');
    art.className = 'hcard rv'; art.id = 'cab-' + h.id;
    art.innerHTML = `<div class="hc-fotos ph"><div class="hc-pista" tabindex="0" aria-label="Fotos de la ${h.nom.toLowerCase()}">${fs.map((f, i) => `<img src="${f}" alt="${h.nom}, foto ${i + 1}" width="1100" height="825" loading="lazy" decoding="async" draggable="false">`).join('')}</div><span class="hc-cont">1 / ${fs.length}</span><div class="hc-puntos">${fs.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div><button class="hc-nav hc-prev" type="button" aria-label="Foto anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="hc-nav hc-next" type="button" aria-label="Foto siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
      <div class="hc-txt"><h3>${h.nom}</h3><p>${INFO[h.id].txt}</p><ul class="hc-chips">${INFO[h.id].chips.map(c => `<li>${c}</li>`).join('')}</ul></div>
      <div class="hc-acc"><a class="btn-etq" href="#fechas" data-fechas="${h.id}">Ver fechas</a><button class="ver-fotos" type="button" data-visor="${h.id}">Ver las ${fs.length} fotos</button></div>`;
    cajaC.appendChild(art); io.observe(art);
    const caja = $('.hc-fotos', art), pista = $('.hc-pista', art), imgs = $$('img', pista);
    listaImg(imgs[0], () => caja.classList.add('cargada'));
    imgs.forEach(im => listaImg(im, () => im.style.opacity = 1));
    const idx = () => Math.round(pista.scrollLeft / pista.clientWidth);
    const ir = i => pista.scrollTo({ left: Math.max(0, Math.min(fs.length - 1, i)) * pista.clientWidth, behavior: 'smooth' });
    pista.addEventListener('scroll', () => requestAnimationFrame(() => {
      const i = idx(); $('.hc-cont', art).textContent = `${i + 1} / ${fs.length}`;
      $$('.hc-puntos i', art).forEach((d, k) => d.classList.toggle('on', k === i));
      if (imgs[i + 1]) imgs[i + 1].loading = 'eager';
    }), { passive: true });
    $('.hc-prev', art).addEventListener('click', () => ir(idx() - 1));
    $('.hc-next', art).addEventListener('click', () => ir(idx() + 1));
    let d = null;
    pista.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = { x: e.clientX, s: pista.scrollLeft, mov: false }; pista.setPointerCapture(e.pointerId); });
    pista.addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) { d.mov = true; pista.classList.add('arr'); } pista.scrollLeft = d.s - dx; });
    const fin = e => { if (!d) return; const mov = d.mov, dx = e.clientX - d.x; d = null; pista.classList.remove('arr');
      if (mov) { const base = Math.round((pista.scrollLeft + dx) / pista.clientWidth); ir(dx < -40 ? base + 1 : dx > 40 ? base - 1 : base); } else abrirVisor(h.id, idx()); };
    pista.addEventListener('pointerup', fin); pista.addEventListener('pointercancel', () => { d = null; pista.classList.remove('arr'); });
    pista.addEventListener('click', e => { if (e.pointerType === 'mouse') return; abrirVisor(h.id, idx()); });
    pista.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { ir(idx() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { ir(idx() - 1); e.preventDefault(); } if (e.key === 'Enter') abrirVisor(h.id, idx()); });
  });
  const elegirYSubir = id => { st.hab = id; if (st.ll && st.sa && choca(st.ll, st.sa)) st.ll = st.sa = null; pintar(); cerrarVisor(); $('#fechas').scrollIntoView({ behavior: 'smooth' }); };
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fechas]'); if (f) { e.preventDefault(); elegirYSubir(f.dataset.fechas); return; }
    const v = e.target.closest('[data-visor]'); if (v) abrirVisor(v.dataset.visor, 0);
  });
  $('#cVer').addEventListener('click', e => {
    e.preventDefault(); const card = $('#cab-' + st.hab); if (!card) return;
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.classList.remove('marca'); void card.offsetWidth; card.classList.add('marca'); setTimeout(() => card.classList.remove('marca'), 2200);
  });
  // visor: cada foto entra completa en la pantalla; el zoom es opcional
  const visor = $('#visor'), vPista = $('#visPista');
  let vLista = [], scrollV = 0, focoV = null;
  function abrirFotos(titulo, lista, i, hab) {
    vLista = lista; focoV = document.activeElement;
    $('#visTit').textContent = titulo;
    vPista.innerHTML = lista.map((f, k) => `<figure><img src="${f}" alt="${titulo}, foto ${k + 1}" decoding="async"></figure>`).join('');
    const vf = $('#visFechas'); vf.hidden = !hab; if (hab) vf.dataset.fechas = hab;
    scrollV = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollV}px;left:0;right:0;overflow:hidden`;
    visor.hidden = false; html.classList.add('popup-on'); $('#visAyuda').style.opacity = 1; $('#visAyuda').textContent = matchMedia('(hover:hover)').matches ? 'Hacé clic en la foto para acercar' : 'Tocá la foto para acercar';
    requestAnimationFrame(() => { vPista.scrollLeft = i * vPista.clientWidth; contV(); $('#visX').focus(); });
  }
  function abrirVisor(id, i) { const h = HABS.find(x => x.id === id); abrirFotos(h.nom, FOTOS[id], i, id); }
  function cerrarVisor() {
    if (visor.hidden) return; sacarZoom(); visor.hidden = true; html.classList.remove('popup-on'); document.body.style.cssText = '';
    html.style.scrollBehavior = 'auto'; scrollTo(0, scrollV); html.style.scrollBehavior = ''; vPista.innerHTML = ''; focoV?.focus?.({ preventScroll: true });
  }
  const vIdx = () => Math.round(vPista.scrollLeft / vPista.clientWidth);
  const contV = () => { if (vLista.length) $('#visCont').textContent = `${vIdx() + 1} / ${vLista.length}`; };
  vPista.addEventListener('scroll', () => requestAnimationFrame(contV), { passive: true });
  const vIr = k => { sacarZoom(); vPista.scrollTo({ left: Math.max(0, Math.min(vLista.length - 1, k)) * vPista.clientWidth, behavior: 'smooth' }); };
  $('#visPrev').addEventListener('click', () => vIr(vIdx() - 1));
  $('#visNext').addEventListener('click', () => vIr(vIdx() + 1));
  $('#visX').addEventListener('click', cerrarVisor);
  visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'FIGURE') cerrarVisor(); });
  const origen = (img, x, y) => { const r = img.getBoundingClientRect(); img.style.transformOrigin = `${Math.max(0, Math.min(100, (x - r.left) / r.width * 100))}% ${Math.max(0, Math.min(100, (y - r.top) / r.height * 100))}%`; };
  const sacarZoom = () => { $$('img.zoom', vPista).forEach(i => i.classList.remove('zoom')); visor.classList.remove('con-zoom'); };
  let toque = null;
  vPista.addEventListener('pointerdown', e => { if (e.target.tagName === 'IMG') toque = { x: e.clientX, y: e.clientY }; });
  vPista.addEventListener('pointerup', e => {
    const img = e.target; if (img.tagName !== 'IMG' || !toque) return;
    const mov = Math.hypot(e.clientX - toque.x, e.clientY - toque.y); toque = null;
    if (mov > 10) return;
    if (img.classList.contains('zoom')) { sacarZoom(); return; }
    origen(img, e.clientX, e.clientY); img.classList.add('zoom'); visor.classList.add('con-zoom'); $('#visAyuda').style.opacity = 0;
  });
  vPista.addEventListener('pointermove', e => { const img = $('img.zoom', vPista); if (img) origen(img, e.clientX, e.clientY); });
  vPista.addEventListener('scroll', sacarZoom, { passive: true });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { cerrarMenu(); }
    if (visor.hidden) return; if (e.key === 'Escape') cerrarVisor(); if (e.key === 'ArrowRight') vIr(vIdx() + 1); if (e.key === 'ArrowLeft') vIr(vIdx() - 1);
  });

  /* ---------- WOW · LA BOUTIQUE COLGADA DE LA GUIRNALDA ---------- */
  const fila = $('#fila'), cable = $('#cable'), guirnalda = $('#guirnalda');
  guirnalda.classList.add('rv-g'); io.observe(guirnalda);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let productos = [], firma = '';
  function pintarProductos(lista) {
    const vis = lista.filter(p => p.disponible !== false);
    const f = JSON.stringify(vis.map(p => [p.id, p.nombre, p.descripcion, p.precio, p.foto]));
    if (f === firma) { contarBolsa(); return; }
    firma = f; productos = vis;
    $$('.prod', fila).forEach(n => n.remove());
    productos.forEach((p, i) => {
      const el = document.createElement('article'); el.className = 'prod'; el.dataset.id = p.id;
      el.style.cssText = `--t:${(4.4 + (i % 3) * .6).toFixed(1)}s;--dl:-${(i * .7).toFixed(1)}s`;
      const precio = p.precio != null ? usd(p.precio) : 'Consultar';
      el.innerHTML = `<div class="card"><div class="foto ph"><img src="${esc(p.foto)}" alt="${esc(p.nombre)}" width="640" height="640" loading="lazy" decoding="async" draggable="false"></div><h3>${esc(p.nombre)}</h3><p>${esc(p.descripcion)}</p><div class="pie-p"><span class="precio">${precio}</span>${p.precio != null ? `<button class="mas" type="button" aria-label="Sumar ${esc(p.nombre)} a tu bolsita"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span class="q" hidden></span></button>` : ''}</div></div>`;
      const im = $('img', el); listaImg(im, () => im.parentElement.classList.add('cargada'));
      $('.mas', el)?.addEventListener('click', async ev => {
        const btn = ev.currentTarget; await cargarKit();
        if (kit && kit.carrito) kit.carrito.agregar(p.id, 1, { origen: btn });
        const bb = $('#abrirBolsa'); bb.classList.remove('pop'); void bb.offsetWidth; bb.classList.add('pop');
      });
      fila.appendChild(el);
    });
    contarBolsa(); requestAnimationFrame(dibujarCable);
  }
  // primero desde cliente.json; cuando carga el kit, desde lo que editó la casa en el panel
  fetch('cliente.json').then(r => r.json()).then(c => { if (!kit) pintarProductos(c.carta.productos.filter(p => p.categoria === 'boutique')); }).catch(() => {});
  async function productosDelKit() {
    try { const ps = await kit.store.getProductos(); pintarProductos(ps.filter(p => p.categoria === 'boutique')); } catch (e) {}
    kit.store.onChange?.(async () => { try { pintarProductos((await kit.store.getProductos()).filter(p => p.categoria === 'boutique')); } catch (e) {} });
  }
  function contarBolsa() {
    const lineas = kit && kit.carrito ? kit.carrito.lineas : [];
    const cant = id => lineas.filter(l => l.id === id).reduce((a, l) => a + (l.cant ?? 1), 0);
    $$('.prod', fila).forEach(el => { const q = $('.q', el); if (!q) return; const n = cant(el.dataset.id); q.hidden = !n; q.textContent = n; });
    $('#nBolsa').textContent = lineas.reduce((a, l) => a + (l.cant ?? 1), 0);
  }
  document.addEventListener('kit:carrito', contarBolsa);
  $('#abrirBolsa').addEventListener('click', async () => { await cargarKit(); kit?.carrito?.abrir(); });
  // la guirnalda: un cable con focos que cuelga de broche en broche
  function dibujarCable() {
    const W = fila.scrollWidth, H = fila.scrollHeight;
    cable.setAttribute('width', W); cable.setAttribute('height', H); cable.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const filas = {}; $$('.prod', fila).forEach(c => { const y = c.offsetTop; (filas[y] = filas[y] || []).push(c.offsetLeft + c.offsetWidth / 2); });
    let dd = '', focos = ''; const sag = 26;
    Object.entries(filas).forEach(([y, xs]) => {
      y = +y - 22; const pts = [0, ...xs, W];
      for (let k = 0; k < pts.length - 1; k++) {
        const x0 = pts[k], x1 = pts[k + 1], cx = (x0 + x1) / 2, cy = y + sag * 2;
        dd += `M${x0.toFixed(1)} ${y} Q${cx.toFixed(1)} ${cy} ${x1.toFixed(1)} ${y} `;
        for (const t of [.25, .5, .75]) { const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y; { const dl = ((k * 3 + t * 4) % 2.6).toFixed(2), cx2 = bx.toFixed(1), cy2 = (by + 7).toFixed(1); focos += `<circle class="foco-halo" cx="${cx2}" cy="${cy2}" r="13" style="animation-delay:-${dl}s"/><circle class="foco" cx="${cx2}" cy="${cy2}" r="7" style="animation-delay:-${dl}s"/>`; } }
      }
    });
    cable.innerHTML = `<path d="${dd}"/>${focos}`;
  }
  new ResizeObserver(() => requestAnimationFrame(dibujarCable)).observe(fila);
  // arrastre con el mouse en la fila deslizable (tablet y ventanas angostas)
  (() => { let x0 = 0, s0 = 0, mov = false, down = false;
    fila.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || getComputedStyle(fila).display === 'grid' || e.target.closest('.mas')) return; down = true; mov = false; x0 = e.clientX; s0 = fila.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { mov = true; fila.classList.add('arrastra'); } if (mov) fila.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; if (!mov) return; fila.classList.remove('arrastra');
      const cs = $$('.prod', fila), c = fila.scrollLeft + fila.clientWidth / 2;
      const m = cs.reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - c) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - c) ? b : a);
      fila.scrollTo({ left: m.offsetLeft + m.offsetWidth / 2 - fila.clientWidth / 2, behavior: 'smooth' }); });
  })();

  /* ---------- LA CASA, POR LUGARES ---------- */
  const GAL = { desayuno: 7, noche: 6, bosque: 6, playa: 5, detalles: 6 };
  const LUGARES = [['desayuno', 'Desayuno en tu deck'], ['noche', 'De noche'], ['bosque', 'El bosque'], ['playa', 'La playa'], ['detalles', 'Detalles']];
  const fotosDe = k => Array.from({ length: GAL[k] }, (_, i) => `img/gal/${k}-${i + 1}.webp`);
  const chipsG = $('#galChips'), mos = $('#mosaico');
  let lugar = 'desayuno';
  chipsG.innerHTML = LUGARES.map(([k, n]) => `<button class="gal-chip" type="button" role="tab" data-lugar="${k}" aria-selected="${k === lugar}">${n} <small>${GAL[k]}</small></button>`).join('');
  const pintarMos = () => {
    const fs = fotosDe(lugar), nom = LUGARES.find(l => l[0] === lugar)[1];
    const vis = celu() ? fs : fs.slice(0, 5);
    mos.innerHTML = vis.map((f, i) => `<button class="mo-item ph" type="button" data-i="${i}" aria-label="Ver ${nom}, foto ${i + 1} de ${fs.length}"><img src="${f}" alt="" width="1200" height="900" loading="lazy" decoding="async">${!celu() && i === 4 && fs.length > 5 ? `<span class="mo-mas">+${fs.length - 5} fotos</span>` : ''}</button>`).join('');
    $$('.mo-item', mos).forEach(b => listaImg($('img', b), () => b.classList.add('cargada')));
  };
  chipsG.addEventListener('click', e => {
    const c = e.target.closest('.gal-chip'); if (!c || c.dataset.lugar === lugar) return;
    lugar = c.dataset.lugar; $$('.gal-chip', chipsG).forEach(x => x.setAttribute('aria-selected', x === c));
    mos.classList.add('cambia'); setTimeout(() => { pintarMos(); requestAnimationFrame(() => mos.classList.remove('cambia')); }, 230);
  });
  mos.addEventListener('click', e => { const b = e.target.closest('.mo-item'); if (!b) return; abrirFotos(LUGARES.find(l => l[0] === lugar)[1], fotosDe(lugar), +b.dataset.i, null); });
  pintarMos();
  let anchoG = !celu(); addEventListener('resize', () => { const a = !celu(); if (a !== anchoG) { anchoG = a; pintarMos(); } });

  /* ---------- MAPA: el cartel de la casa anclado a la coordenada ---------- */
  const mapa = $('#mapa');
  new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { o.disconnect(); mapa.setAttribute('data-kit-mapa', ''); import('../kit/mapa.js?v=1').then(m => m.montarMapas()).catch(err => console.warn('[bella] mapa', err)); } }), { rootMargin: '700px 0px' }).observe(mapa);

  pintar();
})();
