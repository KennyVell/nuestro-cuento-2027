// 🎵 Piano de fondo y efectos, con muestras locales y Web Audio.
(function () {
  const KEY = 'nuestro-cuento-2027:sonido';
  let ctx, master, mezcla, musicGain, sfxGain, on = localStorage.getItem(KEY) !== 'off';
  let playing = false, timer = null, nextBar = 0, bar = 0;

  const f = m => 440 * Math.pow(2, (m - 69) / 12);

  // En iPad/iPhone el Web Audio sale por el canal «ambiente», que se calla con el modo silencio.
  // Pedimos el canal de «reproducción» (Safari 17+) y, para los más viejitos, mantenemos sonando
  // un <audio> mudo, que hace que Safari trate la página como reproductor de música.
  let mudo;
  function canalMusica() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!mudo) {
      const r = 8000, n = r / 2, b = new ArrayBuffer(44 + n * 2), v = new DataView(b);
      const s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true);
      v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, r, true); v.setUint32(28, r * 2, true);
      v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
      mudo = document.createElement('audio');
      mudo.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
      mudo.loop = true; mudo.preload = 'auto';
      mudo.setAttribute('playsinline', ''); mudo.setAttribute('x-webkit-airplay', 'deny');
    }
    if (mudo.paused) { const p = mudo.play(); if (p && p.catch) p.catch(() => {}); }
  }

  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(comp);
    const reverb = ctx.createConvolver(); reverb.buffer = impulse(3.2, 2.6);
    const rg = ctx.createGain(); rg.gain.value = 0.5; reverb.connect(rg); rg.connect(master);
    musicGain = ctx.createGain(); musicGain.gain.value = 0;
    mezcla = ctx.createGain(); musicGain.connect(mezcla); mezcla.connect(master); mezcla.connect(reverb);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.55; sfxGain.connect(master); sfxGain.connect(reverb);
    return true;
  }

  function impulse(sec, decay) {
    const r = ctx.sampleRate, l = Math.floor(r * sec), b = ctx.createBuffer(2, l, r);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < l; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / l, decay);
    }
    return b;
  }

  // Campanita tipo caja musical
  function bell(m, t, dur = 1.8, vol = 0.16, dest = musicGain) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(dest);
    [[1, 1], [2.01, 0.22], [3.98, 0.06]].forEach(([mult, amp]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f(m) * mult; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t); o.stop(t + dur + 0.05);
    });
  }

  // Colchón suave de acordes
  function pad(notes, t, dur, vol = 0.03, dest = musicGain) {
    notes.forEach(m => {
      const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = f(m); o.detune.value = (Math.random() - 0.5) * 8;
      fl.type = 'lowpass'; fl.frequency.value = 900;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.35);
      g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(fl); fl.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur + 0.1);
    });
  }

  function noise(t, dur, from, to, vol, type = 'bandpass') {
    const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = b; fl.type = type; fl.Q.value = 0.8;
    fl.frequency.setValueAtTime(from, t); fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(sfxGain); src.start(t); src.stop(t + dur);
  }

  // 🎹 Piano sintetizado: armónicos ligeramente inarmónicos (como cuerdas reales),
  // dos cuerdas un pelín desafinadas, golpe de martillo y un brillo que se apaga.
  function synthPiano(m, t, vel = 0.7, dur = 3, dest = musicGain) {
    const fr = f(m);
    const out = ctx.createGain(); out.gain.value = vel * 0.13;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4;
    lp.frequency.setValueAtTime(Math.min(fr * 7 + vel * 2600, 12000), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(fr * 2.2, 300), t + 1.6);
    let node = out;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner(); pan.pan.value = Math.max(-0.6, Math.min(0.6, (m - 64) / 40));
      out.connect(pan); node = pan;
    }
    lp.connect(out); node.connect(dest);
    const life = Math.min(Math.max(dur, 1.2) + 1.2, 7);
    const base = Math.min(4.5, 2.6 * Math.pow(440 / fr, 0.45));        // los graves duran más
    const B = 0.00035;
    [1, 2, 3, 4, 5, 6].forEach(n => {
      const amp = (n === 1 ? 1 : 0.55 / Math.pow(n, 1.25)) * (n > 2 ? 0.6 + vel * 0.6 : 1);
      const tau = base / Math.pow(n, 0.7);
      [0, n === 1 ? 1.6 : 0].forEach((cents, k) => {
        if (k === 1 && !cents) return;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = fr * n * Math.sqrt(1 + B * n * n);
        o.detune.value = cents;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(amp * (k ? 0.5 : 1), t + 0.005);
        g.gain.setTargetAtTime(amp * (k ? 0.5 : 1) * 0.35, t + 0.005, tau * 0.12); // caída inicial rápida
        g.gain.setTargetAtTime(0, t + 0.25, tau);                                  // resonancia lenta
        g.gain.setTargetAtTime(0, t + dur, 0.25);                                  // apagador
        o.connect(g); g.connect(lp); o.start(t); o.stop(t + life);
      });
    });
    // golpecito del martillo
    const len = Math.floor(ctx.sampleRate * 0.03), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(), hf = ctx.createBiquadFilter(), hg = ctx.createGain();
    src.buffer = b; hf.type = 'bandpass'; hf.frequency.value = Math.min(fr * 4, 5000); hf.Q.value = 1.2;
    hg.gain.value = vel * 0.05; src.connect(hf); hf.connect(hg); hg.connect(out); src.start(t);
  }

  // 🎹 Piano de verdad: grabaciones del Salamander Grand Piano (Yamaha C5, por Alexander Holm,
  // licencia CC-BY 3.0). Hay una muestra cada 3 semitonos; las notas intermedias se afinan
  // cambiando un poquito la velocidad de reproducción. Si no cargan, suena el piano sintetizado.
  const SAMPLE_BASE = 'https://tonejs.github.io/audio/salamander/';
  const PC = { 0: 'C', 3: 'Ds', 6: 'Fs', 9: 'A' };
  const samples = {};
  let samplesReady = null;

  function decode(buf) {
    return new Promise((res, rej) => {
      const p = ctx.decodeAudioData(buf, res, rej);           // Safari viejito solo acepta callbacks
      if (p && p.then) p.then(res, rej);
    });
  }

  function loadSamples() {
    if (samplesReady) return samplesReady;
    const jobs = [];
    for (let m = 33; m <= 96; m++) {
      if (!(m % 12 in PC)) continue;
      const name = PC[m % 12] + (Math.floor(m / 12) - 1);
      jobs.push(fetch(SAMPLE_BASE + name + '.mp3')
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(decode)
        .then(b => { samples[m] = b; })
        .catch(() => {}));
    }
    samplesReady = Promise.all(jobs).then(() => Object.keys(samples).length);
    return samplesReady;
  }

  function nearestSample(m) {
    for (let d = 0; d <= 3; d++) {
      if (samples[m - d]) return m - d;
      if (samples[m + d]) return m + d;
    }
    return null;
  }

  function piano(m, t, vel = 0.7, dur = 3, dest = musicGain) {
    const s = nearestSample(m);
    if (s === null) return synthPiano(m, t, vel, dur, dest);
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = samples[s];
    src.playbackRate.value = Math.pow(2, (m - s) / 12);
    lp.type = 'lowpass'; lp.frequency.value = 1800 + vel * 7000;  // suave = más opaco, fuerte = más brillante
    const level = 0.95 * Math.pow(vel, 1.7);
    g.gain.setValueAtTime(level, t);
    g.gain.setTargetAtTime(0, t + dur, 0.35);                       // pedal que se suelta
    src.connect(lp); lp.connect(g);
    let node = g;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner(); pan.pan.value = Math.max(-0.5, Math.min(0.5, (m - 64) / 44));
      g.connect(pan); node = pan;
    }
    node.connect(dest);
    src.start(t); src.stop(t + dur + 2.5);
  }

  // 🏮 «Farolillos»: pieza original en la bemol mayor, 90 bpm. Piano que fluye en corcheas, una
  // melodía que sube despacito y cuerdas que entran como marea en la segunda mitad. Ciclo de 32 compases:
  // el primero íntimo (piano solo), el segundo con cuerdas y la melodía doblada en la octava.
  const BEAT = 60 / 90;
  const Ab = [44, 51, 56, 60, 63], EbG = [43, 51, 55, 58, 63], Fm = [41, 48, 53, 56, 60], Db7 = [37, 44, 53, 56, 60],
        AbC = [36, 44, 51, 56, 60], Bbm7 = [46, 49, 53, 56, 61], Eb = [39, 46, 51, 55, 58], CmEb = [39, 48, 51, 55, 60],
        Ebsus = [39, 46, 51, 56, 58];
  const CHORDS = [Ab, EbG, Fm, Db7, AbC, Db7, Bbm7, Ebsus, Fm, CmEb, Db7, AbC, Bbm7, Eb, Ab, Db7];
  const MELODY = [
    [[0, 72, 1.5], [1.5, 75, 0.5], [2, 80, 2]],
    [[0, 79, 1], [1, 75, 1], [2, 70, 2]],
    [[0, 72, 1], [1, 77, 1.5], [2.5, 75, 0.5], [3, 72, 1]],
    [[0, 73, 3], [3, 72, 0.5], [3.5, 70, 0.5]],
    [[0, 68, 1], [1, 72, 1], [2, 75, 1.5], [3.5, 77, 0.5]],
    [[0, 80, 2], [2, 77, 1], [3, 73, 1]],
    [[0, 77, 1.5], [1.5, 73, 0.5], [2, 70, 1], [3, 73, 1]],
    [[0, 75, 3], [3, 79, 1]],
    [[0, 80, 1.5], [1.5, 79, 0.5], [2, 77, 1], [3, 72, 1]],
    [[0, 75, 2], [2, 79, 1], [3, 82, 1]],
    [[0, 84, 2], [2, 80, 1], [3, 77, 1]],
    [[0, 79, 1], [1, 80, 1], [2, 75, 2]],
    [[0, 77, 1], [1, 80, 1], [2, 85, 1.5], [3.5, 84, 0.5]],
    [[0, 82, 2], [2, 79, 1], [3, 75, 1]],
    [[0, 80, 3], [3, 75, 1]],
    [[0, 77, 1], [1, 73, 1], [2, 72, 2]]
  ];
  const ARP = [0, 1, 2, 3, 4, 3, 2, 1];
  // Intensidad de las cuerdas en cada compás del segundo ciclo: entran suave, crecen y se recogen.
  const MAREA = [0.35, 0.45, 0.55, 0.6, 0.6, 0.7, 0.8, 0.85, 1, 1, 1, 0.95, 0.9, 0.85, 0.6, 0.4];

  // 🎻 Cuerdas: dos sierras un poquito desafinadas, filtradas y con vibrato lento.
  function cuerdas(notas, t, dur, vol) {
    notas.forEach(m => {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1100 + (m - 48) * 12; lp.Q.value = 0.5;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.4);
      g.gain.setValueAtTime(vol, t + dur * 0.7);
      g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 4.6 + Math.random() * 0.8; lg.gain.value = 5;
      lfo.connect(lg);
      [-7, 6].forEach(cents => {
        const o = ctx.createOscillator();
        o.type = 'sawtooth'; o.frequency.value = f(m); o.detune.value = cents;
        lg.connect(o.detune); o.connect(lp); o.start(t); o.stop(t + dur + 0.7);
      });
      lp.connect(g); g.connect(musicGain);
      lfo.start(t); lfo.stop(t + dur + 0.7);
    });
  }

  function scheduleBar(t) {
    const intro = bar < 2;                                               // 2 compases solo de arpegio
    const n = intro ? 0 : bar - 2, i = n % 16, vuelta = Math.floor(n / 16) % 2, marea = vuelta ? MAREA[i] : 0;
    const ch = CHORDS[i];
    const sw = () => (Math.random() - 0.5) * 0.02;                       // un poquito humano
    ARP.forEach((k, j) => piano(ch[k] + (j > 4 && vuelta ? 12 : 0), t + j * BEAT / 2 + sw(),
      (j === 0 ? 0.6 : 0.36) + Math.random() * 0.07 + marea * 0.05, j === 0 ? BEAT * 4 : BEAT * 2.4));
    if (!intro) {
      MELODY[i].forEach(([b, m, d]) => {
        const v = 0.66 + Math.random() * 0.08 + marea * 0.12;
        piano(m, t + b * BEAT + sw(), v, d * BEAT + 0.7);
        if (marea > 0.8) piano(m - 12, t + b * BEAT + 0.012, v * 0.42, d * BEAT + 0.5);
      });
      if (marea) cuerdas([ch[0] + 12, ch[2] + 12, ch[3] + 12, ch[4] + 12], t, BEAT * 4, 0.012 + marea * 0.016);
      if (marea > 0.9 && i % 2 === 1) bell(ch[3] + 24, t + BEAT * 3.5, 2.2, 0.05);   // brillito de celesta
    }
    bar++;
  }

  function tick() {
    if (ctx.state !== 'running') return;
    if (nextBar < ctx.currentTime) nextBar = ctx.currentTime + 0.1;      // si el iPad durmió la página, no amontonar notas
    while (nextBar < ctx.currentTime + 1.2) { scheduleBar(nextBar); nextBar += BEAT * 4; }
  }

  function startMusic() {
    if (playing) return;
    playing = true;
    nextBar = ctx.currentTime + 0.15;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 3);
    tick(); timer = setInterval(tick, 250);
  }

  function stopMusic() {
    if (!playing) return;
    playing = false;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
    clearInterval(timer);
  }

  // La música se calla al salir de la página y vuelve al regresar
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) { ctx.suspend().catch(() => {}); if (mudo) mudo.pause(); }
    else if (on) ctx.resume().catch(() => {});
  });

  const ready = () => on && ctx && ctx.state === 'running';

  // Grabaciones secas, sin la reverberación del piano.
  const tomas = new Map();
  let ultimoTrazo = -1, pausa, carga;
  const activos = new Set();
  async function preparar(nombre, datos) {
    const b = await decode(datos);
    if (b.duration < .1) throw new Error('Toma demasiado corta');
    tomas.set(nombre, b);
  }
  function tocar(nombre, volumen, duracion, inicio = 0, velocidad = 1) {
    const b = tomas.get(nombre);
    if (!ready() || !b) return false;
    const t = ctx.currentTime, fuente = ctx.createBufferSource(), g = ctx.createGain();
    const dur = Math.min(duracion, (b.duration - inicio) / velocidad);
    if (dur < .04) return false;
    fuente.buffer = b;
    fuente.playbackRate.value = velocidad;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + .014);
    g.gain.setValueAtTime(volumen, t + dur * .56);
    g.gain.linearRampToValueAtTime(0, t + dur);
    fuente.connect(g).connect(master);
    activos.add(fuente);
    fuente.onended = () => activos.delete(fuente);
    fuente.start(t, inicio);
    fuente.stop(t + dur);
    return true;
  }

  function cargarEfectos() {
    if (!carga) carga = Promise.allSettled(['page','pluma','carta','seal','candle','shutter'].map(async nombre => {
      const r = await fetch('sonidos/' + nombre + '.mp3');
      if (!r.ok) throw new Error(nombre);
      await preparar(nombre, await r.arrayBuffer());
    }));
    return carga;
  }

  window.Sound = {
    carta() {
      if (!tocar('carta', .09, .54, .67)) this.chime();
    },
    escribir(borrar) {
      if (!ready() || ctx.currentTime - ultimoTrazo < .175) return;
      const b = tomas.get('pluma');
      if (!b) return;
      const inicio = 4 + Math.random() * 10;
      if (tocar('pluma', borrar ? .11 : .21, borrar ? .14 : .22 + Math.random() * .06,
        inicio, borrar ? .77 : .96 + Math.random() * .08)) {
        ultimoTrazo = ctx.currentTime;
        mezcla.gain.setTargetAtTime(.55, ultimoTrazo, .12);
        clearTimeout(pausa);
        pausa = setTimeout(() => mezcla.gain.setTargetAtTime(1, ctx.currentTime, .45), 700);
      }
    },
    isOn: () => on,
    // Llamar dentro de un toque/clic del usuario (los navegadores lo exigen)
    start() {
      if (!on || !init()) return;
      canalMusica();
      cargarEfectos();
      if (ctx.state !== 'running') {                                       // en iPad también puede quedar «interrupted»
        ctx.resume().catch(() => {});
        // Safari solo destraba el audio si algo suena dentro del mismo toque: un instante de silencio basta
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050);
        s.connect(ctx.destination); s.start(0);
      }
      // Espera las grabaciones del piano (máximo 6 s); si no llegan, arranca con el de respaldo
      const wait = new Promise(r => setTimeout(r, 6000));
      Promise.race([loadSamples(), wait]).then(() => { if (on) startMusic(); });
    },
    toggle() {
      on = !on;
      localStorage.setItem(KEY, on ? 'on' : 'off');
      if (on) this.start(); else if (ctx) {
        stopMusic();
        activos.forEach(s => s.stop());
        if (mudo) mudo.pause();
      }
      return on;
    },
    shutter() {
      if (!ready() || tocar('shutter', .32, .43, .86)) return;
      noise(ctx.currentTime, 0.05, 2500, 1500, 0.7, 'highpass');
      noise(ctx.currentTime + 0.09, 0.07, 1800, 900, 0.6);
    },
    page() {
      if (!ready() || tocar('page', .10, .85)) return;
      noise(ctx.currentTime, 0.38, 600, 3500, 0.35);
    },
    chime() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [84, 88, 91].forEach((m, i) => bell(m, t + i * 0.08, 1.5, 0.12, sfxGain));
    },
    soft() {
      if (!ready()) return;
      bell([84, 86, 88, 91, 93][Math.floor(Math.random() * 5)], ctx.currentTime, 1.2, 0.1, sfxGain);
    },
    seal() {
      if (!ready() || tocar('seal', .055, .54, .46)) return;
      const t = ctx.currentTime;
      noise(t, 0.12, 300, 120, 0.5, 'lowpass');
      [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => bell(m, t + 0.1 + i * 0.09, 2, 0.12, sfxGain));
    },
    agua() {
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.35, 900, 180, 0.28, 'lowpass');
      [80, 87].forEach((m, i) => bell(m, t + 0.12 + i * 0.16, 2.2, 0.09, sfxGain));
    },
    // --- los juegos ---
    // sube por la escala pentatónica de la música: entre más seguido, más alto suena
    nota(i, fuerte) {
      if (!ready()) return;
      const e = [68, 70, 72, 75, 77], k = Math.max(0, i) % 15;
      bell(e[k % 5] + 12 * Math.floor(k / 5), ctx.currentTime, fuerte ? 1.8 : .7, fuerte ? .12 : .055, sfxGain);
    },
    acorde() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [68, 72, 75, 80, 84].forEach((m, i) => bell(m, t + i * .055, 2.4, .085, sfxGain));
    },
    viento() { if (ready()) noise(ctx.currentTime, .9, 380, 1500, .16); },
    toque() { if (ready()) bell(92, ctx.currentTime, .16, .022, sfxGain); },
    bocina() {
      if (!ready()) return;
      for (const [d, l] of [[0, .11], [.16, .2]]) for (const f of [440, 554]) {
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + d;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .012); g.gain.setValueAtTime(.09, t + l); g.gain.linearRampToValueAtTime(0, t + l + .05);
        o.connect(g).connect(sfxGain); o.start(t); o.stop(t + l + .06);
      }
    },
    mu() {
      if (!ready()) return;
      const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(118, t); o.frequency.linearRampToValueAtTime(162, t + .25); o.frequency.linearRampToValueAtTime(112, t + .95);
      f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(720, t + .3); f.frequency.linearRampToValueAtTime(240, t + .95);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .12); g.gain.linearRampToValueAtTime(0, t + 1);
      o.connect(f).connect(g).connect(sfxGain); o.start(t); o.stop(t + 1.02);
    },
    hueco() { if (ready()) noise(ctx.currentTime, .22, 240, 70, .5, 'lowpass'); },
    gift() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [79, 83, 86, 91].forEach((m, i) => bell(m, t + i * 0.18, 2.4, 0.11, sfxGain));
    },
    candle() {
      if (!ready() || tocar('candle', .088, 1.38, .16)) return;
      const t = ctx.currentTime;
      noise(t, 0.25, 4000, 1200, 0.4, 'highpass');       // fósforo
      noise(t + 0.2, 0.9, 200, 600, 0.12, 'lowpass');    // llama que se enciende
      pad([60, 64, 67, 71, 74], t + 0.3, 6, 0.045, sfxGain);
      [72, 79, 84, 88, 91].forEach((m, i) => bell(m, t + 0.6 + i * 0.35, 3, 0.1, sfxGain));
    }
  };
})();
