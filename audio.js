// 🎵 Piano de fondo y efectos, generados en vivo con Web Audio (sin archivos externos).
(function () {
  const KEY = 'nuestro-cuento-2027:sonido';
  let ctx, master, musicGain, sfxGain, on = localStorage.getItem(KEY) !== 'off';
  let playing = false, timer = null, nextBar = 0, bar = 0;

  const f = m => 440 * Math.pow(2, (m - 69) / 12);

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
    musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(master); musicGain.connect(reverb);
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
  function piano(m, t, vel = 0.7, dur = 3, dest = musicGain) {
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

  // Pieza original para piano en si menor, 64 bpm: arpegios lentos en la mano izquierda
  // y una melodía sencilla, nostálgica pero esperanzada. Dos partes de 8 compases.
  const BEAT = 60 / 64;
  const Bm = [47, 54, 59, 62, 66], G = [43, 50, 55, 59, 62], D = [42, 50, 54, 57, 62], A = [45, 52, 57, 61, 64],
        Em = [40, 47, 52, 55, 59], Fs = [42, 49, 54, 58, 61], Asus = [45, 52, 57, 62, 64], Dh = [38, 45, 50, 54, 57];
  const CHORDS = [Bm, G, Dh, A, Bm, G, Em, Fs, G, A, D, Bm, Em, G, Asus, A];
  const MELODY = [
    [[0, 78, 2], [2, 76, 1], [3, 74, 1]],
    [[0, 74, 1.5], [1.5, 76, 0.5], [2, 71, 2]],
    [[0, 69, 1], [1, 74, 1], [2, 78, 1.5], [3.5, 81, 0.5]],
    [[0, 79, 2], [2, 76, 2]],
    [[0, 78, 1], [1, 83, 1.5], [2.5, 81, 0.5], [3, 78, 1]],
    [[0, 79, 1.5], [1.5, 78, 0.5], [2, 74, 2]],
    [[0, 76, 1], [1, 79, 1], [2, 83, 1], [3, 81, 1]],
    [[0, 82, 2], [2, 78, 2]],
    [[0, 83, 1.5], [1.5, 81, 0.5], [2, 79, 1], [3, 78, 1]],
    [[0, 76, 1], [1, 78, 1], [2, 81, 2]],
    [[0, 86, 2], [2, 85, 1], [3, 81, 1]],
    [[0, 83, 3], [3, 78, 1]],
    [[0, 79, 1], [1, 83, 1], [2, 88, 1.5], [3.5, 86, 0.5]],
    [[0, 86, 1], [1, 83, 1], [2, 79, 2]],
    [[0, 81, 1], [1, 79, 1], [2, 76, 1], [3, 74, 1]],
    [[0, 73, 2], [2, 76, 2]]
  ];
  const ARP = [0, 1, 2, 3, 4, 3, 2, 1];

  function scheduleBar(t) {
    const intro = bar < 2;                                               // 2 compases solo de arpegio
    const i = intro ? 0 : (bar - 2) % 16, ch = CHORDS[i], climax = i >= 8;
    const sw = () => (Math.random() - 0.5) * 0.02;                       // un poquito humano
    ARP.forEach((k, j) => piano(ch[k], t + j * BEAT / 2 + sw(), (j === 0 ? 0.62 : 0.4) + Math.random() * 0.08, j === 0 ? BEAT * 4 : BEAT * 2.2));
    if (!intro) {
      MELODY[i].forEach(([b, m, d]) => {
        const v = 0.72 + Math.random() * 0.1 + (climax ? 0.06 : 0);
        piano(m, t + b * BEAT + sw(), v, d * BEAT + 0.6);
        if (climax && i >= 10 && i <= 13) piano(m - 12, t + b * BEAT + 0.01, v * 0.45, d * BEAT + 0.4);
      });
    }
    bar++;
  }

  function tick() {
    while (nextBar < ctx.currentTime + 1.2) { scheduleBar(nextBar); nextBar += BEAT * 4; }
  }

  function startMusic() {
    if (playing) return;
    playing = true;
    nextBar = ctx.currentTime + 0.15;
    musicGain.gain.cancelScheduledValues(ctx.currentTime);
    musicGain.gain.setValueAtTime(musicGain.gain.value, ctx.currentTime);
    musicGain.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 3);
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

  const ready = () => on && ctx && ctx.state === 'running';

  window.Sound = {
    isOn: () => on,
    // Llamar dentro de un toque/clic del usuario (los navegadores lo exigen)
    start() {
      if (!on || !init()) return;
      if (ctx.state === 'suspended') ctx.resume();
      startMusic();
    },
    toggle() {
      on = !on;
      localStorage.setItem(KEY, on ? 'on' : 'off');
      if (on) this.start(); else if (ctx) stopMusic();
      return on;
    },
    page() {
      if (!ready()) return;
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
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.12, 300, 120, 0.5, 'lowpass');
      [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => bell(m, t + 0.1 + i * 0.09, 2, 0.12, sfxGain));
    },
    gift() {
      if (!ready()) return;
      const t = ctx.currentTime;
      [79, 83, 86, 91].forEach((m, i) => bell(m, t + i * 0.18, 2.4, 0.11, sfxGain));
    },
    candle() {
      if (!ready()) return;
      const t = ctx.currentTime;
      noise(t, 0.25, 4000, 1200, 0.4, 'highpass');       // fósforo
      noise(t + 0.2, 0.9, 200, 600, 0.12, 'lowpass');    // llama que se enciende
      pad([60, 64, 67, 71, 74], t + 0.3, 6, 0.045, sfxGain);
      [72, 79, 84, 88, 91].forEach((m, i) => bell(m, t + 0.6 + i * 0.35, 3, 0.1, sfxGain));
    }
  };
})();
