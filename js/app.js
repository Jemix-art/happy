(() => {
  'use strict';
  const version = document.currentScript?.src.split('?')[1] || '';
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const reducir = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- papel rasgado ---------- */
  const azar = s => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  function rasgar(el, semilla) {
    const r = azar(semilla * 7919 + 13);
    const w = el.offsetWidth || 320, h = el.offsetHeight || 300;
    const estilo = semilla % 3; // 0 fino, 1 ondulado, 2 mordido
    const paso = [9, 16, 13][estilo], amp = [3.5, 6, 5][estilo];
    const fibra = [], papel = [];
    let onda = 0;
    const lado = (largo, punto) => {
      const n = Math.max(6, Math.round(largo / paso));
      for (let i = 0; i < n; i++) {
        onda = Math.max(-amp, Math.min(amp, onda + (r() - .5) * amp * (estilo === 1 ? .7 : 1.2)));
        let d = Math.abs(onda) * .7 + r() * amp * .6;
        if (estilo === 2 && r() < .07) d += amp * 1.3;
        const t = (i / n * 100).toFixed(2);
        fibra.push(punto(t, d.toFixed(1)));
        papel.push(punto(t, (d + 1 + r() * r() * 6).toFixed(1)));
      }
    };
    lado(w, (t, d) => `${t}% ${d}px`);
    lado(h, (t, d) => `calc(100% - ${d}px) ${t}%`);
    lado(w, (t, d) => `${(100 - t).toFixed(2)}% calc(100% - ${d}px)`);
    lado(h, (t, d) => `${d}px ${(100 - t).toFixed(2)}%`);
    el.style.setProperty('--fibra', `polygon(${fibra})`);
    el.style.setProperty('--borde', `polygon(${papel})`);
  }
  const rasgarTodo = raiz => $$('.hoja', raiz).forEach((el, i) => rasgar(el, i + 2 + raiz.childElementCount));
  rasgarTodo($('#portada'));

  /* ---------- nieve de papelitos (solo portada) ---------- */
  const lienzo = $('#nieve'), ctx = lienzo.getContext('2d');
  let copos = [], cuadro = 0, antes = 0;
  function medir() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    lienzo.width = innerWidth * d; lienzo.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    copos = Array.from({ length: Math.round(Math.min(70, innerWidth / 16)) + 10 }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight, t: 2 + Math.random() * 4,
      v: 8 + Math.random() * 16, a: Math.random() * 6, g: Math.random() - .5 }));
  }
  function nevar(ms) {
    if (ms - antes < 32) { cuadro = requestAnimationFrame(nevar); return; }
    const dt = Math.min(.05, (ms - antes) / 1000 || 0); antes = ms;
    ctx.clearRect(0, 0, innerWidth, innerHeight); ctx.fillStyle = 'rgba(243,234,212,.75)';
    for (const c of copos) {
      c.y += c.v * dt; c.a += c.g * dt * 2; c.x += Math.sin(c.a) * 6 * dt;
      if (c.y > innerHeight + 8) { c.y = -8; c.x = Math.random() * innerWidth; }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a);
      ctx.beginPath(); ctx.moveTo(-c.t, -c.t * .4); ctx.lineTo(c.t * .7, -c.t * .7); ctx.lineTo(c.t * .5, c.t * .6); ctx.lineTo(-c.t * .5, c.t * .5); ctx.fill(); ctx.restore();
    }
    cuadro = requestAnimationFrame(nevar);
  }
  function nieve(si) {
    cancelAnimationFrame(cuadro);
    ctx?.clearRect(0, 0, lienzo.width, lienzo.height);
    if (si && ctx && !reducir.matches && !document.hidden) {
      medir();
      cuadro = requestAnimationFrame(nevar);
    }
  }
  addEventListener('resize', () => { if (!$('#portada').hidden) nieve(true); });
  nieve(true);
  function sincronizar() {
    nieve(!portada.hidden);
    if (reducir.matches) {
      reposo();
      portada.getAnimations?.({subtree:true}).forEach(a => a.cancel());
      $$('.telon').forEach(n => n.remove());
    }
  }
  reducir.addEventListener('change', sincronizar);
  document.addEventListener('visibilitychange', sincronizar);

  /* ---------- sobres y fecha ---------- */
  const portada = $('#portada'), form = $('#llave'), campo = $('#fecha'), aviso = $('#aviso'), interior = $('#interior');
  const sobres = $$('.sobre');
  let quien = null, ocupado = false;

  function elegir(b) {
    if (ocupado) return;
    reposo();
    campo.removeAttribute("aria-invalid");
    const antesR = b.getBoundingClientRect();
    quien = b.dataset.quien;
    portada.classList.add('elegido');
    sobres.forEach(s => { s.classList.toggle('activo', s === b); s.setAttribute('aria-expanded', s === b); });
    form.hidden = false; aviso.textContent = ''; campo.value = '';
    rasgar(form, quien === 'angeles' ? 4 : 5);
    const d = b.getBoundingClientRect();
    const x = antesR.left + antesR.width / 2 - d.left - d.width / 2;
    animar(b, [{ transform: 'translate(' + x + 'px,' + (antesR.top-d.top) + 'px) scale(' + antesR.width/d.width + ')' },{}], 670);
    animar(form, [{ translate:'0 -14px', opacity:.25 },{}], 510, 140);
    campo.focus({ preventScroll: true });
  }
  function soltar(foco) {
    const activo = $('.sobre.activo');
    portada.classList.remove('elegido'); form.hidden = true; quien = null;
    sobres.forEach(s => { s.classList.remove('activo'); s.removeAttribute('aria-expanded'); });
    if (foco && activo) activo.focus();
  }
  sobres.forEach(b => b.addEventListener('click', () => elegir(b)));
  $('#otro').addEventListener('click', () => { if (!ocupado) soltar(true); });

  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function normalizar(texto) {
    let t = texto.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace('setiembre', 'septiembre');
    let d, m, x;
    if ((x = t.match(/^(\d{1,2})\s*(?:de\s+)?([a-z]+)(?:\s+(?:de\s+|del\s+)?\d{2,4})?$/))) {
      d = +x[1]; m = MESES.findIndex(n => n === x[2] || n.slice(0, 3) === x[2]) + 1;
    } else if ((x = t.match(/^(\d{1,2})\s*[\/\-. ]\s*(\d{1,2})(?:\s*[\/\-. ]\s*\d{2,4})?$/))) {
      d = +x[1]; m = +x[2];
    } else if ((x = t.match(/^(\d{1,2})(\d{2})$/))) {
      d = +x[1]; m = +x[2];
    }
    if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return null;
    return String(d).padStart(2, '0') + String(m).padStart(2, '0');
  }

  function bytes(b64) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(b64);
    const texto = atob(b64), salida = new Uint8Array(texto.length);
    for (let i = 0; i < texto.length; i++) salida[i] = texto.charCodeAt(i);
    return salida;
  }
  function cargar(q) {
    if (window.__sobres?.[q]) return Promise.resolve(window.__sobres[q]);
    return new Promise((ok, mal) => {
      const s = document.createElement('script');
      const fin = () => {
        clearTimeout(limite);
        s.onload = s.onerror = null;
        s.remove();
        const paquete = window.__sobres?.[q];
        if (paquete) ok(paquete);
        else mal(new Error('carga'));
      };
      const limite = setTimeout(fin, 15000);
      s.src = 'datos/' + q + '.js' + (version && '?' + version);
      s.onload = s.onerror = fin;
      document.body.append(s);
    });
  }

  async function descifrar(paq, clave) {
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(clave), 'PBKDF2', false, ['deriveKey']);
    const llave = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(paq.s), iterations: 600000 },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(paq.i) }, llave, bytes(paq.d));
    const n = new DataView(claro).getUint32(0);
    const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(claro, 4, n)));
    const urls = {};
    for (const [id, [p, l, tipo]] of Object.entries(cab.medios))
      urls[id] = URL.createObjectURL(new Blob([new Uint8Array(claro, 4 + n + p, l)], { type: tipo }));
    return { html: cab.html, urls };
  }

  function negar() {
    aviso.textContent = 'Esa fecha no abre este sobre. Revisa el día y el mes, y prueba otra vez.';
    campo.setAttribute('aria-invalid', 'true');
    rasgar(form, quien === 'angeles' ? 4 : 5);
    animar(form, [{translate:'0'}, {translate:'-6px'}, {translate:'5px'}, {translate:'-2px'}, {translate:'0'}], 430);
    campo.select();
  }
  campo.addEventListener('input', () => { campo.removeAttribute('aria-invalid'); aviso.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (ocupado || !quien) return;
    const clave = normalizar(campo.value);
    if (!clave) return negar();
    const q = quien, boton = $('.etiqueta', form), texto = boton.textContent;
    ocupado = true;
    campo.readOnly = true;
    form.classList.add('espera');
    form.setAttribute('aria-busy', 'true');
    boton.textContent = 'Abriendo…';
    aviso.textContent = '';
    try {
      if (!window.crypto?.subtle) throw new Error('contexto');
      const paquete = await descifrar(await cargar(q), clave);
      campo.value = ''; campo.blur();
      try { await abrirSobre($('.sobre.activo')); } catch { /* La carta se puede leer sin efectos. */ }
      await mostrar(q, paquete);
    } catch (err) {
      if (err.name === 'OperationError' && !portada.hidden) negar();
      else if (!portada.hidden) {
        aviso.textContent = err.message === 'contexto'
          ? 'Abre la página con HTTPS o desde el archivo original.'
          : 'No se pudo cargar la carta. Vuelve a intentarlo.';
        rasgar(form, 4);
      } else {
        $('.telon')?.remove();
        console.error('No se pudo iniciar un efecto de la carta.', err);
      }
    } finally {
      boton.textContent = texto;
      campo.readOnly = false;
      form.classList.remove('espera');
      form.removeAttribute('aria-busy');
      ocupado = false;
    }
  });


  // Solo animaciones transitorias. El estado de lectura vive en el DOM.
  function animar(el, frames, duration, delay = 0, easing = 'cubic-bezier(.2,.68,.24,1)') {
    if (reducir.matches || !el.animate) return;
    try { return el.animate(frames, { duration, delay, easing, fill: 'backwards' }); }
    catch { return null; }
  }
  let puntero = 0;
  portada.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reducir.matches || quien) return;
    cancelAnimationFrame(puntero);
    puntero = requestAnimationFrame(() => {
      if (quien || reducir.matches) return;
      portada.style.setProperty('--dx', (e.clientX / innerWidth - .5) * 15 + 'px');
      portada.style.setProperty('--dy', (e.clientY / innerHeight - .5) * 11 + 'px');
      for (const b of sobres) {
        const r = b.getBoundingClientRect();
        b.classList.toggle('cerca', e.clientX > r.left - 46 && e.clientX < r.right + 46 &&
          e.clientY > r.top - 46 && e.clientY < r.bottom + 46);
      }
    });
  });
  function reposo() {
    cancelAnimationFrame(puntero);
    portada.style.removeProperty('--dx'); portada.style.removeProperty('--dy');
    sobres.forEach(b => b.classList.remove('cerca'));
  }
  portada.addEventListener('pointerleave', reposo);

  async function abrirSobre(b) {
    if (reducir.matches || !b.animate) return;
    const cuerpo = $('.cuerpo', b), img = $('img', cuerpo);
    const tapa = img.cloneNode(), hoja = document.createElement('span'), dorso = document.createElement('span');
    tapa.className = 'tapa'; hoja.className = 'sale hoja'; dorso.className = 'dorso';
    portada.classList.add('abriendo');
    cuerpo.prepend(dorso, hoja); cuerpo.append(tapa);
    try {
      rasgar(hoja, 8);
      const corte = '2% 15%,4% 24%,28% 52%,44% 72%,50% 84%,57% 73%,96% 24%,98% 15%';
      tapa.style.clipPath = 'polygon(0 0,100% 0,100% 14%,' + corte.split(',').reverse() + ',0 14%)';
      img.style.clipPath = 'polygon(0 14%,' + corte + ',100% 14%,100% 100%,0 100%)';
      const fx = [];
      const mover = (el, pasos, ms, demora = 0) => {
        const a = animar(el, pasos, ms * .7, demora * .7, 'cubic-bezier(.44,0,.22,1)');
        if (a) { a.effect.updateTiming({ fill: 'both' }); fx.push(a); }
      };
      mover(form, [{}, {opacity:0, transform:'translateY(20px)'}], 360);
      mover($('.nombre', b), [{}, {opacity:0,transform:'translateY(9px) rotate(-5deg)'}], 380);
      mover(tapa, [{transform:'perspective(900px) rotateX(0)'},{transform:'perspective(900px) rotateX(100deg)'}], 660);
      mover(dorso, [{opacity:0},{opacity:1}], 150, 200);
      const r = hoja.getBoundingClientRect();
      const x = innerWidth/2 - r.left - r.width/2, y = innerHeight/2 - r.top - r.height/2;
      const escala = Math.max(innerWidth/r.width, innerHeight/r.height) * 1.2;
      mover(hoja, [{transform:'translateY(4%)'}, {transform:'translateY(-58%) rotate(-3deg)',offset:.52},
        {transform:'translate(' + x + 'px,' + y + 'px) scale(' + escala + ')'}], 1320, 705);
      mover(img, [{},{transform:'translateY(20%)'},{transform:'translateY(155%) rotate(6deg)',opacity:0}], 900, 1030);
      await Promise.race([Promise.allSettled(fx.map(a => a.finished)), new Promise(ok => setTimeout(ok, 1800))]);
      fx.forEach(a => a.cancel());
    } finally {
      img.style.clipPath = ''; hoja.remove(); dorso.remove(); tapa.remove();
      portada.classList.remove('abriendo');
    }
  }

  // Deja la hoja cubriendo la pantalla y devuelve la función que la rasga.
  function cubrirPantalla() {
    if (reducir.matches || !document.body.animate) return null;
    const caja = document.createElement('div');
    caja.className = 'telon'; caja.setAttribute('aria-hidden','true');
    const puntos = [], mitades = [];
    let x = 0;
    const n = Math.min(150, Math.ceil(innerHeight / 6));
    for (let i = 0; i <= n; i++) {
      x = Math.max(-35, Math.min(35, x + (Math.random() - .5) * 5));
      puntos.push([x + Math.random()*3, i/n*100, 1 + Math.random()**3 * 7]);
    }
    for (const lado of [-1, 1]) {
      const m = document.createElement('div'), borde = lado === -1 ? '0' : '100%';
      m.className = 'mitad';
      for (const tag of ['b']) {
        const capa = document.createElement(tag);
        const linea = puntos.map(([px, py, hilo]) => 'calc(50% + ' +
          (px - (tag === 'i' ? lado*hilo : 0)).toFixed(1) + 'px) ' + py.toFixed(2) + '%');
        capa.style.clipPath = 'polygon(' + borde + ' 0,' + linea + ',' + borde + ' 100%)';
        m.append(capa);
      }
      caja.append(m);
      mitades.push([m, lado]);
    }
    document.body.append(caja);
    return async () => {
      const fx = mitades.map(([m, lado]) => animar(m, [{transform:'none'}, {transform:'rotate('+lado*2.6+'deg)',offset:.3},
        {transform:'translate('+lado*75+'%,6%) rotate('+lado*13+'deg)'}], 950, lado < 0 ? 0 : 50, 'cubic-bezier(.45,.05,.42,1)')).filter(Boolean);
      fx.forEach(a => a.effect.updateTiming({fill:'both'}));
      await Promise.race([Promise.allSettled(fx.map(a => a.finished)), new Promise(ok => setTimeout(ok, 1600))]);
      caja.remove();
    };
  }

  /* ---------- página interior ---------- */
  let urlsVivas = [], limpiezas = [];
  const respiro = () => new Promise(ok => { setTimeout(ok, 120); requestAnimationFrame(() => requestAnimationFrame(ok)); });
  async function mostrar(q, { html, urls }) {
    urlsVivas = Object.values(urls);
    let rasgarHoja = null;
    try { rasgarHoja = cubrirPantalla(); } catch { $('.telon')?.remove(); }
    nieve(false);
    portada.hidden = true;
    soltar(false);
    interior.innerHTML = html;
    $$('[data-foto]', interior).forEach(i => i.src = urls[i.dataset.foto]);
    $$('[data-video]', interior).forEach(v => { v.muted = true; v.src = urls[v.dataset.video]; });
    document.body.className = 'en-' + q;
    scrollTo(0, 0);
    try { history.pushState({ q }, ''); } catch { /* Algunos visores locales no admiten historial. */ }
    const hojas = () => $$('.hoja', interior).forEach((el, i) => rasgar(el, i + (q === 'krups' ? 7 : 3)));
    hojas();
    document.fonts?.ready.then(hojas);
    const titulo = $('h1', interior); titulo.tabIndex = -1; titulo.focus({ preventScroll: true });
    // La carta termina de prepararse bajo la hoja; recién entonces se rasga.
    const pagina = interior.firstElementChild, sigue = () => pagina.isConnected;
    if (rasgarHoja) {
      const primeras = $$('section:first-of-type img', interior).map(i => i.decode?.());
      await Promise.race([Promise.allSettled(primeras), new Promise(ok => setTimeout(ok, 700))]);
      if (!sigue()) return;
    }
    try { conectar(q); }
    finally {
      if (rasgarHoja) { await respiro(); await rasgarHoja(); }
    }
    if (sigue()) nevarCarta();
  }

  function nevarCarta() {
    try { limpiezas.push(window.montarNieve($('.juego', interior), reducir)); } catch { /* el resto de la página no depende del juego */ }
  }

  function volver() {
    if (!portada.hidden) return;
    const origen = document.body.classList.contains('en-krups') ? 1 : 0;
    limpiezas.forEach(f => f()); limpiezas = [];
    interior.innerHTML = ''; urlsVivas.forEach(URL.revokeObjectURL);
    $$('.telon').forEach(n => n.remove());
    document.body.className = ''; portada.hidden = false; scrollTo(0, 0); nieve(true);
    sobres[origen].focus({ preventScroll: true });
  }
  addEventListener('popstate', volver);

  function conectar(q) {
    const lento = q === 'angeles';
    const secciones = $$('section', interior);
    const videos = $$('video', interior);
    $$('[data-ir]', interior).forEach(b => b.addEventListener('click', () => {
      const d = $(b.dataset.ir, interior);
      d.scrollIntoView({ behavior: reducir.matches ? 'auto' : 'smooth' }); d.focus({ preventScroll: true });
    }));
    $('.volver', interior).addEventListener('click', () => history.state?.q === q ? history.back() : volver());
    if (lento) { vela(); tendedero(); pausa(); entradas(); }
    else album();
    // La página empieza visible, incluso sin observadores o sin Web Animations.
    const observables = [...secciones, ...videos, ...$$('.aparece', interior)];
    const vistos = new Set();
    const actualizar = () => {
      const activo = !document.hidden;
      for (const s of secciones) {
        const visible = activo && vistos.has(s);
        s.classList.toggle('visible', visible);
        if (!visible) s.querySelectorAll('.petalo').forEach(p => p.remove());
      }
      for (const v of videos) {
        if (!activo || !vistos.has(v)) v.pause();
        else if (!reducir.matches && !v.controls && v.paused) v.play().catch(err => {
          if (err.name !== 'AbortError') v.controls = true;
        });
      }
    };
    const preferencia = () => {
      if (reducir.matches) {
        videos.forEach(v => { v.pause(); v.controls = true; });
        interior.getAnimations?.({subtree:true}).forEach(a => a.cancel());
      }
      actualizar();
    };
    preferencia();
    if (!window.IntersectionObserver) {
      videos.forEach(v => v.controls = true);
      secciones.forEach(s => s.classList.add('visible'));
      return;
    }
    const ojo = new IntersectionObserver(entries => {
      for (const {target:el,isIntersecting} of entries) {
        if (!el.classList.contains('aparece')) {
          if (isIntersecting) vistos.add(el); else vistos.delete(el);
        } else if (isIntersecting) {
          ojo.unobserve(el);
          el.classList.add('asentada');
          if (lento && !el.matches('figure,.nota-entrada,.carta')) continue;
          const entrada = el.closest('.a-entrada,.k-entrada');
          animar(el, [
            {opacity:lento ? .66 : .55,translate:lento ? '0 -14px' : '0 29px',rotate:lento ? '-1deg' : '1.8deg'},
            {opacity:1,translate:'0 0',rotate:'0deg'}
          ], lento ? 1850 : 1150, entrada ? 490 : 0);
        }
      }
      actualizar();
    });
    observables.forEach(el => ojo.observe(el));
    document.addEventListener('visibilitychange', actualizar);
    reducir.addEventListener('change', preferencia);
    limpiezas.push(() => {
      ojo.disconnect();
      videos.forEach(v => v.pause());
      reducir.removeEventListener('change', preferencia);
      document.removeEventListener('visibilitychange', actualizar);
    });
    // Un solo pétalo, en el margen, con pausas largas.
    const brisa = setInterval(() => {
      if (document.hidden || reducir.matches || $('.al-viento')) return;
      const s = secciones.find(el => el.classList.contains('visible') && !el.matches('.a-vela,.a-abrazo,.k-rosa') &&
        el.getBoundingClientRect().bottom > innerHeight*.55);
      if (s) caer(s, lento ? 'girasol' : 1 + Math.floor(Math.random()*2), true);
    }, lento ? 41000 : 18600);
    limpiezas.push(() => clearInterval(brisa));
  }

  function caer(el, tipo, margen = false) {
    if (reducir.matches || !el.animate) return;
    const p = new Image(), lado = Math.random() < .5 ? 1 : -1;
    p.alt = ''; p.className = 'petalo'; p.src = 'assets/arte/petalo-' + tipo + '.webp';
    if (margen) {
      p.classList.add('al-viento'); p.style.left = lado > 0 ? '0' : '96%';
      p.style.top = Math.max(0, -el.getBoundingClientRect().top) + 'px';
      p.style.width = '24px';
    }
    el.append(p);
    const dx = lado * (margen ? 12 : el.clientWidth * .31), dy = margen ? innerHeight*.74 : el.clientHeight*.65;
    const a = animar(p, [
      {opacity:0,transform:'translate(0,-12px) rotate(0deg)'},
      {opacity:.9,transform:'translate('+dx+'px,8px) rotate(60deg)',offset:.23},
      {opacity:.86,transform:'translate('+dx*.6+'px,'+dy*.55+'px) rotate(153deg) scaleX(.55)',offset:.68},
      {opacity:0,transform:'translate('+dx*1.2+'px,'+dy+'px) rotate(236deg)'}
    ], margen ? 9300 : 2550, 0, 'linear');
    if (a) a.finished.then(() => p.remove(), () => p.remove()); else p.remove();
  }

  /* ---- lo que salta del sobre junto con el dibujo ---- */
  function chispas(carta) {
    if (reducir.matches || !document.body.animate || $$('.chispa', carta).length > 24) return;
    const tipo = $('.sorpresa', carta).classList[1], colores = ['#c8323b', '#e3b04b', '#3f7a4c', '#3c6fa3', '#d9788b'];
    const caja = $('.sorpresa', carta), x0 = caja.offsetLeft + caja.offsetWidth / 2, y0 = caja.offsetTop + caja.offsetHeight * .7;
    for (let i = 0; i < 16; i++) {
      const c = document.createElement('span'), lado = i % 2 ? 1 : -1, ancho = 9 + Math.random() * 13;
      c.className = 'chispa ' + tipo; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + ancho + 'px;height:' + ancho + 'px;--c:' + colores[i % 5];
      $('.nota', carta).append(c);
      const x = lado * (30 + Math.random() * 135), y = -(90 + Math.random() * 150), g = lado * (80 + Math.random() * 220);
      const a = animar(c, [
        { transform: 'translate(0,0) rotate(0deg) scale(.3)', opacity: 0, easing: 'cubic-bezier(.15,.7,.4,1)' },
        { opacity: 1, offset: .12 },
        { transform: `translate(${x * .8}px,${y}px) rotate(${g * .5}deg) scale(1)`, opacity: 1, offset: .38, easing: 'cubic-bezier(.45,.05,.7,.6)' },
        { transform: `translate(${x * 1.15}px,${y + 210}px) rotate(${g * 1.4}deg) scale(.9)`, opacity: 0 }
      ], 2600 + Math.random() * 1500, i * 28, 'linear');
      const quitar = () => c.remove();
      if (a) a.finished.then(quitar, quitar); else quitar();
    }
  }

  function album() {
    const cartas = $$('.sobrecito', interior);
    for (const carta of cartas) {
      const b = $('.frente', carta), nota = $('.nota', carta), sorpresa = $('.sorpresa', carta);
      let espera = 0;
      sorpresa.addEventListener('click', () => {
        animar($('img', sorpresa), [{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.04)' }, { transform: 'rotate(3deg) scale(1.05)' }, { transform: 'none' }], 900, 0, 'ease-in-out');
        chispas(carta);
      });
      limpiezas.push(() => clearTimeout(espera));
      b.addEventListener('click', () => {
        const abrir = nota.hidden;
        const antes = cartas.map(c => $('.frente', c).getBoundingClientRect().top);
        b.setAttribute('aria-expanded', abrir);
        nota.hidden = !abrir;
        carta.classList.toggle('abierto', abrir);
        clearTimeout(espera);
        if (abrir) espera = setTimeout(() => chispas(carta), 1750);
        const despues = cartas.map(c => $('.frente', c).getBoundingClientRect().top);
        const ajustar = abrir && carta.getBoundingClientRect().bottom > innerHeight - 10;
        if (ajustar) carta.scrollIntoView({block:'center',behavior:reducir.matches ? 'auto' : 'smooth'});
        cartas.forEach((c,i) => {
          const dy = antes[i] - despues[i];
          if (dy) animar(c,[{transform:'translateY('+dy+'px)'},{transform:'none'}], abrir ? 960 : 440);
        });
      });
    }
    const rosa = $('.rosa', interior), etapas = $$('.p',rosa);
    const frases = $$('.mensaje-rosa .t', interior);
    let n = 0;
    rosa.addEventListener('click', () => {
      if (n >= frases.length) return;
      frases[n].hidden = false;
      rosa.dataset.n = ++n;
      etapas.forEach((el,i) => {
        el.classList.toggle('actual',i === n-1);
        el.classList.toggle('pasada',i < n-1);
      });
      if (n === frases.length) rosa.setAttribute('aria-disabled','true');
      const mensaje = rosa.nextElementSibling;
      if (mensaje.getBoundingClientRect().bottom > innerHeight && rosa.offsetHeight + mensaje.offsetHeight < innerHeight)
        mensaje.scrollIntoView({block:'nearest',behavior:reducir.matches ? 'auto' : 'smooth'});
      rasgar(mensaje, 5);
      caer(rosa, 2 - n % 2);
    });
  }

  /* ---- fotos en el tendedero: se arrastran y se mecen con el movimiento ---- */
  function tendedero() {
    const t = $('.tendedero', interior), lista = $('ul', t);
    const originales = $$('.colgada', t), total = originales.length;
    const barra = $('.flechas', interior), [atras, adelante] = $$('.flecha', barra);
    if (!total) return;
    t.setAttribute('aria-roledescription', 'carrusel');
    const icono = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
    atras.innerHTML = icono('M15 5 8 12l7 7');
    adelante.innerHTML = icono('M9 5l7 7-7 7');
    const puntos = document.createElement('span'), aviso = document.createElement('span');
    puntos.className = 'puntos';
    aviso.className = 'lector';
    aviso.setAttribute('aria-live','polite');
    atras.after(puntos, aviso);
    const indice = i => (i % total + total) % total;
    let elegido = total, viaje = null, arrastre = null, frame = 0, reposo = 0, prev = 0;
    let centros = [], ultimo = -1, tocado = null;
    const botones = originales.map((li,i) => {
      const img = $('img',li);
      li.style.setProperty('--proporcion', Number(img.getAttribute('width')) / Number(img.getAttribute('height')));
      li.dataset.n = i;
      const b = document.createElement('button');
      b.setAttribute('aria-label','Ver foto ' + (i+1) + ' de ' + total);
      b.addEventListener('click', () => ir(cercanoA(i)));
      puntos.append(b);
      return b;
    });
    // Las copias laterales permiten cruzar de la última foto a la primera sin un salto visible.
    function copia(li) {
      const clon = li.cloneNode(true);
      clon.setAttribute('aria-hidden', 'true');
      $('img',clon).removeAttribute('data-foto');
      return clon;
    }
    lista.prepend(...originales.map(copia));
    lista.append(...originales.map(copia));
    const fotos = $$('.colgada',t);
    fotos.forEach((li,i)=>{
      const ver = document.createElement('button');
      ver.className='ampliar';
      ver.tabIndex=-1;
      ver.setAttribute('aria-label','Ampliar foto ' + (indice(i)+1));
      ver.innerHTML=icono('M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6');
      $('.copia',li).append(ver);
      li.style.setProperty('--fase',(-indice(i)*1.31)+'s');
      li.style.setProperty('--inclinacion',i%2?'2.5deg':'-2.5deg');
    });
    function cercanoA(i) {
      const base = viaje?.i ?? elegido;
      return [i,i+total,i+2*total].reduce((a,b)=>Math.abs(a-base)<=Math.abs(b-base)?a:b);
    }
    function seleccionar(i) {
      elegido=i;
      if(ultimo===i)return;
      fotos[ultimo]?.classList.remove('foto-central');
      fotos[i].classList.add('foto-central');
      ajustarAltura();
      ultimo=i;
      botones.forEach((b,j)=>b.setAttribute('aria-current',String(indice(i)===j)));
      const activa=originales[indice(i)];
      aviso.textContent='Foto '+(indice(i)+1)+' de '+total+'. '+$('figcaption',activa).textContent;
    }
    function cercana() {
      const x=t.scrollLeft;
      return centros.reduce((m,v,i)=>Math.abs(v-x)<Math.abs(centros[m]-x)?i:m,0);
    }
    function ajustar() {
      if(arrastre || viaje || !centros.length)return;
      const i=cercana(), j=total+indice(i);
      if(i!==j && Math.abs(centros[i]-t.scrollLeft)<3) {
        t.scrollLeft=centros[j];
        prev=t.scrollLeft;
        seleccionar(j);
      } else seleccionar(i);
      t.style.setProperty('--viento','0deg');
    }
    function cancelar() {
      cancelAnimationFrame(frame);viaje=null;
      t.classList.remove('viajando');
    }
    function ajustarAltura() {
      const figura=fotos[elegido].querySelector('figure');
      t.style.setProperty('--alto-foto', (figura.offsetHeight+94)+'px');
    }
    function medir() {
      const i=total+indice(viaje?.i??elegido);
      cancelar();
      const mitad=t.clientWidth/2;
      centros=fotos.map(li=>li.offsetLeft+li.offsetWidth/2-mitad);
      t.scrollLeft=centros[i];prev=t.scrollLeft;seleccionar(i);ajustarAltura();
    }
    function ir(i) {
      cancelar();
      clearTimeout(reposo);
      if(i<0 || i>=fotos.length) i=total+indice(i);
      // Reubicar las copias extremas antes de que el desplazamiento alcance un borde.
      if(i<3 || i>=total*3-3){
        const salto=i<3?total:-total;
        t.scrollLeft+=centros[i+salto]-centros[i];i+=salto;prev=t.scrollLeft;
      }
      const x=t.scrollLeft, tramo=centros[i]-x;
      if(reducir.matches || Math.abs(tramo)<2){
        t.scrollLeft=centros[i];seleccionar(i);ajustar();return;
      }
      viaje={i};t.classList.add('viajando');
      const inicio=performance.now(), duracion=Math.min(620,315+Math.abs(tramo)*.34);
      function animar(ms){
        const u=Math.min(1,Math.max(0,(ms-inicio)/duracion));
        t.scrollLeft=x+tramo*(1-(1-u)**3*(1+1.8*u));
        if(u<1)frame=requestAnimationFrame(animar);
        else {cancelar();seleccionar(i);ajustar()}
      }
      frame=requestAnimationFrame(animar);
    }
    function avanzar(d){ir((viaje?.i??elegido)+d)}
    atras.onclick=()=>avanzar(-1);adelante.onclick=()=>avanzar(1);
    t.addEventListener('scroll',()=>{
      if(!centros.length)return;
      seleccionar(cercana());
      if(!reducir.matches){
        const v=Math.max(-3,Math.min(3,(t.scrollLeft-prev)*.07));
        t.style.setProperty('--viento',v+'deg');
      }
      prev=t.scrollLeft;
      clearTimeout(reposo);reposo=setTimeout(ajustar,140);
    },{passive:true});
    t.addEventListener('wheel',e=>{if(e.deltaX)cancelar()},{passive:true});
    t.addEventListener('pointerdown',e=>{
      if(e.button)return;
      cancelar();tocado=null;
      if(e.pointerType!=='mouse')return;
      arrastre={x:e.clientX,s:t.scrollLeft,i:elegido,id:e.pointerId};
      e.preventDefault();
    });
    t.addEventListener('pointermove',e=>{
      if(!arrastre || arrastre.id!==e.pointerId)return;
      const dx=arrastre.x-e.clientX;
      if(!arrastre.movido && Math.abs(dx)<5)return;
      if(!arrastre.movido){
        arrastre.movido=true;t.setPointerCapture(e.pointerId);t.classList.add('asido');
      }
      t.scrollLeft=arrastre.s+dx;
    });
    function soltar(e){
      if(!arrastre || arrastre.id!==e.pointerId)return;
      const a=arrastre;arrastre=null;
      if(!a.movido)return;
      tocado=true;
      const dx=a.x-e.clientX;
      let i=cercana();
      if(i===a.i && Math.abs(dx)>45)i+=Math.sign(dx);
      ir(i);t.classList.remove('asido');
    }
    for(const evento of ['pointerup','pointercancel','lostpointercapture'])t.addEventListener(evento,soltar);
    t.addEventListener('pointerleave',e=>{if(arrastre&&!arrastre.movido)arrastre=null});
    t.addEventListener('click',e=>{
      if(tocado && e.detail){tocado=null;return}
      const li=e.target.closest('.colgada');
      if(!li||!e.target.closest('.copia'))return;
      const i=fotos.indexOf(li);
      if(i===elegido)abrir();else ir(i);
    });
    const visor=document.createElement('dialog');
    visor.className='visor-fotos';
    visor.setAttribute('aria-label','Fotos de Nosotros');
    visor.innerHTML='<button class="cerrar-foto" aria-label="Cerrar" autofocus>'+icono('M5 5l14 14M19 5 5 19')+'</button><figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><div class="flechas"></div>';
    const izq=atras.cloneNode(true),der=adelante.cloneNode(true),numero=document.createElement('span');
    $('.flechas',visor).append(izq,numero,der);
    interior.append(visor);
    let vista=0;
    function mostrarFoto(i) {
      vista=indice(i);
      const original=originales[vista],img=$('img',original);
      const ampliada=$('img',visor);
      ampliada.src=img.src;ampliada.alt=img.alt;
      $('figcaption',visor).textContent=$('figcaption',original).textContent;
      numero.textContent=(vista+1)+' / '+total;
      animar(ampliada,[{opacity:.5,scale:.985},{}],230);
    }
    function abrir(){
      cancelar();mostrarFoto(elegido);visor.showModal();
    }
    izq.onclick=()=>mostrarFoto(vista-1);der.onclick=()=>mostrarFoto(vista+1);
    $('.cerrar-foto',visor).onclick=()=>visor.close();
    visor.onclick=e=>{if(e.target===visor)visor.close()};
    visor.addEventListener('close',()=>{
      if(!visor.isConnected)return;
      elegido=total+vista;medir();t.focus({preventScroll:true});
    });
    let dedo;
    visor.addEventListener('touchstart',e=>{dedo=e.touches.length===1?e.touches[0]:null},{passive:true});
    visor.addEventListener('touchend',e=>{
      if(!dedo)return;
      const dx=dedo.clientX-e.changedTouches[0].clientX,dy=dedo.clientY-e.changedTouches[0].clientY;
      if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4)mostrarFoto(vista+Math.sign(dx));
      dedo=null;
    },{passive:true});
    function teclas(e) {
      const d={ArrowLeft:-1,ArrowRight:1}[e.key];
      if(d){e.preventDefault();if(visor.open)mostrarFoto(vista+d);else avanzar(d)}
      if(!visor.open && (e.key==='Enter'||e.key===' ')){e.preventDefault();abrir()}
      if(e.key==='Home'||e.key==='End'){
        e.preventDefault();const j=e.key==='Home'?0:total-1;
        if(visor.open)mostrarFoto(j);else ir(cercanoA(j));
      }
    }
    t.addEventListener('keydown',teclas);visor.addEventListener('keydown',teclas);
    medir();
    const talla=window.ResizeObserver && new ResizeObserver(medir);
    talla?.observe(lista);
    limpiezas.push(()=>{cancelar();clearTimeout(reposo);talla?.disconnect();visor.remove()});
  }

  function pausa() {
    const z = $('.a-pausa', interior), lineas = $$('.linea', z), lucero = $('.lucero', z);
    const pintar = () => {
      const r = z.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight * .45 - r.top) / (r.height - innerHeight * .55)));
      const fijo = reducir.matches;
      lineas.forEach((l, i) => {
        const v = fijo ? 1 : Math.max(0, Math.min(1, p * 5.4 - i * 1.15));
        l.style.opacity = v; l.style.translate = '0 ' + (1 - v) * 22 + 'px'; l.style.filter = v < 1 ? 'blur(' + (1 - v) * 5 + 'px)' : '';
      });
      lucero.style.opacity = fijo ? 1 : .25 + p * .75; lucero.style.scale = fijo ? 1 : .6 + p * .5;
    };
    pintar(); addEventListener('scroll', pintar, { passive: true }); addEventListener('resize', pintar); reducir.addEventListener('change', pintar);
    limpiezas.push(() => { removeEventListener('scroll', pintar); removeEventListener('resize', pintar); reducir.removeEventListener('change', pintar); });
  }

  /* ---- entradas propias de estas fotos ---- */
  function entradas() {
    const fotos = $$('[data-entra]', interior);
    if (reducir.matches || !window.IntersectionObserver || !document.body.animate) return;
    fotos.forEach(f => f.classList.add('por-entrar'));
    const curva = 'cubic-bezier(.2,.7,.2,1)';
    const ver = new IntersectionObserver(es => es.forEach(({ target: f, isIntersecting }) => {
      if (!isIntersecting) return;
      ver.unobserve(f); f.classList.remove('por-entrar');
      const tipo = f.dataset.entra;
      if (tipo === 'revelar') {
        animar(f, [{ opacity: 0, translate: '0 40px', scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }], 2200, 0, curva);
        animar($('img', f), [{ filter: 'sepia(1) brightness(2.4) blur(12px)', opacity: .15 }, { filter: 'sepia(.8) brightness(1.4) blur(4px)', opacity: .8, offset: .5 }, { filter: 'none', opacity: 1 }], 4200, 300, 'ease-out');
      } else if (tipo === 'juntar') {
        const img = $('[data-foto]', f), otra = img.cloneNode(), marco = img.parentElement;
        otra.alt = ''; otra.className = 'mitad-foto'; img.after(otra);
        img.style.clipPath = 'inset(0 50% 0 0)'; otra.style.clipPath = 'inset(0 0 0 50%)';
        animar(f, [{ opacity: 0 }, { opacity: 1 }], 900);
        animar(img, [{ transform: 'translateX(-22%)' }, { transform: 'none' }], 2400, 0, curva);
        const a = animar(otra, [{ transform: 'translateX(22%)' }, { transform: 'none' }], 2400, 0, curva);
        const fin = () => { img.style.clipPath = ''; otra.remove(); };
        if (a) a.finished.then(fin, fin); else fin();
        $$('.tapa1,.tapa2', f).forEach((t, i) => animar(t, [{ translate: (i ? .22 : -.22) * marco.clientWidth + 'px 0' }, { translate: '0 0' }], 2400, 0, curva));
      } else {
        const l = tipo === 'izquierda' ? -1 : 1;
        animar(f, [{ opacity: 0, translate: l * 70 + 'px -50px', rotate: l * 13 + 'deg', scale: 1.12 }, { opacity: 1, offset: .5 }, { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }], 1900, l > 0 ? 350 : 0, curva);
      }
    }), { threshold: .22 });
    fotos.forEach(f => ver.observe(f));
    const mostrarTodo = () => { if (reducir.matches) fotos.forEach(f => f.classList.remove('por-entrar')); };
    reducir.addEventListener('change', mostrarTodo);
    limpiezas.push(() => { ver.disconnect(); reducir.removeEventListener('change', mostrarTodo); });
  }

  let yaEncendida = false;
  function vela() {
    const boton = $('.encender', interior), zona = $('.a-vela', interior);
    function encender() {
      zona.classList.add('encendida'); document.body.classList.add('con-luz');
      boton.setAttribute('aria-label', boton.dataset.encendida); boton.setAttribute('aria-disabled', 'true');
      if (document.activeElement === boton) $('.versos', zona).focus({preventScroll:true});
      yaEncendida = true;
    }
    boton.addEventListener('click', encender, {once:true});
    if (yaEncendida) encender();
  }
})();
