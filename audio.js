// 🎵 Música de caja musical y efectos, generados en vivo con Web Audio (sin archivos externos).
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
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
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

  // Canción original: Do – La menor – Fa – Sol, 70 bpm
  const BEAT = 60 / 70;
  const CHORDS = [[48, 55, 64, 67], [45, 52, 60, 64], [41, 53, 57, 60], [43, 50, 59, 62]];
  const MELODY = [
    [[0, 76], [1, 79], [2, 84], [3, 83]],
    [[0, 81], [1.5, 79], [2, 76], [3, 72]],
    [[0, 77], [1, 81], [2, 84], [3.5, 81]],
    [[0, 79], [2, 74], [3, 71]],
    [[0, 72], [0.5, 76], [1, 79], [2, 84], [3, 88]],
    [[0, 86], [1, 84], [2, 81], [3, 76]],
    [[0, 77], [1, 81], [1.5, 84], [2, 86], [3, 84]],
    [[0, 83], [1, 79], [2, 74], [3, 79]]
  ];

  function scheduleBar(t) {
    const ch = CHORDS[bar % 4];
    pad(ch.slice(1), t, BEAT * 4.2);
    bell(ch[0], t, 3, 0.07);
    bell(ch[0] + 12, t + BEAT * 2, 2.4, 0.04);
    MELODY[bar % 8].forEach(([b, m]) => bell(m, t + b * BEAT, 2, 0.11 + Math.random() * 0.03));
    if (Math.random() < 0.35) bell(ch[3] + 24, t + BEAT * 3.5, 1.4, 0.035);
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
