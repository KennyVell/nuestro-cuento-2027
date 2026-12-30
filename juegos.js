// 🎮 Los juegos del cuento: el vuelo de los pétalos, la isla de los cinco reinos y la burrita rumbo a Entrerríos.
// En ninguno se pierde. Todo se dibuja con mundo3d.js y los muñequitos de characters.js.
window.Juegos = (() => {
  const M = window.Mundo, { rgb, mezcla, mezclaCol, limitar, suave, azar, ruido, nudos, pose } = M;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sonar = (n, ...a) => { try { window.Sound && Sound[n] && Sound[n](...a); } catch (_) { /* sin sonido */ } };
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T2 = Math.PI * 2;

  // ---------- Láminas que comparten los juegos ----------
  const luzPinta = (r, g2, b) => (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, `rgba(${r},${g2},${b},1)`); q.addColorStop(.25, `rgba(${r},${g2},${b},.45)`); q.addColorStop(1, `rgba(${r},${g2},${b},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); };
  const florPinta = (petalo, centro) => (g, w, h) => {
    g.translate(w / 2, h / 2); const r = w * .27;
    for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * T2 / 5); g.fillStyle = petalo; g.beginPath(); g.ellipse(0, -r * .95, r * .72, r * .85, 0, 0, T2); g.fill(); g.fillStyle = '#ffffff55'; g.beginPath(); g.ellipse(-r * .15, -r * 1.2, r * .2, r * .32, .2, 0, T2); g.fill(); g.restore(); }
    g.fillStyle = centro; g.beginPath(); g.arc(0, 0, r * .52, 0, T2); g.fill();
  };
  const mataPinta = (petalo, centro) => (g, w, h) => {            // matica con flores, para el pasto
    g.lineCap = 'round'; g.lineWidth = w * .035;
    [[.5, .3], [.26, .46], [.75, .44], [.4, .62], [.64, .66]].forEach(([x, y], k) => {
      g.strokeStyle = k % 2 ? '#5f9a72' : '#76b07e'; g.beginPath(); g.moveTo(w * .5, h); g.quadraticCurveTo(w * (.5 + (x - .5) * .4), h * .75, w * x, h * y); g.stroke();
    });
    g.fillStyle = '#76b07e'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w * (.5 + s * .17), h * .84, w * .15, h * .055, -s * .6, 0, T2); g.fill(); }
    [[.5, .3, 1], [.26, .46, .8], [.75, .44, .85]].forEach(([x, y, k]) => { g.save(); g.translate(w * x - w * .2 * k, h * y - w * .2 * k); florPinta(petalo, centro)(g, w * .4 * k, w * .4 * k); g.restore(); });
  };
  const pastoPinta = c => (g, w, h) => { g.lineCap = 'round'; for (let k = 0; k < 9; k++) { const x = w * (.12 + k * .095); g.strokeStyle = c[k % c.length]; g.lineWidth = w * .05; g.beginPath(); g.moveTo(w * .5 + (x - w * .5) * .5, h); g.quadraticCurveTo(x, h * .6, x + (x - w * .5) * .35, h * (.12 + (k * 37 % 10) / 28)); g.stroke(); } };
  const BASE = () => ({
    luz: { w: 128, h: 128, pinta: luzPinta(255, 226, 150) }, luzRosa: { w: 128, h: 128, pinta: luzPinta(255, 170, 190) },
    sombra: { w: 128, h: 128, pinta: (g, w, h) => { const q = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); q.addColorStop(0, 'rgba(48,34,84,.5)'); q.addColorStop(.6, 'rgba(48,34,84,.28)'); q.addColorStop(1, 'rgba(48,34,84,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } },
    rayo: { w: 64, h: 256, pinta: (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,226,160,.85)'); q.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = q; const l = g.createLinearGradient(0, 0, w, 0); g.fillRect(0, 0, w, h); l.addColorStop(0, 'rgba(0,0,0,1)'); l.addColorStop(.5, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = l; g.fillRect(0, 0, w, h); } },
    florRosa: { w: 96, h: 96, pinta: florPinta('#f6a9bd', '#f5c96a') }, florBlanca: { w: 96, h: 96, pinta: florPinta('#fff6ea', '#f5bf62') }, florOro: { w: 96, h: 96, pinta: florPinta('#f8d678', '#d9953a') },
    mataRosa: { w: 128, h: 128, pinta: mataPinta('#f19db4', '#f5c96a') }, mataBlanca: { w: 128, h: 128, pinta: mataPinta('#fff6ea', '#f5bf62') }, mataLila: { w: 128, h: 128, pinta: mataPinta('#b8a5e2', '#fff0c4') }, mataOro: { w: 128, h: 128, pinta: mataPinta('#f8cf66', '#c9793a') },
    onda: { w: 128, h: 32, pinta: (g, w, h) => { g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(w / 2, h / 2, w * .44, h * .2, 0, 0, T2); g.fill(); } },
    pasto: { w: 128, h: 96, pinta: pastoPinta(['#7fb87f', '#94c786', '#6aa776']) },
    corazon: { w: 128, h: 128, svg: Arte.dibujito('corazon') }, estrella: { w: 128, h: 128, svg: Arte.dibujito('estrella') }
  });

  // ---------- La pantalla de juego (a página completa) ----------
  function pantalla({ clase, nombre, titulo, texto, manos, empezar }) {
    const d = document.createElement('div'), antes = document.activeElement;
    d.className = 'juego ' + clase; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', nombre); d.tabIndex = -1;
    d.innerHTML = `<canvas></canvas><div class="ju-velo"></div>
      <div class="ju-alto"><button class="redondo ju-salir" aria-label="Salir del juego"><svg class="trazo" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="ju-meta" hidden></div></div>
      <div class="ju-globo" aria-live="polite"></div>
      <div class="ju-voz" aria-live="polite" hidden></div>
      <div class="ju-cartel"><p class="ju-cap">${esc(nombre)}</p><h2>${esc(titulo)}</h2><span class="ju-linea" aria-hidden="true"></span><p>${esc(texto)}</p>
        <ul class="ju-manos">${manos.map(([i, t]) => `<li>${i}<span>${esc(t)}</span></li>`).join('')}</ul><button class="btn gold" data-ju="empezar" disabled>Preparando…</button></div>`;
    document.body.append(d); d.focus({ preventScroll: true }); setTimeout(() => { if (J.vivo) document.body.classList.add('en-juego'); }, 520);
    const q = s => d.querySelector(s), J = { el: d, canvas: q('canvas'), meta: q('.ju-meta'), cartel: q('.ju-cartel'), vivo: true, alCerrar: [] };
    J.cerrar = () => {
      if (!J.vivo) return; J.vivo = false; document.body.classList.remove('en-juego'); document.removeEventListener('keydown', tecla, true);
      d.classList.add('sale'); setTimeout(() => { J.alCerrar.forEach(f => f()); d.remove(); antes && antes.focus && antes.focus({ preventScroll: true }); }, 380);
    };
    const tecla = e => {
      if (e.key === 'Escape') { e.preventDefault(); if (!(J.alEscape && J.alEscape())) J.cerrar(); }
      if (e.key === 'Tab') {                                        // el foco se queda dentro del juego
        const f = [...d.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent); if (!f.length) return;
        const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener('keydown', tecla, true);
    q('.ju-salir').onclick = J.cerrar;
    J.lista = () => { const b = q('[data-ju="empezar"]'); if (!b) return; b.disabled = false; b.textContent = empezar; b.focus({ preventScroll: true }); d.classList.add('lista'); b.onclick = () => { J.cartel.classList.add('sale'); J.meta.hidden = false; setTimeout(() => { J.cartel.hidden = true; }, 420); d.focus({ preventScroll: true }); J.alEmpezar(); }; };
    J.falla = () => { J.cartel.hidden = false; J.cartel.innerHTML = '<h2>Este juego no abrió</h2><p>El dispositivo no pudo dibujar el escenario. El cuento sigue completo sin él.</p><button class="btn gold">Volver al cuento</button>'; J.cartel.querySelector('button').onclick = J.cerrar; };
    let tv, tg;
    J.voz = (t, s, ms = 4600) => { const v = q('.ju-voz'); clearTimeout(tv); v.hidden = false; v.innerHTML = (t ? `<b>${esc(t)}</b>` : '') + `<p>${esc(s)}</p>`; v.classList.remove('entra'); void v.offsetWidth; v.classList.add('entra'); tv = setTimeout(() => { v.hidden = true; }, ms); };
    J.globo = (s, ms = 1500) => { const v = q('.ju-globo'); clearTimeout(tg); v.innerHTML = `<span>${esc(s)}</span>`; tg = setTimeout(() => { v.textContent = ''; }, ms); };
    J.final = (t, lineas, botones) => {
      q('.ju-voz').hidden = true; J.meta.hidden = true;
      const c = J.cartel; c.hidden = false; c.className = 'ju-cartel ju-fin';
      c.innerHTML = `<h2>${esc(t)}</h2><span class="ju-linea" aria-hidden="true"></span>${lineas.map(l => `<p>${esc(l)}</p>`).join('')}<div class="modal-b">${botones.map(([n, , o], i) => `<button class="btn ${o ? 'gold' : 'ghost'}" data-b="${i}">${esc(n)}</button>`).join('')}</div>`;
      botones.forEach(([, f], i) => { c.querySelector(`[data-b="${i}"]`).onclick = f; }); c.querySelector('.gold').focus({ preventScroll: true });
    };
    // cuánto tapa la tarjeta del final, para que la escena se acomode encima
    let tapa = 0;
    J.tapado = dt => { const c = J.cartel, meta = c.classList.contains('ju-fin') ? Math.min(.66, (innerHeight - c.offsetTop) / innerHeight - .04) : 0; return tapa = mezcla(tapa, meta, 1 - Math.exp(-dt * 1.8)); };
    // dedo o mouse: entrega cuánto se movió; un toque corto cuenta como toque
    J.dedo = ({ mover, toque, soltar }) => {
      let p = null; const c = J.canvas;
      c.addEventListener('pointerdown', e => { if (p) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; try { c.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } });
      c.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id) return; mover && mover(e.clientX - p.x, e.clientY - p.y, e.clientX - p.x0, e.clientY - p.y0); p.x = e.clientX; p.y = e.clientY; });
      const fin = e => { if (!p || e.pointerId !== p.id) return; const q = p; p = null; if (e.type === 'pointerup' && performance.now() - q.t < 260 && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 12) toque && toque(e); soltar && soltar(); };
      c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
    };
    const teclas = new Set(); J.teclas = teclas;
    d.addEventListener('keydown', e => { if (/^Arrow/.test(e.key) || e.key === ' ') { if (e.target.tagName !== 'BUTTON' || e.key !== ' ') e.preventDefault(); e.stopPropagation(); if (!e.repeat) J.alTecla && J.alTecla(e.key); teclas.add(e.key); } });
    d.addEventListener('keyup', e => teclas.delete(e.key));
    J.bucle = (R, paso) => {
      let antes = 0, raf = 0;
      const f = ahora => {
        if (!J.vivo && !d.isConnected) return;
        raf = requestAnimationFrame(f); const ms = Math.min(120, ahora - (antes || ahora)); antes = ahora;
        if (document.hidden) return;
        paso(Math.min(.05, ms / 1000)); if (ms > 1) R.ritmo(ms);
      };
      raf = requestAnimationFrame(f); J.alCerrar.push(() => { cancelAnimationFrame(raf); R.soltar(); });
      J.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (J.vivo) { cancelAnimationFrame(raf); J.falla(); } });
      if (/[?&]ensayo\b/.test(location.search)) window.__juego = { paso, J, R };
    };
    return J;
  }
  const I = {
    dedo: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M8 16h32M13 11l-5 5 5 5M35 11l5 5-5 5" fill="none" stroke="#c9a45e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="16" r="7" fill="#e7748c"/><circle cx="22" cy="14" r="2" fill="#fff" opacity=".6"/></svg>',
    arriba: '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M24 2v28M19 7l5-5 5 5M19 25l5 5 5-5" fill="none" stroke="#c9a45e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="16" r="7" fill="#e7748c"/><circle cx="22" cy="14" r="2" fill="#fff" opacity=".6"/></svg>',
    toque: '<svg viewBox="0 0 48 32" aria-hidden="true"><circle cx="24" cy="16" r="13" fill="none" stroke="#c9a45e" stroke-width="2" stroke-dasharray="4 4"/><circle cx="24" cy="16" r="7" fill="#e7748c"/><circle cx="22" cy="14" r="2" fill="#fff" opacity=".6"/></svg>'
  };

  // =====================================================================
  // 🌸 El vuelo de los pétalos
  // =====================================================================
  const RECUERDOS_VUELO = [0, 1, 2, 5, 6, 8, 11, 13];          // cuáles de los 15 recuerdos salen volando
  const PASO = 34, INICIO = 60, cx = z => Math.sin(z * .0105) * 22 + Math.sin(z * .027 + 1) * 6 - Math.sin(1) * 6;
  function alturaValle(x, z) {
    const d = Math.abs(x - cx(z)), l = suave(13, 72, d);
    return (ruido(x * .09, z * .09) - .3) * 1.1 * suave(2, 9, d) + l * l * (15 + 34 * nudos(x * .017 + 5, z * .017)) + l * 7 * nudos(x * .07, z * .07) - 1.3 * Math.exp(-((d / 2.7) ** 2)) - .25;
  }
  function colorCampo(x, z, y, d) {                             // potreros en retazos, como se ven las montañas de Antioquia
    const a = azar(Math.floor((x + z * .28 + ruido(x * .06, z * .06) * 9) / 10), Math.floor((z - x * .2 + ruido(z * .05, x * .07) * 9) / 12));
    const P = ['#a9d18a', '#8fc283', '#bcd68e', '#7db482', '#dcd287', '#96c98f']; let c = rgb(P[Math.floor(a * 6)]);
    c = mezclaCol(c, rgb('#659f86'), suave(8, 24, y)); c = mezclaCol(c, rgb('#8289bd'), suave(22, 46, y));
    c = mezclaCol(c, [c[0] * .9, c[1] * .93, c[2] * .95], ruido(x * .5, z * .5));
    return d === undefined ? c : d < 2.301 ? mezclaCol(rgb('#7cc6da'), rgb('#a5dfe2'), suave(.4, 2.2, d)) : d < 2.721 ? rgb('#fbf0d0') : c;
  }
  function mallaValle(largo) {
    const m = M.modelo(), xs = [], zs = [];
    for (let i = -24; i <= 24; i++) xs.push(Math.sign(i) * Math.pow(Math.abs(i) / 24, 1.5) * 118);
    for (const b of [2.3, 2.302, 2.72, 2.722]) xs.push(b, -b); xs.sort((a, b) => a - b);
    for (let z = 26; z > -largo - 210; z -= 4) zs.push(z);
    // la cuadrícula sigue la curva del río, para que el agua quede lisita
    const v = m.v, base = v.length, alt = (x, z) => alturaValle(x + cx(z), z), piso = M.piso(xs, zs, alt, cx); m.piso = piso;
    m.terreno(xs, zs, alt, (x, z, y) => colorCampo(x + cx(z), z, y, Math.abs(x)));
    for (let i = base; i < v.length; i += 10) v[i] += cx(v[i + 2]);
    for (let k = 0; k < 620; k++) {
      const z = 10 - azar(k, 1) * (largo + 170), lado = azar(k, 2) < .5 ? -1 : 1, off = 15 + Math.pow(azar(k, 3), 1.6) * 58, x = cx(z) + lado * off, t = azar(k, 4), s = 1 + azar(k, 5) * .9, y = piso.base(x, z, s * .24) - .06;
      if (azar(k, 6) < .34 && off < 38) { const c = t < .5 ? ['#f7cf5e', '#d99a3c'] : t < .8 ? ['#ee9db0', '#b9628a'] : ['#93c587', '#5c957c']; m.arbol(x, y, z, s * 1.05, c[0], c[1]); }
      else m.pino(x, y, z, s * 1.25, t);
    }
    for (let k = 0; k < 13; k++) { const z = -45 - k * largo / 12.5, lado = k % 2 ? 1 : -1, x = cx(z) + lado * (19 + azar(k, 9) * 9); m.finca(x, piso(x, z) - .15, z, -lado * 1.05, 1.5, k % 3 ? '#5f9a86' : '#d98a5a'); }
    return m;
  }
  async function vuelo({ recuerdos, final, flor, nombre, alTerminar }) {
    const J = pantalla({ clase: 'ju-vuelo', nombre: 'El vuelo de los pétalos', titulo: 'Lo que vivimos, al viento', texto: `Los recuerdos del primer libro se quedaron dormidos en el valle. Lleva los pétalos hasta sus flores para despertarlos, ${nombre}.`,
      manos: [[I.dedo, 'Arrastra el dedo para llevar el viento'], [I.toque, 'Toca la pantalla para una ráfaga']], empezar: 'Soltar los pétalos' });
    await new Promise(r => setTimeout(r, 60));
    let R; try { R = M.crear(J.canvas, { maxDpr: 1.75 }); } catch (e) { console.error(e); } if (!R) return J.falla();
    const cuales = RECUERDOS_VUELO.filter(i => recuerdos[i]), n = cuales.length, NUDOS = n * 3, FIN = INICIO + NUDOS * PASO;
    let suelo, piso, aroM, piezas;
    try {
      const valle = mallaValle(FIN); piso = valle.piso; suelo = R.malla(valle);
      const a = M.modelo().aro(3.1, .1, 40, '#6fa870'); { const b = M.modelo().aro(3.1, .07, 40, '#94c786').v; for (let k = 0; k < b.length; k += 10) { const g = Math.atan2(b[k + 1], b[k]) * 7; b[k] *= 1 + Math.sin(g) * .035; b[k + 1] *= 1 + Math.sin(g) * .035; b[k + 2] += Math.cos(g) * .14; } a.v.push(...b); }
      aroM = R.malla(a);
      piezas = BASE();
      cuales.forEach((r, k) => { const svg = Arte.recuerdo(r); piezas['foto' + k] = { w: 384, h: 292, svg, pinta: (g, w, h, img) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#fbeed2'); q.addColorStop(1, '#f0d9ae'); g.fillStyle = q; g.fillRect(16, 16, w - 32, h - 32); g.strokeStyle = '#c9a45e'; g.lineWidth = 2; g.strokeRect(16, 16, w - 32, h - 32); g.drawImage(img, 32, 26, w - 64, (w - 64) * 66 / 96); } }; });
      R.textura(await M.laminas(piezas));
    } catch (e) { console.error(e); return J.falla(); }
    if (!J.vivo) return;

    // Los nudos del camino: dos aros y una flor, una y otra vez. Entre ellos, lucecitas que guían.
    const nudo = k => { const f = k % 3 === 2; return { flor: f, ox: (azar(k, 21) - .5) * (f ? 12 : 17), oy: f ? 2.1 : 5 + azar(k, 22) * 6.5, z: -INICIO - k * PASO }; };
    const camino = Array.from({ length: NUDOS }, (_, k) => nudo(k));
    camino.forEach(c => { if (c.flor && Math.abs(c.ox) < 3.6) c.ox = c.ox < 0 ? -4.2 : 4.2; });
    const guia = z => { const k = (-z - INICIO) / PASO, a = camino[limitar(Math.floor(k), 0, NUDOS - 1)], b = camino[limitar(Math.floor(k) + 1, 0, NUDOS - 1)], t = suave(0, 1, limitar(k - Math.floor(k), 0, 1)); return k < 0 ? [mezcla(0, camino[0].ox, suave(-1.6, 0, k)), mezcla(5, camino[0].oy, suave(-1.6, 0, k))] : [mezcla(a.ox, b.ox, t), mezcla(a.oy, b.oy, t)]; };
    const aros = [], flores = [], luces = [], matas = [];
    camino.forEach((c, k) => { const x = cx(c.z) + c.ox; if (c.flor) flores.push({ x, z: c.z, y: piso(x, c.z), i: flores.length, t: -1, r: azar(k, 5) * 6 }); else aros.push({ x, y: c.oy, z: c.z, t: -1 }); });
    for (let z = -26; z > -FIN + 8; z -= 5.6) { if (camino.some(c => Math.abs(c.z - z) < 4.5)) continue; const [ox, oy] = guia(z); luces.push({ x: cx(z) + ox, y: oy, z, t: -1 }); }
    for (let k = 0; k < 1500; k++) { const z = 12 - azar(k, 31) * (FIN + 70), l = azar(k, 32) < .5 ? -1 : 1, d = 2.9 + Math.pow(azar(k, 33), 1.4) * 17, x = cx(z) + l * d; matas.push({ x, y: piso(x, z) - .08, z, s: .7 + azar(k, 34) * .8, n: ['mataRosa', 'mataBlanca', 'mataOro', 'mataLila', 'pasto', 'pasto', 'pasto'][Math.floor(azar(k, 35) * 7)] }); }
    matas.sort((a, b) => b.z - a.z);

    const base = rgb(flor), colores = [base, mezclaCol(base, [1, 1, 1], .5), mezclaCol(base, rgb('#e7748c'), .4), rgb('#fff3dc'), rgb('#f8d678')];
    const TOPE = 430, pet = Array.from({ length: TOPE }, (_, k) => ({ lag: Math.pow(azar(k, 41), 1.3) * 9, r: .12 + azar(k, 42) * 1.25, a: azar(k, 43) * T2, v: 1.4 + azar(k, 44) * 2.4, g: [azar(k, 45) * 6, azar(k, 46) * 6, azar(k, 47) * 6], w: 1 + azar(k, 48) * 2.6, s: .25 + azar(k, 49) * .2, c: colores[[0, 0, 0, 1, 1, 2, 2, 3, 4][Math.floor(azar(k, 50) * 9)]], nace: 0 }));
    const aireP = Array.from({ length: 70 }, (_, k) => ({ x: azar(k, 61) * 44 - 22, y: azar(k, 62) * 17, z: azar(k, 63) * 60, g: azar(k, 64) * 6, c: colores[1 + k % 4], s: .12 + azar(k, 65) * .13 }));
    let cuantos = 110, estado = 'espera', t = 0, z = 0, ox = 0, oy = 5, dx = 0, dy = 5, rafaga = 0, lento = 1, seguido = 0, ultLuz = 0, foto = null, tFin = 1e9, mirX = 0, vel = 9, cogidas = 0, tocando = 0, avisos = {}, ventana = 0;
    const huella = Array.from({ length: 40 }, (_, k) => [0, 5, k * .5]);
    J.meta.innerHTML = `<span class="ju-flores" aria-label="Recuerdos despiertos">${flores.map(() => '<i></i>').join('')}</span>`;
    J.dedo({ mover(a, b) { if (estado !== 'vuela') return; const k = Math.min(R.W, R.H); dx = limitar(dx + a / k * 27, -11.5, 11.5); dy = limitar(dy - b / k * 23, 1.2, 15); tocando = .6; }, toque() { if (estado === 'vuela') soplar(); } });
    const soplar = () => { if (rafaga > .3) return; rafaga = 1.5; sonar('viento'); };
    J.alTecla = k => { if (k === ' ' && estado === 'vuela') soplar(); };
    J.alEmpezar = () => { estado = 'vuela'; sonar('viento'); J.globo('Sigue las lucecitas', 2600); };
    const estallar = (x, y, zz, c = 22) => { for (let k = 0; k < c; k++) chispas.push({ x, y, z: zz, vx: (Math.random() - .5) * 11, vy: Math.random() * 7, vz: (Math.random() - .5) * 8 - vel * .6, t: 0, g: Math.random() * 6, c: colores[k % 5] }); };
    let chispas = [];
    function despertar(f) {
      f.t = 0; const r = recuerdos[cuales[f.i]], viejo = cuantos; cuantos = Math.min(TOPE, cuantos + Math.ceil((TOPE - 110) / n)); for (let k = viejo; k < cuantos; k++) pet[k].nace = t;
      lento = .34; foto = { k: f.i, t: 0, x: f.x, y: f.y + 1.6, z: f.z, l: f.x > cx(z) + ox ? 1 : -1 };
      J.meta.querySelectorAll('i')[f.i].classList.add('on'); J.voz(r.titulo, r.texto, 4800); sonar('acorde'); estallar(f.x, f.y + 1.5, f.z, 34);
    }
    const A = M.AIRES;
    function aire(p) { return p < .42 ? M.entre(A.manana, A.dorada, suave(.12, .42, p)) : p < .7 ? M.entre(A.dorada, A.rosada, suave(.42, .7, p)) : M.entre(A.rosada, A.noche, suave(.74, .97, p)); }
    // La flor del pelo de Cata: cinco pétalos y un corazón dorado, hecha con los pétalos que juntó
    const formar = k => { if (k % 7 === 0) { const a = azar(k, 71) * T2, r = Math.sqrt(azar(k, 72)) * 1.55; return [Math.cos(a) * r, Math.sin(a) * r, .7, 1]; } const g = k % 5, w = azar(k, 73) * T2, q = Math.sqrt(azar(k, 74)), c = Math.PI / 2 + g * T2 / 5, l = 4.1 + Math.cos(w) * q * 2.9, m = Math.sin(w) * q * (2 + l * .13); return [Math.cos(c) * l - Math.sin(c) * m, Math.sin(c) * l + Math.cos(c) * m, (q - .5) * -.5, 0]; };

    function paso(dt) {
      t += dt; const p = limitar(-z / FIN, 0, 1); R.aire = aire(estado === 'final' ? 1 : p); R.curva = .0011;
      // --- mover ---
      if (estado === 'vuela') {
        const K = J.teclas; if (K.size) { dx = limitar(dx + ((K.has('ArrowRight') ? 1 : 0) - (K.has('ArrowLeft') ? 1 : 0)) * 17 * dt, -11.5, 11.5); dy = limitar(dy + ((K.has('ArrowUp') ? 1 : 0) - (K.has('ArrowDown') ? 1 : 0)) * 14 * dt, 1.2, 15); tocando = .6; }
        tocando -= dt; const prox = flores.find(f => f.t < 0 && f.z < z - 1);
        if (prox && z - prox.z < 26 && tocando < 0) { dx += limitar(prox.x - cx(prox.z) - dx, -1, 1) * 4.5 * dt; dy += limitar(prox.y + 2 - dy, -1, 1) * 3.6 * dt; }   // el viento ayuda un poquito
        else if (tocando < -1) { const [ga, gb] = guia(z - 6); dx += limitar(ga - dx, -1, 1) * 2.2 * dt; dy += limitar(gb - dy, -1, 1) * 1.8 * dt; }   // y si sueltan el dedo, vuelve de a poco al camino
        if (prox && z - prox.z < 34 && !avisos.flor) { avisos.flor = 1; J.globo('Baja hasta la flor dormida', 2400); }
      }
      rafaga = Math.max(0, rafaga - dt); lento = Math.min(1, lento + dt * (lento < .5 ? .16 : .5));
      const meta = estado === 'vuela' ? (13.5 + (rafaga > 0 ? 9 : 0)) * lento : estado === 'espera' ? 2.4 : 0; vel = mezcla(vel, meta, 1 - Math.exp(-dt * 3));
      if (estado === 'espera') { dx = Math.sin(t * .5) * 3; dy = 5 + Math.sin(t * .7); if (z < -16) z = -16, vel = 0; }
      z -= vel * dt; const s = 1 - Math.exp(-dt * 6.5); ox = mezcla(ox, dx, s); oy = mezcla(oy, dy, s);
      const x = cx(z) + ox, y = Math.max(oy, alturaValle(x, z) + 1);
      const h0 = huella[0]; if (Math.hypot(h0[0] - x, h0[1] - y, h0[2] - z) > .5) { huella.pop(); huella.unshift([x, y, z]); }
      // --- encuentros ---
      if (estado === 'vuela') {
        for (const l of luces) if (l.t < 0 && Math.abs(l.z - z) < 1.6 && Math.hypot(l.x - x, l.y - y) < 2.3) { l.t = 0; seguido = t - ultLuz < 1.3 ? seguido + 1 : 0; ultLuz = t; cogidas++; sonar('nota', seguido); }
        for (const a of aros) if (a.t < 0 && a.z > z - .4 && a.z < z + 2.5) { if (Math.hypot(a.x - x, a.y - y) < 3.5) { a.t = 0; rafaga = Math.max(rafaga, .9); estallar(a.x, a.y, a.z, 26); sonar('nota', 6 + aros.indexOf(a) % 6, true); if (!avisos.aro) { avisos.aro = 1; J.globo('¡Eso! Cada aro es un empujoncito de viento', 2200); } } else a.t = -.5; }
        for (const f of flores) if (f.t < 0 && z - f.z < 1.8 && z - f.z > -2.4 && Math.abs(f.x - x) < 6 && y - f.y < 7) despertar(f);
        if (z < -FIN - 14) { estado = 'final'; tFin = t; sonar('gift'); J.voz('', final, 6000); alTerminar && alTerminar(flores.filter(f => f.t >= 0).length); }
      }
      // --- cámara ---
      mirX = mezcla(mirX, dx - ox, 1 - Math.exp(-dt * 4)); const alto = R.H > R.W ? 1 : 0, u = estado === 'final' ? suave(0, 3.4, t - tFin) : 0;
      const zc = z + mezcla(12, 13.5, alto) - rafaga * .8, cam = [cx(z + 8) + ox * .72, mezcla(y * .78 + 3.4, 7, u), zc], mira = [cx(z - 14) + ox * .82 + mirX * .3, mezcla(y * .72 + 1.2, 12.6, u), z - 14];
      cam[1] = Math.max(cam[1], alturaValle(cam[0], cam[2]) + 1.6);
      R.inclina = J.tapado(dt); R.camara(cam, mira, mezcla(.92, 1.12, alto) + rafaga * .05, 330); R.cielo(t);
      // --- escenario ---
      const cosas = [[suelo]];
      for (const a of aros) if (a.z < z + 9 && a.z > z - 150) { if (a.t >= 0) a.t += dt; const g = a.t >= 0 ? 1 + a.t * 1.6 : 1; if (a.t < .55) cosas.push([aroM, pose(a.x, a.y, a.z, 0, g * (a.t >= 0 ? 1 - a.t * .3 : 1), t * .25)]); if (a.t < .55) { const e = g * (a.t >= 0 ? 1 - a.t * .3 : 1), al = (a.t < 0 ? 1 : 1 - a.t / .55) * suave(150, 120, z - a.z); for (let k = 0; k < 12; k++) { const w = k / 12 * T2 + t * .25; R.lamina(['florRosa', 'florBlanca', 'florOro'][k % 3], a.x + Math.cos(w) * 3.1 * e, a.y + Math.sin(w) * 3.1 * e, a.z + .16, [1.5, 1.1, 1.25][k % 3] * e, { modo: 2, giro: w * 2, alfa: al }); } R.lamina('luz', a.x, a.y, a.z, 9 * e, { modo: 2, luz: 1, alfa: .16 * al }); } }
      R.dibujar(cosas);
      while (ventana < matas.length && matas[ventana].z > z + 14) ventana++;
      for (let k = ventana, c = 0; k < matas.length && c < 520; k++, c++) { const m = matas[k]; if (m.z < z - 78) break; R.lamina(m.n, m.x, m.y, m.z, m.s * (m.n === 'pasto' ? .8 : 1.35), { giro: Math.sin(t * 1.7 + m.x) * .06, alfa: suave(78, 62, z - m.z) }); }
      for (let k = 0; k < 26; k++) { const zz = z + 6 - ((k * 3.1 + ((-z) % 3.1 + 3.1) % 3.1 * -1 + 80.6) % 80.6), id = Math.round(zz / 3.1 * 10), a = Math.max(0, Math.sin(t * 1.6 + id * 1.7)); R.lamina('onda', cx(zz) + (azar(id) - .5) * 3, alturaValle(cx(zz), zz) + .35, zz, .5, { modo: 1, ancho: 1.6, alfa: a * .75 }); }
      for (const l of luces) if (l.z < z + 8 && l.z > z - 75) { if (l.t >= 0) l.t += dt * 3.4; if (l.t < 1) { const k = l.t < 0 ? 1 : 1 + l.t, al = l.t < 0 ? 1 : 1 - l.t; R.lamina('luz', l.x, l.y, l.z, 1.9 * k, { modo: 2, luz: 1, alfa: .4 * al }); R.lamina('florOro', l.x, l.y + Math.sin(t * 2 + l.z) * .12, l.z, .62 * k, { modo: 2, giro: t * .8 + l.z, alfa: al }); } }
      for (const f of flores) if (f.z < z + 12 && f.z > z - 130) {
        if (f.t >= 0) f.t += dt; const ab = f.t < 0 ? .16 + Math.sin(t * 1.6 + f.r) * .03 : suave(0, 1.1, f.t), viva = f.t >= 0, c = viva ? mezclaCol(rgb('#8f84b8'), base, ab) : rgb('#9d92c4');
        R.lamina('sombra', f.x, f.y + .08, f.z, 5, { modo: 1 }); R.lamina('rayo', f.x, f.y, f.z, viva ? 16 : 13, { ancho: viva ? 4.4 : 2.6, luz: 1, alfa: (viva ? .34 : .3 + .1 * Math.sin(t * 2.4)) * suave(4, 14, z - f.z + 8) }); R.lamina('luz', f.x, f.y + 1.6, f.z, viva ? 7 : 4, { modo: 2, luz: 1, alfa: viva ? .4 : .32 });
        for (let k = 0; k < 6; k++) { R.petalo(f.x, f.y + 1, f.z, mezcla(.12, 1.12, ab), k * T2 / 6 + (viva ? f.t * .2 : 0), 0, 2.1, c, viva ? .8 : .3); if (k < 3) R.petalo(f.x, f.y + 1.05, f.z, mezcla(.05, .55, ab), k * T2 / 3 + .5, 0, 1.6, mezclaCol(c, [1, 1, 1], .4), viva ? .9 : .3); R.petalo(f.x, f.y - .1, f.z, 1.15, k * T2 / 6 + .5, 0, 1.7, rgb('#6fae7c')); }
        if (viva) R.lamina('luz', f.x, f.y + 1.8, f.z, 1.5, { modo: 2, luz: 1, alfa: .7 });
      }
      if (foto) { foto.t += dt; const e = suave(0, .9, foto.t), q = suave(4.7, 4, foto.t), la = alto ? 2.4 : 5.4; if (foto.t > 4.7) foto = null; else { const fx = mezcla(foto.x, cx(z - 9) + ox * .82 + foto.l * la, e), fy = mezcla(foto.y, y * .74 + (alto ? 6 : 4.4) + Math.sin(t * 1.5) * .16, e), fz = mezcla(foto.z, z - 8.5, e); R.lamina('luz', fx, fy, fz, 8, { modo: 2, luz: 1, alfa: q * .28 }); R.lamina('foto' + foto.k, fx, fy, fz, mezcla(.3, 3.3, e), { modo: 2, giro: Math.sin(t * 1.1) * .05 - foto.l * .05, alfa: q }); } }
      // --- pétalos ---
      const noche = R.aire.noche * .75;
      for (let k = 0; k < cuantos; k++) {
        const q = pet[k], i = Math.min(38, q.lag * 2), i0 = Math.floor(i), a = huella[i0], b = huella[i0 + 1], f = i - i0, nac = suave(0, 1.2, t - q.nace || 9), r = q.r * (.45 + q.lag * .13) * (rafaga > 0 ? .7 : 1), an = q.a + t * q.v;
        let X = mezcla(a[0], b[0], f) + Math.cos(an) * r, Y = mezcla(a[1], b[1], f) + Math.sin(an) * r * .8, Z = mezcla(a[2], b[2], f) + Math.sin(an * .7) * .4, g = [q.g[0] + t * q.w, q.g[1] + t * q.w * .7, q.g[2]], e = q.s * (q.nace ? nac : 1) * (1 - q.lag * .055), c = q.c, br = noche;
        if (u > 0 || estado === 'final') {
          const w = suave(.4 + azar(k, 80) * 1.7, 2.2 + azar(k, 80) * 2.3, t - tFin), F = formar(k), gi = Math.sin(t * .5) * .16, zf = z - 21; const fx = F[0] * Math.cos(gi), arco = Math.sin(w * Math.PI) * 4;
          X = mezcla(X, cx(z - 14) + ox * .82 + fx, w) + arco * Math.cos(k); Y = mezcla(Y, (alto ? 16.5 : 17.4) + F[1] * (1 + Math.sin(t * 1.3) * .02), w) + arco * .4 * Math.sin(k * 2.1); Z = mezcla(Z, zf + F[0] * Math.sin(gi) + F[2], w);
          const ap = Math.atan2(F[1], F[0]) - Math.PI / 2; g = [mezcla(g[0] % T2, Math.sin(t * 1.5 + k) * .3, w), mezcla(g[1] % T2, Math.sin(t + k * 2) * .35, w), mezcla(g[2], ap, w)]; e = mezcla(e, F[3] ? .72 : 1.2, w); if (F[3]) c = mezclaCol(c, rgb('#f5bf62'), w); else c = mezclaCol(c, colores[k % 3], w); br = mezcla(br, .9, w);
        }
        R.petalo(X, Y, Z, g[0], g[1], g[2], e, c, br);
      }
      if (estado === 'final') { R.lamina('luzRosa', cx(z - 14) + ox * .82, 17, z - 23, 30, { modo: 2, luz: 1, alfa: .3 * suave(1.5, 4, t - tFin) }); }
      else R.lamina('luz', x, y, z, 5 + rafaga * 1.5, { modo: 2, luz: 1, alfa: .16 + noche * .3 });
      R.lamina('sombra', x, alturaValle(x, z) + .12, z, 3.4, { modo: 1, alfa: suave(13, 2, y) });
      for (const q of aireP) { const zz = z - 42 + ((q.z + t * 2 - z) % 60 + 60) % 60, xx = cam[0] + q.x + Math.sin(t * .6 + q.g) * 1.4; R.petalo(xx, .8 + (q.y - t * .5 % 17 + 17) % 17, zz, q.g + t, q.g * 2 + t * .8, q.g, q.s, q.c, noche * .5); }
      chispas = chispas.filter(c => (c.t += dt) < 1.3); for (const c of chispas) { c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vy -= 7 * dt; c.vx *= .97; R.petalo(c.x, c.y, c.z, c.g + c.t * 6, c.g * 2 + c.t * 4, c.g, .36 * (1 - c.t / 1.3), c.c, .5); }
      R.terminar();
      if (estado === 'final' && !avisos.fin && t - tFin > 6.2) {
        avisos.fin = 1; const d = flores.filter(f => f.t >= 0).length;
        J.final('Y los pétalos volvieron a ser flor', [d === n ? `Despertaste los ${n} recuerdos del valle.` : `Despertaste ${d} de los ${n} recuerdos. Los demás siguen ahí, esperando otro vuelo.`, 'Ahora sí, en el álbum están todos.'], [['Ver el álbum', () => { J.cerrar(); const e = document.querySelector('#escritorio'); e && setTimeout(() => e.scrollIntoView({ behavior: 'smooth', block: 'center' }), 460); }, true], ['Volar otra vez', () => { J.cerrar(); setTimeout(() => vuelo({ recuerdos, final, flor, nombre, alTerminar }), 420); }]]);
      }
    }
    if (window.__juego) window.__juego = null;
    J.bucle(R, paso); if (window.__juego) Object.assign(window.__juego, { ver: () => ({ estado, z, x: cx(z) + ox, ox, oy, vel, cuantos, flores: flores.map(f => f.t >= 0), cogidas, FIN }), guiar() { const [a, b] = guia(z - 5); dx = a; dy = b; tocando = .5; } });
    J.lista();
  }

  // =====================================================================
  // 🏍️ La burrita rumbo a Entrerríos
  // =====================================================================
  const RUTA = 900, CARRIL = 2.7, loma = x => Math.sin(x * .021) * 2.3 + Math.sin(x * .049 + 2) * .9 - Math.sin(2) * .9;
  function alturaRuta(x, z) { const l = suave(7, 52, -z), f = suave(8, 20, z); return loma(x) + (Math.abs(z) < 5.2 ? 0 : (ruido(x * .16, z * .16) - .45) * .8 * suave(5.2, 9, Math.abs(z))) + l * l * (8 + 30 * nudos(x * .014 + 3, z * .02)) - f * 3.4; }
  function mallaRuta() {
    const m = M.modelo(), xs = [], zs = [24, 18, 13, 10, 7.5, 6];
    for (let x = -46; x < RUTA + 130; x += 4) xs.push(x); const zs2 = [-6, -7.5, -10, -14, -19, -25, -32, -40, -49, -59, -71, -86, -104];
    const col = (x, z, y) => colorCampo(x, z, y - loma(x));
    const cerca = zs.concat([5.2]), lejos = [-5.2].concat(zs2), pisoC = M.piso(xs, cerca, alturaRuta), pisoL = M.piso(xs, lejos, alturaRuta); m.piso = (x, z) => (z > 0 ? pisoC : pisoL)(x, z);
    m.terreno(xs, cerca, alturaRuta, col); m.terreno(xs, lejos, alturaRuta, col);
    const pista = (x, z) => loma(x) + .02, gris = rgb('#6f6680'), borde = rgb('#e9d5ab');
    m.terreno(xs, [5.2, 4.7, 4.69], pista, (x, z) => z < 4.695 ? rgb('#fff4dc') : borde); m.terreno(xs, [4.69, 4.5, 4.49, 1.4, -1.4, -4.49], pista, (x, z) => z > 4.495 ? rgb('#fff4dc') : mezclaCol(gris, rgb('#7d728e'), ruido(x * .4, z))); m.terreno(xs, [-4.49, -4.5, -4.69, -4.7, -5.2], pista, (x, z) => z > -4.495 ? gris : z > -4.695 ? rgb('#fff4dc') : borde);
    for (const l of [-1.35, 1.35]) for (let x = -40; x < RUTA + 120; x += 6) { const c = rgb('#ffe9b8'); m.cuad([x, loma(x) + .07, l + .09], [x + 2.6, loma(x + 2.6) + .07, l + .09], [x + 2.6, loma(x + 2.6) + .07, l - .09], [x, loma(x) + .07, l - .09], c); }
    for (let x = -40; x < RUTA + 110; x += 5) { const y = alturaRuta(x, -6.9); m.caja(x, y - .2, -6.9, .16, 1.25, .16, '#a8704e'); for (const h of [.45, .85]) { const y2 = alturaRuta(x + 5, -6.9); m.cuad([x, y + h - .04, -6.9], [x + 5, y2 + h - .04, -6.9], [x + 5, y2 + h + .05, -6.9], [x, y + h + .05, -6.9], rgb('#c4906a')); } }
    for (let k = 0; k < 430; k++) { const x = -40 + azar(k, 1) * (RUTA + 150), z = -9 - Math.pow(azar(k, 2), 1.5) * 62, t = azar(k, 4), s = 1.1 + azar(k, 5) * 1, y = pisoL.base(x, z, s * .24) - .06; if (azar(k, 6) < .3) m.arbol(x, y, z, s, ...(t < .55 ? ['#f7cf5e', '#d99a3c'] : t < .75 ? ['#ee9db0', '#b9628a'] : ['#93c587', '#5c957c'])); else m.pino(x, y, z, s * 1.3, t); }
    for (let k = 0; k < 9; k++) { const x = 40 + k * 96, z = -17 - azar(k, 8) * 8; m.finca(x, pisoL(x, z) - .12, z, .1, 1.5, k % 2 ? '#d98a5a' : '#5f9a86'); }
    // la llegada: la finca, el portal con guirnalda y el pasto con vacas
    const fx = RUTA + 26, fy = alturaRuta(fx, -15); m.finca(fx, fy - .2, -15, 0, 2.5); m.arbol(fx - 11, fy - .2, -14, 2.2, '#f7cf5e', '#d99a3c'); m.arbol(fx + 12, fy - .2, -16, 2.4, '#ee9db0', '#b9628a');
    for (const z of [-5.6, 5.6]) m.caja(RUTA + 8, loma(RUTA + 8) - .3, z, .4, 6.4, .4, '#8a5a40');
    for (let k = 0; k < 22; k++) { const u = k / 21, z = mezcla(-5.6, 5.6, u); m.bola(RUTA + 8, loma(RUTA + 8) + 6 - Math.sin(u * Math.PI) * 1.1, z, .3 + k % 3 * .05, ['#f6a9bd', '#fff3dc', '#f8d678', '#93c587'][k % 4], undefined, ['#d9708c', '#f2c98a', '#d9953a', '#5f9a72'][k % 4], .3); }
    return m;
  }
  async function burrita({ cfg, alTerminar }) {
    const E = cfg.ella.name, K = cfg.el.name, destino = (cfg.moto && cfg.moto.destino) || 'la finca';
    const J = pantalla({ clase: 'ju-moto', nombre: 'La burrita', titulo: `Rumbo a ${destino}`, texto: `${K} maneja, ${E} va bien abrazada y la carretera tiene de todo: huecos, neblina y vacas que no se afanan por nadie.`,
      manos: [[I.arriba, 'Desliza arriba o abajo para cambiar de carril'], [I.toque, 'Toca para pitarles a las vacas']], empezar: 'Prender la burrita' });
    await new Promise(r => setTimeout(r, 60));
    let R; try { R = M.crear(J.canvas, { maxDpr: 1.75 }); } catch (e) { console.error(e); } if (!R) return J.falla();
    let via, piso;
    try {
      const ruta = mallaRuta(); piso = ruta.piso; via = R.malla(ruta); const P = BASE();
      [0, 20, 40].forEach((a, i) => { P['moto' + i] = { w: 580, h: 464, svg: Characters.motoScene(cfg, true, a) }; });
      P.vaca = { w: 276, h: 204, svg: Characters.vaca() };
      P.quesito = { w: 128, h: 128, pinta: (g, w) => { g.scale(w / 24, w / 24); g.fillStyle = '#fff4dc'; g.beginPath(); g.roundRect(3, 8, 18, 11, 3); g.fill(); g.fillStyle = '#ecd9ae'; g.beginPath(); g.roundRect(3, 14, 18, 5, 2.5); g.fill(); g.fillStyle = '#8fbf9a'; g.beginPath(); g.moveTo(2, 20); g.quadraticCurveTo(12, 16, 22, 20); g.quadraticCurveTo(12, 24, 2, 20); g.fill(); g.fillStyle = '#ffffffaa'; g.beginPath(); g.ellipse(8, 10.4, 3, 1, 0, 0, T2); g.fill(); g.strokeStyle = '#ecd9ae'; g.lineWidth = .8; for (const x of [9, 15]) { g.beginPath(); g.moveTo(x, 9); g.lineTo(x, 13.6); g.stroke(); } } };
      P.hueco = { w: 192, h: 128, pinta: (g, w, h) => { g.translate(w / 2, h / 2); g.fillStyle = '#8c81a0'; g.beginPath(); g.ellipse(0, 0, w * .47, h * .44, 0, 0, T2); g.fill(); g.fillStyle = '#3d3358'; g.beginPath(); g.moveTo(-w * .4, 0); g.bezierCurveTo(-w * .38, -h * .38, -w * .1, -h * .34, w * .06, -h * .37); g.bezierCurveTo(w * .34, -h * .36, w * .42, -h * .1, w * .39, h * .06); g.bezierCurveTo(w * .36, h * .36, w * .05, h * .33, -w * .1, h * .37); g.bezierCurveTo(-w * .34, h * .36, -w * .4, h * .15, -w * .4, 0); g.fill(); g.fillStyle = '#5a7fae'; g.beginPath(); g.ellipse(w * .02, h * .07, w * .26, h * .18, 0, 0, T2); g.fill(); g.fillStyle = '#cfe6f1aa'; g.beginPath(); g.ellipse(-w * .06, h * .02, w * .1, h * .035, 0, 0, T2); g.fill(); } };
      P.letrero = { w: 512, h: 256, pinta: (g, w, h) => { g.fillStyle = '#8a5a40'; g.fillRect(w * .18, h * .5, 16, h * .5); g.fillRect(w * .79, h * .5, 16, h * .5); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(8, 8, w - 16, h * .58, 22); g.fill(); g.fillStyle = '#5f9a72'; g.beginPath(); g.roundRect(16, 16, w - 32, h * .58 - 16, 16); g.fill(); g.fillStyle = '#fffaf0'; g.font = '700 70px "Cormorant Garamond", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(destino, w / 2, h * .32, w - 70); } };
      P.bruma = { w: 256, h: 128, pinta: (g, w, h) => { for (const [x, y, r] of [[.3, .55, .26], [.55, .45, .3], [.75, .6, .22]]) { const q = g.createRadialGradient(w * x, h * y, 0, w * x, h * y, w * r); q.addColorStop(0, 'rgba(255,250,240,.75)'); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } } };
      await (document.fonts && document.fonts.load ? document.fonts.load('700 70px "Cormorant Garamond"').catch(() => {}) : 0);
      R.textura(await M.laminas(P));
    } catch (e) { console.error(e); return J.falla(); }
    if (!J.vivo) return;

    // La ruta: tandas cortas, siempre con un carril libre
    const premios = [], lios = [], matas = []; let bloque = 0;
    for (let x = 62; x < RUTA - 40; x += 24 - Math.min(5, x / 160)) {
      const k = bloque++, libre = Math.floor(azar(k, 1) * 3) - 1, tipo = azar(k, 2), otros = [-1, 0, 1].filter(c => c !== libre);
      if (tipo < .4) lios.push({ q: 'hueco', x: x + 6, c: otros[Math.floor(azar(k, 3) * 2)] }); else if (tipo < .74) lios.push({ q: 'vaca', x: x + 6, c: otros[Math.floor(azar(k, 3) * 2)], f: azar(k, 7) * 6 }); else { lios.push({ q: 'hueco', x: x + 4, c: otros[0] }); lios.push({ q: azar(k, 4) < .5 ? 'vaca' : 'hueco', x: x + 9, c: otros[1], f: 2 }); }
      for (let j = 0; j < 4; j++) premios.push({ q: 'corazon', x: x + j * 2.9 - 1, c: libre }); if (k % 4 === 2) premios.push({ q: 'quesito', x: x + 14, c: otros[k % 2] });
    }
    lios.forEach(l => { l.z = l.c * CARRIL; }); premios.forEach(p => { p.t = -1; });
    for (let k = 0; k < 900; k++) { const x = -36 + azar(k, 11) * (RUTA + 120), at = azar(k, 12) < .72, z = at ? -5.8 - Math.pow(azar(k, 13), 1.6) * 22 : 5.7 + azar(k, 13) * 7; matas.push({ x, z, y: piso(x, z) - .08, s: .8 + azar(k, 14) * .7, n: ['mataRosa', 'mataBlanca', 'mataOro', 'mataLila', 'pasto', 'pasto', 'pasto', 'pasto'][Math.floor(azar(k, 15) * 8)] }); }
    matas.sort((a, b) => a.x - b.x);
    const lejanas = Array.from({ length: 34 }, (_, k) => { const x = 20 + k * 27 + azar(k, 1) * 10, z = -9.5 - azar(k, 2) * 14; return { x, z, y: piso(x, z), e: azar(k, 3) < .5 }; });
    const total = premios.reduce((s, p) => s + (p.q === 'quesito' ? 3 : 1), 0), llegada = RUTA + 17;
    let estado = 'espera', t = 0, x = -6, c = 0, z = 0, vel = 0, freno = 0, salto = 0, vs = 0, golpe = 0, puntos = 0, seguido = 0, ult = 0, pito = 0, quien = 0, tFin = 0, volar = [], avisos = {}, arr = 0, vacas = 0;
    J.meta.innerHTML = `<span class="ju-puntos">${Arte.dibujito('corazon')}<b>0</b></span><span class="ju-ruta" aria-hidden="true"><i></i></span>`;
    const pinta = () => { J.meta.querySelector('b').textContent = puntos; };
    const cambiar = d => { if (estado !== 'rueda') return; const n = limitar(c + d, -1, 1); if (n !== c) { c = n; sonar('toque'); } };
    J.dedo({ mover(a, b) { arr += b; if (Math.abs(arr) > 34) { cambiar(Math.sign(arr)); arr = 0; } }, toque() { pitar(); }, soltar() { arr = 0; } });
    J.alTecla = k => { if (k === 'ArrowUp' || k === 'ArrowLeft') cambiar(-1); if (k === 'ArrowDown' || k === 'ArrowRight') cambiar(1); if (k === ' ') pitar(); };
    function pitar() {
      if (estado !== 'rueda' || t - pito < .5) return; pito = t; sonar('bocina');
      for (const l of lios) if (l.q === 'vaca' && !l.huye && l.x > x && l.x < x + 34 && l.c === c) { l.huye = t + (l.x - x) * .006; l.va = l.c <= 0 ? -7.4 : 7.6; vacas++; if (!avisos.vaca) { avisos.vaca = 1; J.globo('¡Con permiso, señora vaca!'); } }
    }
    const frases = [`${E}: «¡Más despacito, amor!»`, `${K}: «Tranquila, que la burrita es noble»`, `${E}: «¡Ese hueco lo viste!»`, `${K}: «Ese salió de la nada»`];
    J.alEmpezar = () => { estado = 'rueda'; sonar('bocina'); J.globo('Desliza para cambiar de carril', 2600); };
    const A = M.AIRES;
    function paso(dt) {
      t += dt; const p = limitar(x / RUTA, 0, 1);
      // --- manejar ---
      if (estado === 'rueda') {
        const meta = 14.5 + p * 4.5; freno = Math.max(0, freno - dt); vel = mezcla(vel, freno > 0 ? 5 : meta, 1 - Math.exp(-dt * (freno > 0 ? 7 : 1.5)));
        if (x > RUTA - 14) { c = 0; vel = mezcla(vel, Math.max(0, llegada - x) * .75 + .4, 1 - Math.exp(-dt * 4)); if (x > llegada - 1.2) { estado = 'final'; tFin = t; sonar('gift'); alTerminar && alTerminar(puntos); for (let k = 0; k < 90; k++) volar.push({ x: x + (Math.random() - .5) * 16, y: loma(x) + 7 + Math.random() * 6, z: (Math.random() - .5) * 11, vx: 0, vy: -1 - Math.random(), t: -Math.random() * 3, l: 7, g: Math.random() * 6, c: k % 4 }); } }
      } else if (estado === 'final') vel *= Math.exp(-dt * 5);
      x += vel * dt; const zA = z; z = mezcla(z, c * CARRIL, 1 - Math.exp(-dt * 8)); const ladeo = (z - zA) / Math.max(dt, .001) * .013;
      vs -= 26 * dt; salto = Math.max(0, salto + vs * dt); if (salto === 0) vs = Math.max(0, vs); golpe = Math.max(0, golpe - dt);
      // --- encuentros ---
      if (estado === 'rueda') {
        for (const q of premios) if (q.t < 0 && Math.abs(q.x - x - .4) < 1.5 && Math.abs(q.c * CARRIL - z) < 1.25) { q.t = 0; seguido = t - ult < 1.2 ? seguido + 1 : 0; ult = t; puntos += q.q === 'quesito' ? 3 : 1; pinta(); if (q.q === 'quesito') { sonar('acorde'); J.globo('¡Quesito! +3'); } else sonar('nota', seguido); }
        for (const l of lios) if (!l.ya && Math.abs(l.x - x) < 1.3 && Math.abs(l.z - z) < 1.15 && salto < .5) {
          l.ya = 1; seguido = 0;
          if (l.q === 'hueco') { vs = 7.5; salto = .01; golpe = .7; sonar('hueco'); freno = .35; } else { freno = 1; golpe = .8; sonar('mu'); l.huye = t; l.va = l.c <= 0 ? -7.4 : 7.6; }
          J.globo(l.q === 'vaca' && !avisos.pite ? 'Toca la pantalla y pítale' : frases[quien++ % frases.length], 1900); if (l.q === 'vaca') avisos.pite = 1;
          for (let k = 0; k < 9; k++) volar.push({ x, y: loma(x) + 2.4, z, vx: vel * .5 + (Math.random() - .5) * 6, vy: 4 + Math.random() * 3, t: 0, l: 1.1, q: 'corazon', g: Math.random() - .5 });
        }
        if (!avisos.vio) { const v = lios.find(l => l.q === 'vaca' && !l.huye && l.x - x < 32 && l.x > x + 8); if (v) { avisos.vio = 1; J.globo('Toca la pantalla para pitarle a la vaca', 2400); } }
        if (p > .4 && !avisos.niebla) { avisos.niebla = 1; J.voz('', 'Entre neblina y potreros, el frío se cuela por los cascos.', 4200); }
        if (p > .72 && !avisos.casi) { avisos.casi = 1; J.voz('', `Ya huele a finca: ${destino} está ahí no más.`, 3800); }
      }
      J.meta.querySelector('i').style.width = p * 100 + '%';
      // --- aire: mañana clara, neblina en el alto y sol de tarde al llegar ---
      const neb = suave(.36, .46, p) * suave(.66, .56, p); R.aire = p < .7 ? A.manana : M.entre(A.manana, A.dorada, suave(.7, .95, p)); R.aire = { ...R.aire, sol: M.entre(A.manana, A.dorada, .4).sol, dens: mezcla(R.aire.dens, .027, neb), niebla: mezclaCol(R.aire.niebla, rgb('#e6e8ee'), neb), nubes: 1 }; R.aire.sol = [.42, .62, .66].map(v => v / Math.hypot(.42, .62, .66));
      const alto = R.H > R.W * 1.05, y = loma(x), f = estado === 'final' ? suave(0, 3, t - tFin) : 0, tie = quieto ? 0 : golpe * Math.sin(t * 46) * .12;
      const est = R.W < R.H * .62 ? f * 1.7 : 0, cam = alto ? [x - 7.5 + f * 6 - est, y + 8.2 - f * 1.8, 17.5 + f * 2] : [x - 6 + f * 5, y + 6 - f * 1.4, 13.2 + f * 2], mira = alto ? [x + 5.2 - f * 1 - est, y + 2.6 + tie, -3.5 - f * 2] : [x + 5.5 - f * 1, y + 1.8 + tie, -3 - f];
      R.curva = .0009; R.centro = [x, 0, 0]; R.inclina = J.tapado(dt); R.camara(cam, mira, alto ? .92 : .8, 300); R.cielo(t); R.dibujar([[via]]);
      for (const m of matas) { if (m.x < x - 26) continue; if (m.x > x + 70) break; R.lamina(m.n, m.x, m.y, m.z, m.s * (m.n === 'pasto' ? .8 : 1.35), { giro: Math.sin(t * 1.9 + m.x) * .06, alfa: suave(70, 56, m.x - x) }); }
      for (const v of lejanas) if (v.x > x - 30 && v.x < x + 90) { R.lamina('sombra', v.x, v.y + .1, v.z, 2.2, { modo: 1, ancho: 4 }); R.lamina('vaca', v.x, v.y - .05, v.z, 2, { espejo: v.e }); }
      for (const l of lios) if (l.x > x - 24 && l.x < x + 82) {
        if (l.q === 'hueco') { R.lamina('hueco', l.x, loma(l.x) + .1, l.z, 1.6, { modo: 1, ancho: 2.5 }); continue; }
        let yy = 0; if (l.huye && t > l.huye) { const d = l.va - l.z; if (Math.abs(d) > .1) { l.z += Math.sign(d) * Math.min(Math.abs(d), 9 * dt); yy = Math.abs(Math.sin(t * 13)) * .5; } }
        const g = alturaRuta(l.x, l.z); R.lamina('sombra', l.x, Math.max(g, Math.abs(l.z) < 5.2 ? loma(l.x) : g) + .11, l.z, 2, { modo: 1, ancho: 4 }); R.lamina('vaca', l.x, g + yy, l.z, 2.15, { giro: yy * .2 + Math.sin(t * 1.4 + l.f) * .02, espejo: !l.huye });
      }
      for (const q of premios) if (q.x > x - 20 && q.x < x + 75) { if (q.t >= 0) q.t += dt * 3; if (q.t > 1) continue; const k = q.t < 0 ? 0 : q.t, yy = loma(q.x) + 1.25 + Math.sin(t * 3 + q.x) * .14 + k * 2.2; if (!k) R.lamina('sombra', q.x, loma(q.x) + .1, q.c * CARRIL, 1, { modo: 1, alfa: .7 }); R.lamina('luz', q.x, yy, q.c * CARRIL, 2.1, { modo: 2, luz: 1, alfa: .4 * (1 - k) }); R.lamina(q.q, q.x, yy, q.c * CARRIL, (q.q === 'quesito' ? 1.35 : 1) * (1 + k * .4), { modo: 2, alfa: 1 - k, giro: q.q === 'quesito' ? Math.sin(t * 2) * .12 : 0 }); }
      const L = llegada - 11; if (x > L - 90) R.lamina('letrero', L, loma(L) - .1, -6.2, 5);
      if (x < 60) R.lamina('letrero', 26, loma(26) - .1, -6.4, 4.2);
      if (neb > .02) for (let k = 0; k < 16; k++) { const xx = x - 24 + ((k * 7.3 - x * .5 - t * 1.4) % 80 + 80) % 80; R.lamina('bruma', xx, loma(xx) + .2 + k % 3, -7 + (k * 5 % 18), 6 + k % 4, { modo: 2, ancho: 15, alfa: neb * .5 }); }
      const pend = Math.atan((loma(x + 1.6) - loma(x - 1.6)) / 3.2), temb = estado === 'rueda' ? Math.sin(t * 31) * .025 : Math.sin(t * 18) * .012;
      R.lamina('sombra', x, y + .12, z + .1, 2, { modo: 1, ancho: 6 - salto, alfa: 1 - salto * .25 }); R.lamina('moto' + (vel < .4 ? 0 : Math.floor(t * Math.min(26, vel * 1.8)) % 3), x, y - .02 + salto + temb, z, 4.5, { giro: pend * .8 + ladeo * -.6 + vs * .012 });
      if (estado === 'rueda' && vel > 6 && Math.random() < dt * 14) volar.push({ x: x - 2.2, y: y + .3, z: z + .1, vx: vel * .45, vy: .8, t: 0, l: .7, q: 'bruma', g: 0 });
      volar = volar.filter(v => (v.t += dt) < v.l);
      for (const v of volar) { if (v.t < 0) continue; const k = v.t / v.l; v.x += v.vx * dt; v.y += v.vy * dt; if (v.q === 'corazon') { v.vy -= 6 * dt; R.lamina('corazon', v.x, v.y, v.z + .2, .7, { modo: 2, giro: v.g, alfa: 1 - k }); } else if (v.q === 'bruma') R.lamina('bruma', v.x, v.y, v.z, .4 + k * .5, { modo: 2, ancho: .7 + k * .9, alfa: .32 * (1 - k) }); else R.petalo(v.x + Math.sin(t + v.g) * .7, v.y, v.z, v.g + t * 2, v.g + t, v.g, .36, [rgb('#f6a9bd'), rgb('#f8d678'), rgb('#fff3dc'), rgb('#e7748c')][v.c], .3); }
      R.terminar();
      if (estado === 'final' && Math.random() < dt * 10) volar.push({ x: x + (Math.random() - .5) * 18, y: loma(x) + 11, z: (Math.random() - .5) * 11, vy: -1.6, vx: 0, t: 0, l: 7, g: Math.random() * 6, c: Math.floor(Math.random() * 4) });
      if (estado === 'final' && !avisos.fin && t - tFin > 2.6) { avisos.fin = 1; J.final(`¡Llegaron a ${destino}!`, [`${puntos} de ${total} corazones recogidos${vacas ? ` y ${vacas} ${vacas === 1 ? 'vaca saludada' : 'vacas saludadas'} con el pito` : ''}.`, 'Y al mapa todavía le quedan muchos caminos.'], [['Seguir el cuento', J.cerrar, true], ['Otra vuelta', () => { J.cerrar(); setTimeout(() => burrita({ cfg, alTerminar }), 420); }]]); }
    }
    if (window.__juego) window.__juego = null;
    J.bucle(R, paso); if (window.__juego) Object.assign(window.__juego, { ver: () => ({ estado, x, c, vel, puntos, total, vacas, golpes: lios.filter(l => l.ya).length }), esquivar() { const l = premios.find(q => q.x > x + 1 && q.q === 'corazon'); if (l && estado === 'rueda' && l.x - x < 14) c = l.c; if (Math.random() < .1) pitar(); } });
    J.lista();
  }

  // =====================================================================
  // 🏝️ La isla de los cinco reinos (va dentro de la página)
  // =====================================================================
  const SITIO = i => { const a = -Math.PI / 2 + .3 + i * T2 / 5; return [Math.cos(a), Math.sin(a), a]; };
  function mallaIsla() {
    const m = M.modelo(), RI = 9.4, bordeR = a => RI + (ruido(Math.cos(a) * 2.2 + 4, Math.sin(a) * 2.2 + 4) - .5) * 2.4, N = 60;
    const alt = (x, z) => { const r = Math.hypot(x, z); return .25 * ruido(x * .5 + 9, z * .5) * suave(2.6, 5, r) + .1; };
    const verde = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x); let c = mezclaCol(rgb('#a9d18a'), rgb('#8fc283'), ruido(x * .6, z * .6)); const cam = Math.min(...[0, 1, 2, 3, 4].map(i => { let d = Math.abs(a - SITIO(i)[2]); d = Math.min(d % T2, T2 - d % T2); return d * r; })); return r < 2.5 || (cam < .5 && r < 5.4) ? mezclaCol(rgb('#f3dfb4'), rgb('#e6cb98'), ruido(x * 2.6, z * 2.6)) : c; };
    const rs = [0, .8, 1.6, 2.49, 2.51, 3.2, 3.9, 4.6, 5.39, 5.41, 6.4, 7.4, 8.4];
    const P = (r, i) => { const a = i / N * T2, q = r > 8.5 ? bordeR(a) : r, x = Math.cos(a) * q, z = Math.sin(a) * q; return [x, r > 8.5 ? .02 : alt(x, z), z]; };
    const an = rs.concat([9]);
    for (let k = 0; k < an.length - 1; k++) for (let i = 0; i < N; i++) { const a = P(an[k], i), b = P(an[k + 1], i), c = P(an[k + 1], i + 1), d = P(an[k], i + 1), u = [0, 1, 0]; const q = p => verde(p[0], p[2]); m.suaveTri(a, u, q(a), c, u, q(c), b, u, q(b)); if (k) m.suaveTri(a, u, q(a), d, u, q(d), c, u, q(c)); }
    // la roca de abajo, en capas de tierra
    const capas = [[0, 1, '#8a5a40'], [-.7, .97, '#a8704e'], [-1.8, .82, '#8d6470'], [-3.4, .58, '#7a5a7c'], [-5.4, .27, '#6a5282'], [-7, .02, '#5d4a7c']];
    for (let k = 0; k < capas.length - 1; k++) for (let i = 0; i < N; i++) { const q = (c, j) => { const a = j / N * T2, r = bordeR(a) * c[1] * (1 + (azar(j % N, c[0] * 3) - .5) * .16 * (c[0] < 0 ? 1 : 0)); return [Math.cos(a) * r, c[0] + (c[0] < -.8 ? (azar(j % N, c[0]) - .5) * .8 : 0), Math.sin(a) * r]; }; m.cuad(q(capas[k], i + 1), q(capas[k], i), q(capas[k + 1], i), q(capas[k + 1], i + 1), mezclaCol(rgb(capas[k][2]), rgb(capas[k + 1][2]), .4 + azar(i, k) * .3)); }
    // la plazoleta: una rosa de los vientos
    for (let k = 0; k < 8; k++) { const a = k * T2 / 8, r = k % 2 ? 1.15 : 1.9, b = .23; m.tri([Math.cos(a) * r, .2, Math.sin(a) * r], [Math.cos(a - .6) * b * 1.7, .2, Math.sin(a - .6) * b * 1.7], [0, .2, 0], rgb(k % 2 ? '#f5c96a' : '#e7748c')); m.tri([Math.cos(a) * r, .2, Math.sin(a) * r], [0, .2, 0], [Math.cos(a + .6) * b * 1.7, .2, Math.sin(a + .6) * b * 1.7], rgb(k % 2 ? '#d9a54a' : '#c9607a')); }
    const S = 6.5, en = (i, fn) => { const [cx2, sz, a] = SITIO(i); m.en(cx2 * S, .15, sz * S, -a - Math.PI / 2, 1, fn); };          // z+ local mira al centro
    // 0 · Nosotros: un kiosko con banca y guirnalda
    en(0, () => {
      m.tubo(0, 0, 0, 1.55, 1.5, .22, 14, '#fff0d2'); for (let k = 0; k < 6; k++) { const a = k * T2 / 6 + .52; m.tubo(Math.cos(a) * 1.25, .2, Math.sin(a) * 1.25, .08, .08, 1.7, 6, '#fff7ea'); m.bola(Math.cos(a) * 1.25, 1.95, Math.sin(a) * 1.25, .17, ['#f6a9bd', '#fff3dc', '#f8d678'][k % 3], undefined, '#d9708c'); }
      m.tubo(0, 1.9, 0, 1.75, .12, .95, 12, '#e7748c'); m.bola(0, 2.95, 0, .16, '#f5c96a'); m.caja(0, .2, -.35, 1.3, .32, .42, '#a8704e'); m.caja(0, .5, -.56, 1.3, .42, .08, '#c4906a');
    });
    // 1 · El tesoro: un cofre grande abierto, con monedas
    en(1, () => {
      m.caja(0, 0, 0, 2.3, 1, 1.4, '#b0714c'); for (const x of [-.85, .85]) m.caja(x, 0, 0, .2, 1.04, 1.45, '#f5c96a'); m.caja(0, .82, 0, 2.36, .2, 1.46, '#f5c96a'); m.caja(0, .5, .72, .4, .44, .1, '#fff0c4'); m.caja(0, .62, .78, .12, .18, .06, '#7a4f38');
      for (let k = 0; k < 7; k++) { const a = k / 6 * 1.6 - .35, b = (k + 1) / 6 * 1.6 - .35, r = .78, q = u => [1 + Math.sin(u) * r * .9, -.72 - Math.cos(u) * r * .55 + .4]; const [y0, z0] = q(a), [y1, z1] = q(b); if (k < 6) for (const [x0, x1, c] of [[-1.15, -.95, '#f5c96a'], [-.95, -.75, '#f5c96a'], [-.75, .75, '#c08057'], [.75, 1.15, '#f5c96a']]) m.cuad([x0, y0 + .1, z0], [x1, y0 + .1, z0], [x1, y1 + .1, z1], [x0, y1 + .1, z1], rgb(c)); }
      m.bola(0, 1, 0, .92, '#f7cf5e', .34, '#d9953a', .4); for (let k = 0; k < 13; k++) m.tubo(-1.7 + azar(k, 1) * 3.4, .02 + (k % 3) * .05, .95 + azar(k, 2) * .75, .2, .2, .08, 9, k % 2 ? '#f5c96a' : '#eab04e', .2);
    });
    // 2 · Bienestar: un estanque, piedras y un guayacán florecido
    en(2, () => {
      m.tubo(.35, .02, .25, 1.35, 1.3, .1, 20, '#d9c7a4'); m.tubo(.35, .06, .25, 1.15, 1.15, .08, 20, '#8fd3de', .25); for (let k = 0; k < 9; k++) { const a = k * .7; m.bola(.35 + Math.cos(a) * 1.3, .1, .25 + Math.sin(a) * 1.3, .17 + azar(k) * .1, '#cfc6d6', .13, '#8d84a6'); }
      m.arbol(-1.2, 0, -.7, 1.05, '#f7cf5e', '#d99a3c'); m.bola(.1, .2, .1, .25, '#76b07e', .04); m.bola(.8, .2, .45, .2, '#76b07e', .04); m.bola(.8, .26, .45, .1, '#f6a9bd');
      m.caja(1.7, 0, -.9, .9, .1, .5, '#e9c58f'); m.bola(1.7, .16, -.9, .3, '#8fbf9a', .1);
    });
    // 3 · Sueños propios: una torrecita con telescopio
    en(3, () => {
      m.tubo(0, 0, 0, 1.15, .95, 1.75, 14, '#fff0d2'); m.tubo(0, 1.7, 0, 1.2, 1.2, .18, 14, '#a99ad6'); m.caja(0, .02, 1.02, .5, .95, .16, '#6a5ca8'); m.caja(0, 1.18, .98, .32, .32, .1, '#ffd889', .8);
      for (let k = 0; k < 10; k++) { const a = k * T2 / 10; m.tubo(Math.cos(a) * 1.08, 1.85, Math.sin(a) * 1.08, .035, .035, .34, 5, '#f5c96a'); } m.en(0, 1.85, 0, .5, 1, () => { m.tubo(0, 0, 0, .3, .07, .75, 6, '#7a4f38'); const c = Math.cos(.62), s = Math.sin(.62); for (const [l0, l1, r, col] of [[-.75, .2, .15, '#f5c96a'], [.2, 1, .21, '#8fbbdc'], [1, 1.22, .28, '#f5c96a']]) for (let k = 0; k < 10; k++) { const a = k * T2 / 10, b = (k + 1) * T2 / 10, q = (l, u) => [Math.cos(u) * r, .85 + l * s + Math.sin(u) * r * c, -l * c * -1 + -Math.sin(u) * r * s]; m.cuad(q(l0, a), q(l0, b), q(l1, b), q(l1, a), rgb(col)); } });
    });
    // 4 · Hogar y tribu: la finca con cerca y ropa tendida
    en(4, () => { m.finca(0, 0, -.2, 0, .78, '#5f9a86'); for (let k = 0; k < 9; k++) if (k !== 4) { const x = -2 + k * .5; m.caja(x, 0, 1.75, .09, .5, .09, '#fff7ea'); } m.caja(-1.13, .28, 1.75, 1.8, .07, .05, '#fff7ea'); m.caja(1.13, .28, 1.75, 1.8, .07, .05, '#fff7ea'); });
    for (let k = 0; k < 40; k++) { const a = azar(k, 1) * T2, r = 7.2 + azar(k, 2) * 1.6; if ([0, 1, 2, 3, 4].some(i => { let d = Math.abs(a - ((SITIO(i)[2] % T2) + T2) % T2); return Math.min(d, T2 - d) < .34; })) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (k % 3) m.pino(x, .05, z, .62 + azar(k, 3) * .35, azar(k, 4)); else m.arbol(x, .05, z, .6, ['#93c587', '#ee9db0', '#f7cf5e'][k % 9 / 3], ['#5c957c', '#b9628a', '#d99a3c'][k % 9 / 3]); }
    return m;
  }
  const mallaIslote = () => { const m = M.modelo(); m.bola(0, 0, 0, 1.4, '#a9d18a', .35, '#8fc283'); m.tubo(0, -1.5, 0, .12, 1.32, 1.5, 9, '#8d6470'); m.pino(-.4, .2, 0, .55, .4); m.arbol(.5, .2, .2, .42, '#f7cf5e', '#d99a3c'); return m; };
  function mallaCorazon() {
    const m = M.modelo(), P = [], n = 26; for (let i = 0; i < n; i++) { const t = i / n * T2; P.push([.045 * 16 * Math.sin(t) ** 3, .045 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], c = rgb('#e7748c'), d = rgb('#f29bad'); for (const s of [1, -1]) { const N = norm3([(a[0] + b[0]) * .5, (a[1] + b[1]) * .5, s * .45]); m.suaveTri([0, 0, s * .32], [0, 0, s], d, [a[0], a[1], 0], N, c, [b[0], b[1], 0], N, c, .35); } } return m;
  }
  const norm3 = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); };
  // raiz: donde va el escenario. sitios: [{nombre}], nivel(i): estrellas 0..5, alLlegar(i)
  function isla(raiz, { sitios, nivel, alLlegar, ropa, pareja }) {
    raiz.innerHTML = `<canvas class="mu-lienzo" aria-hidden="true"></canvas>${sitios.map((s, i) => `<button class="mu-sitio" data-sitio="${i}"><span>${esc(s)}</span><i class="mu-niveles"></i></button>`).join('')}<p class="mu-pista">Toca un reino para caminar hasta allá · gira la isla con el dedo</p>`;
    const cv = raiz.querySelector('canvas'), bot = [...raiz.querySelectorAll('.mu-sitio')], pista = raiz.querySelector('.mu-pista');
    let R = null, listo = false, raf = 0, antes = 0, t = 0, giro = .0, vg = 0, sosten = 0, malla, islote, cora, ropaHoy = '', cargando = null;
    let px = 0, pz = .6, camino = null, destino = -1, actual = -1, cerca = 0, anda = 0, chispas = [];
    const activa = () => !document.hidden && !!raiz.closest('.page.active');
    const anchos = [], altos = []; addEventListener('resize', () => { anchos.length = 0; });
    const nubes = Array.from({ length: 12 }, (_, k) => ({ a: k * T2 / 12 + azar(k) * .4, r: 10.5 + azar(k, 2) * 7, y: -6.2 + azar(k, 3) * 3.4, s: 3 + azar(k, 4) * 3 }));
    const flores = Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, n) => Array.from({ length: 4 }, (_, k) => { const [, , a] = SITIO(i), b = a + (n - 2) * .17 + (azar(i * 9 + n, k) - .5) * .13, r = 4.6 + azar(i + 3, n * 7 + k) * 4; return Math.abs(b - a) * r < .62 && r < 8 ? [Math.cos(b) * r + Math.cos(a + 1.57) * .8 * (k % 2 ? 1 : -1), Math.sin(b) * r + Math.sin(a + 1.57) * .8 * (k % 2 ? 1 : -1)] : [Math.cos(b) * r, Math.sin(b) * r]; })));
    async function texturas() { ropaHoy = ropa(); const P = BASE(); P.pareja = { w: 600, h: 405, svg: pareja() }; P.nube = { w: 256, h: 128, pinta: (g, w, h) => { for (const [x, y, r] of [[.25, .62, .2], [.45, .45, .27], [.66, .52, .24], [.82, .66, .16]]) { const q = g.createRadialGradient(w * x, h * y, w * r * .3, w * x, h * y, w * r); q.addColorStop(0, 'rgba(255,250,240,.95)'); q.addColorStop(1, 'rgba(255,240,226,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); } } }; R.textura(await M.laminas(P)); }
    async function abrir() {
      if (cargando) return cargando;
      return cargando = (async () => {
        R = M.crear(cv, { maxDpr: 1.75 }); if (!R) throw new Error('sin webgl');
        malla = R.malla(mallaIsla()); islote = R.malla(mallaIslote()); cora = R.malla(mallaCorazon()); await texturas(); listo = true; raiz.classList.add('lista');
      })();
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); listo = false; cargando = null; cancelAnimationFrame(raf); raf = 0; });
    cv.addEventListener('webglcontextrestored', () => { if (activa()) mostrar(); });
    function ir(i) {
      const [a, b] = SITIO(i), X = a * 4.35, Z = b * 4.35; destino = i; pista.classList.add('fuera');
      camino = [X, Z]; if (!listo) return llegar();                                  // sin 3D, igual abre el reino
      sonar('toque');
      bot.forEach((x, k) => x.classList.toggle('va', k === i));
    }
    function llegar() { const i = destino; destino = -1; camino = null; if (i < 0) return; actual = i; bot.forEach((x, k) => { x.classList.remove('va'); x.classList.toggle('aqui', k === i); }); for (let k = 0; k < 10; k++) chispas.push({ x: px, y: 1.6, z: pz, vx: (Math.random() - .5) * 3, vy: 2.5 + Math.random() * 2, vz: (Math.random() - .5) * 3, t: 0, g: Math.random() - .5 }); sonar('acorde'); alLlegar(i); }
    bot.forEach((b, i) => { b.onclick = e => { e.stopPropagation(); ir(i); }; });
    let d = null; const foco = [0, 0];
    cv.addEventListener('pointerdown', e => { d = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, t: performance.now() }; vg = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } });
    cv.addEventListener('pointermove', e => { if (!d || d.id !== e.pointerId) return; const a = (e.clientX - d.x) / R.W * 3.4; giro += a; vg = a * 30; d.x = e.clientX; if (Math.abs(e.clientX - d.x0) > 10) { pista.classList.add('fuera'); } sosten = 4; });
    const fin = e => {
      if (!d || d.id !== e.pointerId) return; const q = d; d = null;
      if (e.type !== 'pointerup' || !listo || performance.now() - q.t > 350 || Math.hypot(e.clientX - q.x0, e.clientY - q.y0) > 10) return;
      const r = cv.getBoundingClientRect(), v = R.rayo(e.clientX - r.left, e.clientY - r.top), o = R.cam.ojo, k = -(o[1] - .2) / v[1]; if (k <= 0) return;
      const c = Math.cos(-giro), s = Math.sin(-giro), wx = o[0] + v[0] * k, wz = o[2] + v[2] * k, x = wx * c + wz * s, z = -wx * s + wz * c, dist = Math.hypot(x, z); if (dist > 9.6) return;
      let i = -1, mejor = 2.7; for (let j = 0; j < 5; j++) { const [a, b] = SITIO(j), m = Math.hypot(a * 6.1 - x, b * 6.1 - z); if (m < mejor) { mejor = m; i = j; } }
      if (i >= 0) ir(i); else { const l = Math.min(1, 4.6 / dist); camino = [x * l, z * l]; destino = -1; actual = -1; bot.forEach(b => b.classList.remove('va', 'aqui')); }
    };
    cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    function cuadro(ahora) {
      raf = 0; if (!listo || !activa()) return; raf = requestAnimationFrame(cuadro); const ms = Math.min(120, ahora - (antes || ahora)); antes = ahora; const dt = Math.min(.05, ms / 1000); paso(dt); if (ms > 1) R.ritmo(ms);
    }
    function paso(dt) {
      t += dt; sosten -= dt;
      if (destino >= 0 && camino) { const a = Math.atan2(camino[1], camino[0]); let f = (-Math.PI / 2 + .5) - (a - giro); f = ((f + Math.PI) % T2 + T2) % T2 - Math.PI; giro -= f * (1 - Math.exp(-dt * 2.1)); } else if (!d) { giro += vg * dt; vg *= Math.exp(-dt * 3); if (sosten < 0 && actual < 0 && !quieto) giro += dt * .07; }
      if (camino) { const dx = camino[0] - px, dz = camino[1] - pz, l = Math.hypot(dx, dz), v = 3.3 * dt; if (l <= v) { px = camino[0]; pz = camino[1]; camino = null; anda = 0; if (destino >= 0) llegar(); } else { px += dx / l * v; pz += dz / l * v; anda += dt; } }
      const c = Math.cos(giro), s = Math.sin(giro), W = (x, z) => [x * c + z * s, -x * s + z * c];
      const A = M.AIRES; R.aire = { ...M.entre(A.manana, A.dorada, .25), dens: .0035, nubes: .85, niebla: rgb('#ffe9c8'), fondo: rgb('#79b4df') }; R.aire.foco = [-.5, .72, .48].map(v => v / Math.hypot(.5, .72, .48)); const so = [-.5, .72, .48], ln = Math.hypot(...so); R.aire.sol = so.map(v => v / ln);
      const ancho = Math.min(1, R.W / Math.max(1, R.H) / 1.45), le = 22.6 / Math.max(.62, ancho); cerca = mezcla(cerca, destino >= 0 || actual >= 0 ? 1 : 0, 1 - Math.exp(-dt * 2)); const Q = SITIO(destino >= 0 ? destino : Math.max(0, actual)), [qx, qz] = W(Q[0] * 5.4, Q[1] * 5.4); foco[0] = mezcla(foco[0], qx, 1 - Math.exp(-dt * 3)); foco[1] = mezcla(foco[1], qz, 1 - Math.exp(-dt * 3));
      const u = cerca * cerca * (3 - 2 * cerca), l2 = le * mezcla(1, .66, u); R.curva = 0; R.camara([foco[0] * u * .7, l2 * mezcla(.47, .5, u) + u, l2 * .9 + foco[1] * u * 1.05], [foco[0] * u * .85, mezcla(-.5, 1.3, u), foco[1] * u * .7], .62, 200); R.cielo(t);
      const y0 = quieto ? 0 : Math.sin(t * .8) * .14, niv = [0, 1, 2, 3, 4].map(nivel);
      const cosas = [[malla, pose(0, y0, 0, giro)]]; for (const [a, r, y, k] of [[.9, 15, 1.2, 1.1], [2.7, 17, -2, 1.5], [4.3, 16, 2.6, .9], [5.6, 14, -3.4, .8]]) { const [x, z] = W(Math.cos(a) * r, Math.sin(a) * r); cosas.push([islote, pose(x, y + Math.sin(t * .7 + a) * .3, z, giro + a, k)]); }
      { const [a, b] = SITIO(0), [x, z] = W(a * 6.5, b * 6.5); cosas.push([cora, pose(x, 4.15 + y0 + Math.sin(t * 2) * .12, z, t * .9, .85 + niv[0] * .07)]); }
      R.dibujar(cosas);
      for (const n of nubes) { const a = n.a + t * .02, [x, z] = W(Math.cos(a) * n.r, Math.sin(a) * n.r); R.lamina('nube', x, n.y, z, n.s, { modo: 2, ancho: n.s * 2.3, alfa: .85 }); }
      const CF = ['mataRosa', 'mataOro', 'mataBlanca', 'mataLila', 'mataRosa'];
      for (let i = 0; i < 5; i++) for (let n = 0; n < niv[i]; n++) for (const [fx, fz] of flores[i][n]) { const [x, z] = W(fx, fz); R.lamina(CF[(i + n) % 5], x, .12 + y0, z, .95, { giro: Math.sin(t * 1.6 + fx) * .07 }); }
      { const [a, b] = SITIO(3), [x, z] = W(a * 6.5, b * 6.5); for (let k = 0; k < 3 + niv[3]; k++) { const u = t * .5 + k * T2 / (3 + niv[3]); R.lamina('estrella', x + Math.cos(u) * 1.6, 4.2 + y0 + Math.sin(t * 1.4 + k * 2) * .3, z + Math.sin(u) * 1.2, .5, { modo: 2, giro: Math.sin(t + k) * .3 }); } }
      for (let i = 0; i < 5; i++) if (niv[i]) { const [a, b] = SITIO(i), [x, z] = W(a * 6.5, b * 6.5); R.lamina('luz', x, 1.4 + y0, z, 5 + niv[i], { modo: 2, luz: 1, alfa: .035 * niv[i] }); }
      if (destino >= 0) { const [x, z] = W(camino ? camino[0] : px, camino ? camino[1] : pz); R.lamina('luz', x, .24 + y0, z, 2.4 + Math.sin(t * 6) * .3, { modo: 1, luz: 1, alfa: .9 }); }
      const [x, z] = W(px, pz), hop = anda ? Math.abs(Math.sin(anda * 9)) : 0, alto = 3.1; R.lamina('sombra', x, .22 + y0, z, 1.3, { modo: 1, ancho: 3.4 - hop * .6 });
      R.lamina('pareja', x, .05 + y0 + hop * .3, z, alto * (1 + (anda ? hop * .03 : Math.sin(t * 2.2) * .008)), { giro: anda ? Math.sin(anda * 9) * .075 : 0 });
      chispas = chispas.filter(q => (q.t += dt) < 1.2); for (const q of chispas) { q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.vy -= 3 * dt; const [a, b] = W(q.x, q.z); R.lamina('corazon', a, q.y, b, .5, { modo: 2, giro: q.g, alfa: 1 - q.t / 1.2 }); }
      if (niv.every(Boolean)) for (let k = 0; k < 70; k++) { const f = [rgb('#f6a9bd'), rgb('#f8d678'), rgb('#fff3dc')][k % 3], a = azar(k, 1) * T2, r = Math.sqrt(azar(k, 2)) * 9, [xx, zz] = W(Math.cos(a) * r + Math.sin(t + k) * .4, Math.sin(a) * r); R.petalo(xx, .3 + ((azar(k, 3) * 9 - t * .8) % 9 + 9) % 9, zz, k + t * 1.4, k * 2 + t, k, .26, f, .2); }
      R.terminar();
      // los letreritos siguen a cada reino
      const L = bot.map((b, i) => { const [a, q] = SITIO(i), [X, Z] = W(a * 6.6, q * 6.6), p = R.pantalla([X, [5.4, 2.7, 3.9, 4.9, 3.3][i] + y0, Z]); anchos[i] = anchos[i] || b.offsetWidth; return { b, i, Z, w: anchos[i] / 2, x: limitar(p.x, anchos[i] / 2 + 6, R.W - anchos[i] / 2 - 6), y: limitar(p.y, 54, R.H - 16) }; }).sort((a, b) => b.Z - a.Z);
      for (let k = 1; k < 5; k++) for (let v = 0; v < 3; v++) for (let j = 0; j < k; j++) { const a = L[j], b = L[k]; if (Math.abs(a.x - b.x) < a.w + b.w + 4 && Math.abs(a.y - b.y) < 52) { if (a.y - 53 > 52) b.y = a.y - 53; else b.x = limitar(a.x + Math.sign(b.x - a.x || 1) * (a.w + b.w + 6), b.w + 6, R.W - b.w - 6); } }
      for (const { b, i, Z, x, y } of L) { altos[i] = altos[i] === undefined ? [x, y] : [mezcla(altos[i][0], x, .25), mezcla(altos[i][1], y, .25)]; b.style.transform = `translate(-50%, -100%) translate(${altos[i][0].toFixed(1)}px, ${altos[i][1].toFixed(1)}px)`; b.style.zIndex = Math.round(Z * 4 + 60); b.classList.toggle('lejos', Z < -1 && i !== actual && i !== destino); }
    }
    function mostrar() {
      if (!M.disponible()) { raiz.classList.add('sin3d'); return; }
      abrir().then(() => { if (ropa() !== ropaHoy) return texturas(); }).then(() => { if (!raf && activa()) { antes = 0; raf = requestAnimationFrame(cuadro); } }).catch(e => { console.error(e); raiz.classList.add('sin3d'); });
    }
    document.addEventListener('visibilitychange', () => { if (activa() && listo && !raf) { antes = 0; raf = requestAnimationFrame(cuadro); } });
    function niveles() { bot.forEach((b, i) => { b.querySelector('.mu-niveles').innerHTML = Array.from({ length: 5 }, (_, k) => `<u class="${k < nivel(i) ? 'on' : ''}"></u>`).join(''); }); }
    niveles();
    return { mostrar, niveles, ir, paso: dt => listo && paso(dt), estado: () => ({ listo, px, pz, giro, actual, destino }) };
  }

  return { vuelo, burrita, isla, disponible: M.disponible, taller: { pantalla, BASE, I, sonar, esc, quieto, colorCampo, florPinta } };
})();
