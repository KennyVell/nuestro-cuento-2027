// 📸 El álbum: cámara con temporizador, guardado en el dispositivo (IndexedDB) y collage para compartir.
// Las fotos nunca salen del iPad, a menos que ustedes las compartan.
(function () {
  let dbName = 'nuestro-cuento-2027', dbp = null, mem = null;
  const urls = new Map();

  const pedir = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

  function db() {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        const r = indexedDB.open(dbName, 1);
        r.onupgradeneeded = () => r.result.createObjectStore('fotos', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      }).catch(() => { mem = mem || new Map(); return null; });   // sin almacenamiento: al menos en memoria
    }
    return dbp;
  }

  async function guardar(rec) {
    const d = await db();
    if (!d) { mem.set(rec.id, rec); return; }
    await new Promise((res, rej) => {
      const tx = d.transaction('fotos', 'readwrite');
      tx.objectStore('fotos').put(rec);
      tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error);
    });
  }

  async function todas() {
    const d = await db();
    const a = d ? await pedir(d.transaction('fotos').objectStore('fotos').getAll()) : [...mem.values()];
    return a.sort((x, y) => x.n - y.n);
  }

  async function borrar(id) {
    const d = await db();
    if (d) await pedir(d.transaction('fotos', 'readwrite').objectStore('fotos').delete(id)); else mem.delete(id);
    if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
  }

  async function vaciar() {
    const d = await db();
    if (d) await pedir(d.transaction('fotos', 'readwrite').objectStore('fotos').clear()); else mem.clear();
    urls.forEach(u => URL.revokeObjectURL(u)); urls.clear();
  }

  function url(f) {
    if (!urls.has(f.id)) urls.set(f.id, URL.createObjectURL(new Blob([f.buf], { type: f.type })));
    return urls.get(f.id);
  }

  function cargar(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('imagen')); i.src = src; });
  }
  const aBlob = (cv, q = 0.86) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('canvas')), 'image/jpeg', q));

  // Reduce la foto (máx. 1600 px) para que el álbum sea liviano
  async function agregar(blob, reto = '') {
    const nueva = async (b, w, h) => {
      const rec = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: Date.now() + Math.random(), nota: '', reto, w, h, type: 'image/jpeg', buf: await new Response(b).arrayBuffer() };
      await guardar(rec);
      return rec;
    };
    if (blob.medida) return nueva(blob, ...blob.medida);      // la cámara del cuento ya la entrega lista
    const u = URL.createObjectURL(blob);
    try {
      const img = await cargar(u);
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      return await nueva(await aBlob(cv), cv.width, cv.height);
    } finally { URL.revokeObjectURL(u); }
  }

  // ---------- Cámara dentro del cuento ----------
  // Devuelve una foto (Blob) o null si se cierra.
  function camara(titulo = 'Una foto para el cuento') {
    return new Promise(resolve => {
      const el = document.createElement('div');
      el.className = 'cam'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cámara');
      el.innerHTML = `
        <p class="cam-t"></p>
        <div class="cam-v"><video playsinline muted autoplay></video><canvas role="img" aria-label="La foto que acabas de tomar" hidden></canvas><div class="cam-n" aria-live="assertive"></div><div class="cam-f"></div></div>
        <div class="cam-b" data-modo="vivo">
          <button data-a="cerrar" aria-label="Cerrar la cámara">${Arte.icono("cerrar")}</button>
          <button data-a="tiempo" aria-label="Temporizador">${Arte.icono("tiempo")} 3 s</button>
          <button data-a="foto" class="disparo" aria-label="Tomar la foto"></button>
          <button data-a="girar" aria-label="Cambiar de cámara">${Arte.icono("girar")} Girar</button>
        </div>
        <div class="cam-b" data-modo="lista" hidden>
          <button data-a="repetir">${Arte.icono("repetir")} Otra vez</button>
          <button data-a="usar" class="si">Me encanta ${Arte.icono("amor")}</button>
        </div>
        <div class="cam-b cam-e" data-modo="error" hidden>
          <p>No pude abrir la cámara aquí adentro. Usemos la del dispositivo:</p>
          <label class="btn gold">Abrir la cámara<input type="file" accept="image/*" capture="user"></label>
          <button data-a="cerrar">Cerrar</button>
        </div>`;
      el.querySelector('.cam-t').textContent = titulo;
      document.body.appendChild(el);

      const video = el.querySelector('video'), foto = el.querySelector('canvas'), num = el.querySelector('.cam-n');
      let stream = null, lado = 'user', espera = 3, lista = null, eligiendo = false, contando = false, cerrado = false, turno = 0;
      const modo = m => el.querySelectorAll('[data-modo]').forEach(x => { x.hidden = x.dataset.modo !== m; });
      const parar = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };

      function fin(r) {
        if (cerrado) return;
        cerrado = true; parar();
        document.removeEventListener('keydown', tecla, true);
        el.remove(); resolve(r);
      }
      const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); fin(null); } };
      document.addEventListener('keydown', tecla, true);

      async function abrir() {
        const yo = ++turno;
        parar();
        try {
          const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: lado, width: { ideal: 1920 }, height: { ideal: 1440 } } });
          if (cerrado || yo !== turno) { s.getTracks().forEach(t => t.stop()); return; }
          stream = s;
          video.srcObject = s; video.classList.toggle('espejo', lado === 'user');
          await video.play().catch(() => {});
        } catch (_) { if (!cerrado && yo === turno) { video.hidden = true; modo('error'); } }
      }

      async function disparar() {
        if (contando || !stream || !video.videoWidth) return;
        contando = true;
        for (let i = espera; i > 0 && !cerrado; i--) {
          num.textContent = i; num.classList.remove('late'); void num.offsetWidth; num.classList.add('late');
          if (window.Sound) Sound.soft();
          await new Promise(r => setTimeout(r, 1000));
        }
        num.textContent = ''; contando = false;
        if (cerrado || !video.videoWidth) return;
        const k = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
        foto.width = Math.round(video.videoWidth * k); foto.height = Math.round(video.videoHeight * k);
        foto.getContext('2d').drawImage(video, 0, 0, foto.width, foto.height);
        foto.hidden = false; video.hidden = true; modo('lista');           // la foto y los botones salen de una
        const f = el.querySelector('.cam-f'); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash');
        if (window.Sound) Sound.shutter();
        // …y se comprime por detrás, mientras deciden si les encanta
        const medida = [foto.width, foto.height];
        lista = new Promise(r => setTimeout(r, 60)).then(() => aBlob(foto, 0.9)).then(b => Object.assign(b, { medida }));
        lista.catch(() => {});
      }
      function otraVez() {
        lista = null; foto.hidden = true; video.hidden = false; modo('vivo'); video.play().catch(() => {});
      }
      async function usar() {
        if (eligiendo || !lista) return;
        eligiendo = true;
        try { fin(await lista); } catch (_) { Cuento.decir('Esa foto no se pudo guardar. Tómenla otra vez.'); otraVez(); }
        eligiendo = false;
      }

      el.addEventListener('click', e => {
        const b = e.target.closest('[data-a]');
        if (!b) return;
        const a = b.dataset.a;
        if (a === 'cerrar') fin(null);
        if (a === 'tiempo' && !contando) { espera = espera === 3 ? 10 : espera === 10 ? 0 : 3; b.innerHTML = Arte.icono('tiempo') + (espera ? ` ${espera} s` : ' Ya'); }
        if (a === 'girar' && !contando) { lado = lado === 'user' ? 'environment' : 'user'; abrir(); }
        if (a === 'foto') disparar();
        if (a === 'usar') usar();
        if (a === 'repetir' && !eligiendo) otraVez();
      });
      el.querySelector('input').addEventListener('change', e => { if (e.target.files[0]) fin(e.target.files[0]); });

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) abrir(); else modo('error');
    });
  }

  // ---------- Collage para compartir ----------
  function renglones(g, texto, ancho, max) {
    const out = []; let l = '';
    for (const w of texto.trim().split(/\s+/)) {
      const t = l ? l + ' ' + w : w;
      if (g.measureText(t).width > ancho && l) { out.push(l); l = w; } else l = t;
    }
    if (l) out.push(l);
    if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].replace(/.{0,2}$/, '…'); }
    return out;
  }

  // Premio de la tarjeta llena: hoja crema, marco dorado con rosas en las esquinas y los seis sellos al pie
  async function marcoDorado(g, W, H, sellos) {
    const dib = async (svg, x, y, l, giro = 0) => { try { const i = await cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${l}" height="${l}" style="color:#a3265a" `))); g.save(); g.translate(x, y); g.rotate(giro); g.drawImage(i, -l / 2, -l / 2, l, l); g.restore(); } catch (_) { /* sin dibujo */ } };
    g.fillStyle = '#46291f'; g.fillRect(0, 0, W, H);
    const oro = g.createLinearGradient(0, 0, W, H); ['#c9973a', '#f8dc94', '#d9a648', '#fbe6ad', '#c9973a'].forEach((c, i) => oro.addColorStop(i / 4, c));
    const caja = (m, r) => { g.beginPath(); g.roundRect ? g.roundRect(m, m, W - 2 * m, H - 2 * m, r) : g.rect(m, m, W - 2 * m, H - 2 * m); };
    g.fillStyle = oro; caja(14, 30); g.fill(); g.fillStyle = '#fcf3df'; caja(32, 18); g.fill();
    g.strokeStyle = oro; g.lineWidth = 3; caja(44, 12); g.stroke(); g.lineWidth = 1.5; caja(51, 8); g.stroke();
    for (const [x, y, a] of [[62, 62, -.5], [W - 62, 62, .5], [62, H - 62, .4], [W - 62, H - 62, -.4]]) { g.fillStyle = '#fcf3df'; g.beginPath(); g.arc(x, y, 52, 0, 7); g.fill(); await dib(Arte.dibujito('rosa'), x, y, 92, a); }
    const l = 128, paso = 146, x0 = W / 2 - paso * (sellos.length - 1) / 2; for (let i = 0; i < sellos.length; i++) await dib(sellos[i], x0 + i * paso, H - 212, l, [-.15, .1, -.07, .13, -.11, .08][i % 6]);
  }

  async function collage(fotos, { titulo, fecha, firma, dibujo, sellos }) {
    try { await Promise.all(['700 84px "Cormorant Garamond"', '700 44px Caveat'].map(f => document.fonts.load(f))); } catch (_) { /* usa las del sistema */ }
    const W = 1080, M = 64, GAP = 36, cols = fotos.length === 1 ? 1 : 2, P = 20;
    const cw = cols === 1 ? 760 : (W - 2 * M - GAP) / 2, x0 = cols === 1 ? (W - cw) / 2 : M;
    const medir = document.createElement('canvas').getContext('2d');
    medir.font = '700 40px Caveat, cursive';
    const alto = Array(cols).fill(470), cajas = [];
    for (const f of fotos) {
      const c = alto.indexOf(Math.min(...alto)), ih = (cw - 2 * P) * f.h / f.w;
      const notas = f.nota.trim() ? renglones(medir, f.nota, cw - 2 * P, 4) : [];
      const h = P + ih + (notas.length ? 24 + notas.length * 42 + 14 : 56);
      cajas.push({ f, x: x0 + c * (cw + GAP), y: alto[c], h, ih, notas });
      alto[c] += h + GAP;
    }
    const H = Math.max(...alto) + (sellos ? 330 : 130), k = Math.min(1, 12000 / H);
    const cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    const g = cv.getContext('2d'); g.scale(k, k);
    const fondo = g.createLinearGradient(0, 0, 0, H); fondo.addColorStop(0, '#3a2d7a'); fondo.addColorStop(.5, '#1b1440'); fondo.addColorStop(1, '#120d2e');
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    if (sellos) await marcoDorado(g, W, H, sellos);
    else for (let i = 0; i < H / 8; i++) {
      g.globalAlpha = .3 + Math.random() * .6; g.fillStyle = '#fff1cf';
      g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 2 + .4, 0, 7); g.fill();
    }
    g.globalAlpha = 1; g.textAlign = 'center';
    try {
      const svg = dibujo.replace('<svg ', '<svg width="400" height="270" ');
      g.drawImage(await cargar('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)), W / 2 - (sellos ? 155 : 170), sellos ? 64 : 24, sellos ? 310 : 340, sellos ? 209 : 230);
    } catch (_) { /* sin dibujo */ }
    g.fillStyle = sellos ? '#7a2f49' : '#f5c96a'; g.font = '700 84px "Cormorant Garamond", Georgia, serif'; g.fillText(titulo, W / 2, 340);
    g.fillStyle = sellos ? '#8a6114' : '#f8b9cc'; g.font = '700 44px Caveat, cursive'; g.fillText(fecha, W / 2, 402);
    let j = 0;
    for (const b of cajas) {
      const img = await cargar(url(b.f));
      g.save();
      g.translate(b.x + cw / 2, b.y + b.h / 2); g.rotate((j++ % 2 ? 1 : -1) * .012);
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 10;
      g.fillStyle = '#fffdf7'; g.fillRect(-cw / 2, -b.h / 2, cw, b.h);
      g.shadowColor = 'transparent';
      g.drawImage(img, -cw / 2 + P, -b.h / 2 + P, cw - 2 * P, b.ih);
      g.fillStyle = j % 2 ? '#f2c967aa' : '#f28fadaa';
      g.fillRect(-56, -b.h / 2 - 9, 112, 26);
      g.fillStyle = '#2e2a6b'; g.font = '700 40px Caveat, cursive';
      b.notas.forEach((t, i) => g.fillText(t, 0, -b.h / 2 + P + b.ih + 50 + i * 42));
      g.restore();
    }
    g.fillStyle = sellos ? '#7a2f49' : '#f5c96a'; g.font = '700 46px Caveat, cursive'; g.fillText(firma, W / 2, H - (sellos ? 92 : 62));
    return aBlob(cv, 0.9);
  }

  // ---------- Para el respaldo ----------
  const aTexto = f => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error);
    r.readAsDataURL(new Blob([f.buf], { type: f.type }));
  });
  function deTexto({ data, ...f }) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(data);
    if (!m) throw new Error('foto');
    const bin = atob(m[2]), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return { id: String(f.id), n: +f.n || 0, nota: String(f.nota || ''), reto: String(f.reto || ''), w: +f.w || 4, h: +f.h || 3, type: m[1], buf: u.buffer };
  }

  window.Fotos = { usar(n) { dbName = n; dbp = null; }, todas, guardar, agregar, borrar, vaciar, url, camara, collage, aTexto, deTexto, enDisco: async () => !!(await db()) };
})();
