// 🏮 Escenas interactivas: el libro sobre el escritorio, los farolillos en el agua y el cielo del final.
// Todo se dibuja aquí mismo (CSS 3D y canvas), sin librerías ni internet, y responde al dedo en la tablet.
window.Escenas = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const activa = el => !document.hidden && !!el.closest('.page.active');
  const sonar = (n, ...a) => { try { window.Sound && Sound[n] && Sound[n](...a); } catch (_) { /* sin sonido */ } };
  const fr = x => x - Math.floor(x);

  // ---------- Detalles dibujados ----------
  const ramita = `<svg class="lb-flor" viewBox="0 0 60 80" aria-hidden="true"><g fill="none" stroke="#8a7a60" stroke-width="1" stroke-linecap="round">
    <path d="M30 78C30 60 27 44 31 26"/><path d="M30 58q-10-4-14-13m14 3q9-3 12-11"/>
    ${[[31, 22], [17, 41], [43, 33]].map(([x, y], k) => `<g transform="translate(${x} ${y}) rotate(${k * 37 - 20})">${[0, 72, 144, 216, 288].map(r => `<path transform="rotate(${r})" d="M0 0q-4-6 0-10q4 4 0 10"/>`).join('')}<circle r="1.2" fill="#c9a86a"/></g>`).join('')}
    </g></svg>`;
  const destello = `<svg class="lb-destello" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0Q5.6 4.4 10 5Q5.6 5.6 5 10Q4.4 5.6 0 5Q4.4 4.4 5 0Z" fill="#b39b70"/></svg>`;
  const tintero = `<svg class="mesa-tintero" viewBox="0 0 120 120" aria-hidden="true">
    <defs><linearGradient id="tvid" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8f8a93"/><stop offset=".5" stop-color="#3a3340"/><stop offset="1" stop-color="#17121c"/></linearGradient>
    <radialGradient id="toro" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#e2b35c"/><stop offset="1" stop-color="#8a5a1c"/></radialGradient></defs>
    <rect x="10" y="22" width="96" height="88" rx="22" transform="rotate(-12 58 66)" fill="url(#tvid)"/>
    <rect x="20" y="30" width="30" height="60" rx="12" transform="rotate(-12 58 66)" fill="#fff" opacity=".18"/>
    <circle cx="58" cy="58" r="27" fill="url(#toro)"/><circle cx="58" cy="58" r="17" fill="none" stroke="#9b6a24" stroke-width="2"/><circle cx="58" cy="58" r="8" fill="#f7d98c"/></svg>`;
  const pluma = `<svg class="mesa-pluma" viewBox="0 0 40 300" aria-hidden="true">
    <defs><linearGradient id="pcu" x1="0" x2="1"><stop offset="0" stop-color="#2a2630"/><stop offset=".45" stop-color="#cfc8d4"/><stop offset=".6" stop-color="#ffffff"/><stop offset="1" stop-color="#3a3440"/></linearGradient>
    <linearGradient id="por" x1="0" x2="1"><stop offset="0" stop-color="#7a4f14"/><stop offset=".5" stop-color="#f3d38a"/><stop offset="1" stop-color="#8c5c1a"/></linearGradient></defs>
    <path d="M20 2L27 40L13 40Z" fill="url(#por)"/><path d="M20 4V34" stroke="#5a3a0c" stroke-width="1"/>
    <rect x="12" y="40" width="16" height="44" rx="5" fill="url(#por)"/><path d="M13 52h14M13 62h14M13 72h14" stroke="#7a4f14" stroke-width="1.2"/>
    <path d="M12 84h16l-2 206q-6 8-12 0Z" fill="url(#pcu)"/></svg>`;

  // =====================================================================
  // 📖 El libro sobre el escritorio: se pasa la hoja arrastrando, en 3D.
  // =====================================================================
  function escritorio(raiz, { recuerdos, vineta, final, cierre, nombre }) {
    const n = recuerdos.length;            // hojas 0..n-1 son recuerdos; la hoja n es el cierre
    raiz.innerHTML = `
      <div class="mesa" aria-hidden="true">${tintero}${pluma}</div>
      <div class="libreta" tabindex="0" role="group" aria-roledescription="libro" aria-label="El primer libro. Arrastra la hoja hacia la izquierda para pasarla, o usa las flechas.">
        <div class="lb-plano">
          <div class="lb-pag izq"></div><div class="lb-pag der"></div>
          <div class="lb-hoja" hidden><div class="lb-cara frente"></div><div class="lb-cara dorso"></div></div>
        </div>
      </div>
      <button class="lb-flecha ant" aria-label="Hoja anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></button>
      <button class="lb-flecha sig" aria-label="Hoja siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>
      <p class="lb-ayuda"><span class="lb-dedo" aria-hidden="true"></span>Arrastra a la izquierda</p>
      <p class="lb-sueno" aria-live="polite"></p>`;
    const libreta = raiz.querySelector('.libreta'), izq = raiz.querySelector('.izq'), der = raiz.querySelector('.der');
    const hoja = raiz.querySelector('.lb-hoja'), frente = hoja.querySelector('.frente'), dorso = hoja.querySelector('.dorso');
    const ant = raiz.querySelector('.ant'), sig = raiz.querySelector('.sig'), ayuda = raiz.querySelector('.lb-ayuda'), sueno = raiz.querySelector('.lb-sueno');
    let s = 0, giro = null, escribiendo = null, visto = false;

    const esquinas = `${destello.replace('class="lb-destello"', 'class="lb-destello d1"')}${destello.replace('class="lb-destello"', 'class="lb-destello d2"')}`;
    function izqHTML(k) {
      if (k >= n) return `<div class="lb-in">${esquinas}<p class="lb-mano lb-final">${esc(final)}</p>${ramita}</div>`;
      return `<div class="lb-in">${esquinas}<figure class="lb-sepia">${vineta(k)}</figure>${ramita}</div>`;
    }
    function derHTML(k) {
      if (k >= n) return `<div class="lb-in">${esquinas}<p class="lb-mano">${esc(cierre)}</p><div class="lb-renglones"><i></i><i></i><i></i><i></i></div><p class="lb-num">continuará…</p></div>`;
      const r = recuerdos[k];
      return `<div class="lb-in">${esquinas}<p class="lb-titulo">${esc(r.titulo)}</p><p class="lb-mano lb-texto" data-texto="${esc(r.texto)}">${esc(r.texto)}</p><p class="lb-num">${k + 1} de ${n}</p></div>`;
    }
    function pintar() {
      izq.innerHTML = izqHTML(s); der.innerHTML = derHTML(s);
      ant.disabled = s === 0; sig.disabled = s === n;
      ayuda.classList.toggle('fuera', visto);
    }
    // Al llegar a una hoja: el dibujo aparece como un sueño y la letra se escribe sola.
    function llegar() {
      const fig = izq.querySelector('.lb-sepia, .lb-final');
      if (fig && !reduce) { fig.classList.remove('sueno'); void fig.offsetWidth; fig.classList.add('sueno'); }
      clearInterval(escribiendo);
      const p = der.querySelector('.lb-texto');
      if (p && !reduce) {
        const txt = p.dataset.texto; let k = 0;
        p.textContent = ''; p.classList.add('escribiendo');
        escribiendo = setInterval(() => {
          k += 1 + (Math.random() < 0.3 ? 1 : 0);
          p.textContent = txt.slice(0, k);
          if (k % 3 === 0) sonar('escribir', false);
          if (k >= txt.length) { clearInterval(escribiendo); p.classList.remove('escribiendo'); }
        }, 42);
      }
      sueno.textContent = s >= n ? `«${nombre}»  Y ahora viene la parte que todavía no está escrita…` : '';
    }
    function sombra(el, v) { el.style.setProperty('--luz', v.toFixed(3)); }
    function empezar(dir) {
      if (giro || (dir > 0 && s >= n) || (dir < 0 && s <= 0)) return false;
      const k = s + dir;
      if (dir > 0) { frente.innerHTML = derHTML(s); dorso.innerHTML = izqHTML(k); der.innerHTML = derHTML(k); }
      else { frente.innerHTML = derHTML(k); dorso.innerHTML = izqHTML(s); izq.innerHTML = izqHTML(k); }
      hoja.hidden = false; hoja.style.transition = 'none';
      giro = { dir, k, p: 0 };
      mover(0); sonar('page');
      return true;
    }
    function mover(p) {
      giro.p = p;
      const ang = giro.dir > 0 ? -180 * p : -180 * (1 - p);
      hoja.style.transform = `rotateY(${ang}deg)`;
      const alza = Math.sin(Math.abs(ang) / 180 * Math.PI);
      sombra(frente, Math.min(1, Math.abs(ang) / 90) * 0.5); sombra(dorso, Math.max(0, 1 - Math.abs(ang) / 180) * 0.5);
      hoja.style.setProperty('--alza', alza.toFixed(3));
    }
    function terminar(ok, ms = 520) {
      const g = giro;
      hoja.style.transition = `transform ${reduce ? 1 : ms}ms cubic-bezier(.25,.7,.35,1)`;
      mover(ok ? 1 : 0);
      setTimeout(() => {
        hoja.hidden = true; hoja.style.transition = 'none'; giro = null;
        if (ok) { s = g.k; visto = true; }
        pintar(); if (ok) llegar();
      }, (reduce ? 1 : ms) + 30);
    }
    const pasar = dir => { if (empezar(dir)) { void hoja.offsetWidth; terminar(true, 760); } };

    // Arrastre con el dedo (no se pelea con el pase de página del libro grande)
    let d = null;
    libreta.addEventListener('pointerdown', e => {
      if (giro || (e.pointerType === 'mouse' && e.button !== 0)) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), on: false };
    });
    libreta.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.2) { d = null; return; }
        if (!empezar(dx < 0 ? 1 : -1)) { d = null; return; }
        d.on = true; try { libreta.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
      }
      e.preventDefault();
      const ancho = libreta.clientWidth * 0.55;
      mover(Math.max(0, Math.min(1, (giro.dir > 0 ? -dx : dx) / ancho)));
      d.ux = e.clientX;
    });
    const soltar = e => {
      if (!d || e.pointerId !== d.id) return;
      const q = d; d = null;
      if (!q.on) {                                       // un toque: derecha pasa, izquierda devuelve
        const r = libreta.getBoundingClientRect();
        pasar(e.clientX > r.left + r.width / 2 ? 1 : -1);
        return;
      }
      if (!giro) return;
      const v = ((q.ux ?? q.x) - q.x) / Math.max(1, performance.now() - q.t);
      terminar(giro.p > 0.3 || (giro.dir > 0 ? v < -0.4 : v > 0.4));
    };
    libreta.addEventListener('pointerup', soltar);
    libreta.addEventListener('pointercancel', e => { if (d && d.on && giro) terminar(false); d = null; });
    libreta.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); pasar(e.key === 'ArrowRight' ? 1 : -1); }
    });
    ant.onclick = () => pasar(-1); sig.onclick = () => pasar(1);
    pintar();
    return { mostrar() { if (!raiz.dataset.visto) { raiz.dataset.visto = 1; llegar(); } } };
  }

  // =====================================================================
  // 🏮 Farolillos: canvas con agua, montañas de Medellín y faroles al cielo.
  // =====================================================================
  function farolPapel(g, x, y, s, luz, t, semilla) {
    // farolillo de agua: base de madera y papel con la punta redondeada
    const w = s * 0.62, h = s * 0.9, parp = 0.9 + 0.1 * Math.sin(t * 7 + semilla * 13) * Math.sin(t * 3.1 + semilla);
    g.save();
    g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, s * 1.5);
    halo.addColorStop(0, `rgba(255,190,110,${0.42 * luz * parp})`); halo.addColorStop(1, 'rgba(255,150,60,0)');
    g.fillStyle = halo; g.fillRect(x - s * 1.5, y - h * 0.5 - s * 1.5, s * 3, s * 3);
    g.restore();
    const papel = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    papel.addColorStop(0, `rgba(240,160,70,${luz})`); papel.addColorStop(0.5, `rgba(255,${236 + 14 * parp | 0},190,${luz})`); papel.addColorStop(1, `rgba(236,150,64,${luz})`);
    g.beginPath();
    g.moveTo(x - w / 2, y - s * 0.08);
    g.lineTo(x - w / 2, y - h + w / 2);
    g.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
    g.lineTo(x + w / 2, y - s * 0.08); g.closePath();
    g.fillStyle = papel; g.fill();
    if (s > 14) {
      g.strokeStyle = `rgba(150,90,40,${0.45 * luz})`; g.lineWidth = Math.max(0.6, s * 0.012); g.stroke();
      g.strokeStyle = `rgba(120,70,30,${0.3 * luz})`;
      for (let k = 0; k < 4; k++) {                           // renglones escritos
        const yy = y - h * 0.62 + k * h * 0.12, ww = w * (0.5 - (k % 2) * 0.12);
        g.beginPath(); g.moveTo(x - ww / 2, yy); g.lineTo(x + ww / 2, yy); g.stroke();
      }
    }
    g.fillStyle = `rgba(78,52,40,${luz})`;
    g.fillRect(x - w * 0.6, y - s * 0.1, w * 1.2, s * 0.12);
  }
  function farolCielo(g, x, y, s, a, t, semilla) {
    const parp = 0.85 + 0.15 * Math.sin(t * 5 + semilla * 7);
    g.save(); g.globalCompositeOperation = 'lighter';
    const halo = g.createRadialGradient(x, y, 0, x, y, s * 2.2);
    halo.addColorStop(0, `rgba(255,170,80,${0.35 * a * parp})`); halo.addColorStop(1, 'rgba(255,120,40,0)');
    g.fillStyle = halo; g.fillRect(x - s * 2.2, y - s * 2.2, s * 4.4, s * 4.4);
    g.restore();
    const cuerpo = g.createRadialGradient(x, y + s * 0.3, s * 0.1, x, y, s);
    cuerpo.addColorStop(0, `rgba(255,236,170,${a})`); cuerpo.addColorStop(0.6, `rgba(250,150,60,${a})`); cuerpo.addColorStop(1, `rgba(200,80,30,${a * 0.9})`);
    g.fillStyle = cuerpo;
    g.beginPath(); g.moveTo(x - s * 0.55, y + s * 0.6);
    g.quadraticCurveTo(x - s * 0.8, y - s * 0.5, x, y - s * 0.75);
    g.quadraticCurveTo(x + s * 0.8, y - s * 0.5, x + s * 0.55, y + s * 0.6); g.closePath(); g.fill();
  }
  function lienzo(canvas, alDibujar) {
    const g = canvas.getContext('2d');
    let W = 0, H = 0, raf = 0, t0 = performance.now();
    const medir = () => {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    new ResizeObserver(medir).observe(canvas); medir();
    const bucle = now => {
      raf = requestAnimationFrame(bucle);
      if (!W || !activa(canvas)) return;
      alDibujar(g, W, H, (now - t0) / 1000);
    };
    raf = requestAnimationFrame(bucle);
    return { dibujarYa() { if (W) alDibujar(g, W, H, (performance.now() - t0) / 1000); } };
  }

  function estanque(raiz, { textos, titulo }) {
    raiz.insertAdjacentHTML('afterbegin', `<canvas class="est-lienzo" aria-hidden="true"></canvas>
      <div class="est-dialogo" hidden><b></b><p></p><span aria-hidden="true">✦</span></div>
      <p class="est-vacio">El agua está quieta, esperando su primer farolillo…</p>`);
    const canvas = raiz.querySelector('canvas'), dialogo = raiz.querySelector('.est-dialogo'), vacio = raiz.querySelector('.est-vacio');
    let faroles = [], camX = 0, meta = 0, ultimo = [], ocultar;
    const estrellas = Array.from({ length: 70 }, (_, i) => [fr(i * 0.618), fr(i * 0.377) * 0.38, 0.4 + fr(i * 0.71) * 1.1, i]);
    const cielo = Array.from({ length: 26 }, (_, i) => ({ x: (fr(i * 0.43) * 2 - 1) * 9, z: 9 + fr(i * 0.71) * 22, y: fr(i * 0.29) * 5, v: 0.05 + fr(i * 0.53) * 0.08, sem: i }));
    const sierra = k => Array.from({ length: 34 }, (_, i) => 0.5 + 0.5 * Math.sin(i * (0.7 + k * 0.4) + k * 3) * Math.cos(i * 0.23 + k));
    const montes = [sierra(0), sierra(1)];
    const luces = Array.from({ length: 140 }, (_, i) => [fr(i * 0.618 + 0.1), fr(i * 0.31), i]);
    const lugar = i => { const z = 2.1 + 5.2 * fr(i * 0.618 + 0.17); return { x: (fr(i * 0.382 + 0.5) * 2 - 1) * (0.28 + z * 0.3), z }; };

    function actualizar(lista, nuevo) {
      faroles = lista.map((txt, i) => {
        const viejo = faroles[i], fin = lugar(i);
        if (viejo && viejo.txt === txt) return Object.assign(viejo, { fin });
        const recien = nuevo && i === lista.length - 1;
        return { txt, i, fin, x: recien ? 0 : fin.x, z: recien ? 1.05 : fin.z, desde: recien ? performance.now() : 0 };
      });
      vacio.hidden = faroles.length > 0;
      if (nuevo) { sonar('agua'); }
      pantalla.dibujarYa();
    }
    function hablar(f) {
      clearTimeout(ocultar);
      dialogo.querySelector('b').textContent = titulo;
      dialogo.querySelector('p').textContent = f.txt;
      dialogo.hidden = false; dialogo.classList.remove('entra'); void dialogo.offsetWidth; dialogo.classList.add('entra');
      ocultar = setTimeout(() => { dialogo.hidden = true; }, 7000);
      sonar('soft');
    }

    const pantalla = lienzo(canvas, (g, W, H, t) => {
      camX += (meta + Math.sin(t * 0.06) * 0.12 - camX) * 0.06;
      const hy = H * 0.43, F = W * 0.85, alto = 0.55;
      const P = (x, y, z) => [W / 2 + (x - camX) * F / z, hy + (alto - y) * F / z];
      // cielo
      const c = g.createLinearGradient(0, 0, 0, hy);
      c.addColorStop(0, '#120e2e'); c.addColorStop(0.7, '#2a2160'); c.addColorStop(1, '#5a3f78');
      g.fillStyle = c; g.fillRect(0, 0, W, hy + 1);
      for (const [x, y, r, k] of estrellas) {
        g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.3 + k * 2.1);
        g.fillStyle = '#fff3cf'; g.fillRect(((x * W - camX * 6) % W + W) % W, y * H, r, r);
      }
      g.globalAlpha = 1;
      // faroles que suben al cielo, detrás de las montañas
      const lejos = [];
      for (const l of cielo) {
        l.y += l.v * (1 / 60) * (reduce ? 0.2 : 1);
        if (l.y > 6.5) { l.y = -0.2; l.x = (Math.random() * 2 - 1) * 9; }
        lejos.push(l);
      }
      lejos.sort((a, b) => b.z - a.z).forEach(l => {
        const [sx, sy] = P(l.x, l.y + 0.3, l.z);
        if (sy < hy + 4) farolCielo(g, sx, sy, Math.max(1.2, 0.16 * F / l.z), Math.min(1, (6.5 - l.y) / 2), t, l.sem);
      });
      // montañas con las luces del valle
      montes.forEach((m, k) => {
        g.fillStyle = k ? '#1d1745' : '#2a2160';
        g.beginPath(); g.moveTo(0, hy + 1);
        m.forEach((v, i) => g.lineTo(i / (m.length - 1) * W - camX * (k ? 10 : 5), hy - (k ? 0.035 : 0.07) * H - v * (k ? 0.05 : 0.06) * H));
        g.lineTo(W, hy + 1); g.closePath(); g.fill();
      });
      for (const [x, y, k] of luces) {
        g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + k);
        g.fillStyle = k % 5 ? '#ffcf7a' : '#ff9fb8';
        g.fillRect(((x * W - camX * 12) % W + W) % W, hy - 2 - y * H * 0.035, 1.4, 1.4);
      }
      g.globalAlpha = 1;
      // agua
      const a = g.createLinearGradient(0, hy, 0, H);
      a.addColorStop(0, '#2b2257'); a.addColorStop(0.35, '#1a1540'); a.addColorStop(1, '#0e0b26');
      g.fillStyle = a; g.fillRect(0, hy, W, H - hy);
      for (const [x, y, k] of luces) {                           // reflejo del valle
        if (k % 3) continue;
        g.globalAlpha = 0.18 + 0.12 * Math.sin(t * 2.4 + k);
        g.fillStyle = '#ffc979';
        g.fillRect(((x * W - camX * 12) % W + W) % W - 0.5, hy + 2 + y * 6, 1.2, 4 + y * 14);
      }
      g.globalAlpha = 1;
      g.strokeStyle = '#8e86d8';
      for (let j = 0; j < 46; j++) {                              // ondas
        const z = 1.1 * Math.pow(1.075, j), [, sy] = P(0, 0, z);
        if (sy < hy || sy > H) continue;
        const largo = F / z * 0.12;
        g.lineWidth = Math.max(0.5, 1.6 / z);
        for (let k = 0; k < 5; k++) {
          const wx = (fr(j * 0.37 + k * 0.61) * 2 - 1) * z * 1.1 + Math.sin(t * 0.4 + j + k) * 0.08;
          const [sx] = P(wx, 0, z);
          g.globalAlpha = Math.max(0, 0.22 + 0.18 * Math.sin(t * 1.6 + j * 1.7 + k * 2.3)) * Math.min(1, 3 / z);
          g.beginPath(); g.moveTo(sx - largo, sy); g.lineTo(sx + largo, sy); g.stroke();
        }
      }
      g.globalAlpha = 1;
      // farolillos del agua, de lejos a cerca, con su reflejo
      const ahora = performance.now();
      ultimo = [];
      [...faroles].sort((p, q) => q.z - p.z).forEach(f => {
        if (f.desde) {
          const k = Math.min(1, (ahora - f.desde) / 6500), e = 1 - Math.pow(1 - k, 3);
          f.x = f.fin.x * e; f.z = 1.05 + (f.fin.z - 1.05) * e;
          if (k >= 1) f.desde = 0;
        }
        const x = f.x + Math.sin(t * 0.35 + f.i * 1.9) * 0.05, z = f.z + Math.sin(t * 0.21 + f.i) * 0.08;
        const [sx, sy] = P(x, 0, z), sz = 0.42 * F / z * 0.55;
        if (sx < -sz * 2 || sx > W + sz * 2) return;
        g.save();                                                  // reflejo
        g.translate(sx + Math.sin(t * 2 + f.i) * sz * 0.03, sy);
        g.scale(1, -0.55); g.globalAlpha = 0.28;
        farolPapel(g, 0, 0, sz, 1, t, f.i);
        g.restore();
        const bob = Math.sin(t * 1.4 + f.i * 2.3) * sz * 0.02;
        farolPapel(g, sx, sy + bob, sz, 1, t, f.i);
        ultimo.push({ f, x: sx, y: sy - sz * 0.45, r: Math.max(26, sz * 0.6) });
      });
    });

    // Arrastrar mueve un poquito la mirada; un toque sobre un farolillo lee lo que tiene escrito.
    let p = null;
    canvas.addEventListener('pointerdown', e => { p = { x: e.clientX, y: e.clientY, m: meta, mov: false }; try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } });
    canvas.addEventListener('pointermove', e => {
      if (!p) return;
      const dx = e.clientX - p.x;
      if (Math.abs(dx) > 6) p.mov = true;
      meta = Math.max(-0.7, Math.min(0.7, p.m - dx / canvas.clientWidth * 1.4));
    });
    canvas.addEventListener('pointerup', e => {
      const q = p; p = null;
      if (!q || q.mov) return;
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const toc = ultimo.filter(o => Math.hypot(o.x - x, o.y - y) < o.r).sort((a, b) => b.r - a.r)[0];
      if (toc) hablar(toc.f); else dialogo.hidden = true;
    });
    dialogo.addEventListener('click', () => { dialogo.hidden = true; });
    actualizar(textos());
    return { actualizar };
  }

  // =====================================================================
  // 🌌 El cielo del final: sus farolillos suben, y la escena sigue al dedo.
  // =====================================================================
  function cieloFinal(noche, cuantos) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cielo-faroles'; canvas.setAttribute('aria-hidden', 'true');
    noche.insertBefore(canvas, noche.querySelector('.couple'));
    let suben = [], px = 0, meta = 0;
    const nacer = (x, y, i) => ({ x, y, s: 5 + fr(i * 0.37) * 6, v: 9 + fr(i * 0.61) * 10, sem: i, a: 0 });
    const llenar = () => { const n = Math.max(7, Math.min(24, cuantos())); suben = Array.from({ length: n }, (_, i) => nacer(fr(i * 0.618 + 0.05), 0.55 + fr(i * 0.41) * 0.5, i)); };
    llenar();
    lienzo(canvas, (g, W, H, t) => {
      g.clearRect(0, 0, W, H);
      px += (meta - px) * 0.05;
      noche.style.setProperty('--px', px.toFixed(3));
      for (const f of suben) {
        f.y -= f.v / H * (1 / 60) * (reduce ? 0.2 : 1);
        f.a = Math.min(1, f.a + 0.01);
        if (f.y < -0.1) { f.y = 1.05; f.x = fr(Math.random() + f.sem * 0.618); f.a = 0; }
        farolCielo(g, f.x * W + Math.sin(t * 0.5 + f.sem) * 6 - px * 18, f.y * H, f.s, f.a * Math.min(1, f.y * 3), t, f.sem);
      }
    });
    noche.addEventListener('pointermove', e => {
      const r = noche.getBoundingClientRect();
      meta = ((e.clientX - r.left) / r.width - 0.5) * 2;
    });
    noche.addEventListener('pointerleave', () => { meta = 0; });
    noche.addEventListener('click', e => {                       // un toque suelta otro farolillo al cielo
      const r = noche.getBoundingClientRect();
      suben.push(nacer((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, suben.length + 7));
      if (suben.length > 40) suben.shift();
      sonar('soft');
    });
    return { llenar };
  }

  // =====================================================================
  // 💋 El lacre: se arrastra con el dedo hasta el pacto para sellarlo.
  // =====================================================================
  function lacre(token, { destino, alSellar }) {
    let d = null;
    token.addEventListener('pointerdown', e => {
      d = { id: e.pointerId, x: e.clientX, y: e.clientY };
      token.classList.add('cogido'); try { token.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } e.preventDefault();
    });
    token.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      token.style.translate = `${e.clientX - d.x}px ${e.clientY - d.y}px`;
      const r = destino().getBoundingClientRect();
      token.classList.toggle('encima', e.clientY > r.top && e.clientY < r.bottom && e.clientX > r.left && e.clientX < r.right);
    });
    const fin = e => {
      if (!d || e.pointerId !== d.id) return;
      const movio = Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10, encima = token.classList.contains('encima');
      d = null; token.classList.remove('cogido', 'encima');
      if (encima) { token.classList.add('estampado'); alSellar(); return; }
      token.style.translate = '';
      if (!movio) { token.classList.remove('pista'); void token.offsetWidth; token.classList.add('pista'); }
    };
    token.addEventListener('pointerup', fin);
    token.addEventListener('pointercancel', fin);
    token.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); token.classList.add('estampado'); alSellar(); } });
  }

  const adornos = tintero + pluma + ramita.replace("lb-flor", "mesa-flor");
  return { escritorio, estanque, cieloFinal, lacre, adornos };
})();
