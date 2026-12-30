// 📷 Cata y su cámara: un paseo por una finca que está sin pintar. Cada foto le devuelve un pedacito de color.
// Usa el motor de mundo3d.js y la pantalla de juego de juegos.js. Aquí tampoco se pierde.
window.Paseo = (() => {
  if (!window.Juegos || !window.Mundo) return null;
  const M = window.Mundo, { rgb, mezcla, mezclaCol, limitar, suave, azar, ruido, nudos, pose } = M;
  const { pantalla, BASE, I, sonar, quieto, colorCampo } = Juegos.taller, T2 = Math.PI * 2;

  // ---------- Los dibujos del paseo ----------
  const ojo = (x, y, k = 1) => `<ellipse cx="${x}" cy="${y}" rx="${5 * k}" ry="${6.5 * k}" fill="#2a1a1f"/><circle cx="${x + 2 * k}" cy="${y - 2.5 * k}" r="${1.9 * k}" fill="#fff"/>`;
  const gallina = `<svg viewBox="0 0 120 120"><path d="M50 96v16M66 96v16M44 113h12M60 113h12" stroke="#d9953a" stroke-width="4.500" stroke-linecap="round" fill="none"/>
    <path d="M30 70C10 60 6 40 14 26c6 4 8 8 9 13 1-8 5-13 11-16 3 10 2 18 8 26Z" fill="#e9cfae"/><path d="M24 62C22 96 42 102 60 102c26 0 40-18 36-46-2-18-10-30-22-30-14 0-14 14-20 24-6 9-20 10-30 12Z" fill="#fffaf0"/>
    <path d="M34 72c4 18 24 20 34 6-10-2-12-10-22-10-5 0-9 2-12 4Z" fill="#f0dcc0"/><path d="M66 28c-3-9 3-13 7-9 1-8 9-8 10-1 6-2 8 5 3 11Z" fill="#d9486a"/><path d="M95 42l15 6-15 6Z" fill="#f2b544"/><path d="M93 55c6 2 6 13 0 14-5-2-5-11 0-14Z" fill="#d9486a"/>${ojo(84, 42, .85)}<ellipse cx="78" cy="53" rx="5" ry="3" fill="#f28fad" opacity=".6"/></svg>`;
  const colibri = alto => `<svg viewBox="0 0 150 120"><path d="M22 96 44 66l12 10Z" fill="#2f7d68"/><path d="M12 84 44 62l8 10Z" fill="#46a083"/>
    <path d="${alto ? 'M60 62C36 44 30 18 40 4c18 8 34 30 34 54Z' : 'M58 60C34 62 18 78 16 98c22 2 44-10 56-32Z'}" fill="#cfe3ea" opacity=".85"/>
    <path d="M42 70C48 46 72 34 92 36c14 1 18 14 10 24C90 78 62 88 42 70Z" fill="#4fae8c"/><path d="M60 78c16 2 32-6 42-18-6-4-14-2-20 4-6 6-14 10-22 14Z" fill="#fff4dc"/><circle cx="96" cy="42" r="15" fill="#4fae8c"/><path d="M88 54c8 4 18 0 22-8-8-1-16 1-22 8Z" fill="#e0557f"/>
    <path d="M109 39l36-7-35 13Z" fill="#3a2f3d"/><path d="${alto ? 'M72 58C58 34 62 12 76 2c14 14 18 38 8 58Z' : 'M70 58C52 70 44 90 50 108c20-6 34-26 34-48Z'}" fill="#e6f2f4" opacity=".95"/>${ojo(100, 39, .7)}</svg>`;
  const pato = `<svg viewBox="0 0 120 90"><path d="M14 52C10 40 12 32 18 28c6 8 14 14 26 14 16 0 16-6 16-14 0-14 10-22 22-22s20 10 18 22c-2 10-8 14-8 22 0 18-16 30-38 30-24 0-36-12-40-28Z" fill="#fff4d2"/><path d="M34 54c6 14 26 14 34 0-10-6-24-6-34 0Z" fill="#f2dca8"/><path d="M98 24l18 5-17 7Z" fill="#ee9a4a"/>${ojo(88, 22, .75)}<ellipse cx="82" cy="32" rx="5" ry="3" fill="#f28fad" opacity=".55"/></svg>`;
  const cerrar = s => s.replace(/<g class="eyes">.*?<\/g>/g, '<path d="M126 106Q134 113 142 106M158 106Q166 113 174 106" stroke="#2a1a1f" stroke-width="3.2" fill="none" stroke-linecap="round"/>');
  const feliz = s => s.replace(/class="eyes"/g, 'class="eyes" opacity="0"').replace(/class="arquitos" opacity="0"/g, 'class="arquitos"').replace(/class="boca"/g, 'class="boca" opacity="0"').replace(/class="risa" opacity="0"/g, 'class="risa"');
  const muneco = (p, dir, extra = '') => Characters.single(p, dir).replace(/viewBox="[^"]*"/, 'viewBox="76 22 148 234"').replace('</svg>', extra + '</svg>');
  const CAMARA = '<path d="M137 152Q140 172 146 184M163 152Q160 172 154 184" stroke="#7a3343" stroke-width="3.500" fill="none" stroke-linecap="round"/><rect x="143" y="179" width="12" height="7" rx="2" fill="#4a3040"/><rect x="133" y="183" width="34" height="23" rx="5" fill="#4a3040"/><rect x="133" y="189" width="34" height="5" fill="#c9973a"/><circle cx="150" cy="195" r="8.500" fill="#f5c96a"/><circle cx="150" cy="195" r="5.600" fill="#2a2160"/><circle cx="148" cy="193" r="1.800" fill="#fff"/>';

  // ---------- La finca ----------
  const CASA = { x: -2, z: -15 }, LAGO = { x: 11, z: 9, r: 3.5 }, JARDIN = { x: -7, z: 8 }, ARBOL = { x: -14, z: -11.5 }, CITA = { x: -11, z: -7.6 };
  const lejos = (x, z) => Math.hypot(x / 27, (z + 1) / 19);
  function altura(x, z) {
    const l = suave(1.05, 3.1, lejos(x, z)), frente = suave(8, 22, z) * (1 - suave(44, 74, z));
    return (ruido(x * .14 + 4, z * .14) - .5) * .5 * (1 - suave(3, 6, 6 - Math.hypot(x - LAGO.x, z - LAGO.z))) + l * l * (10 + 26 * nudos(x * .02 + 2, z * .02 + 6)) * (1 - frente * .97) - frente * l * 3;
  }
  const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = limitar(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); };
  const SENDA = [[[1, 22], [0, 6]], [[0, 6], [-2, -10]], [[0, 6], [12, 2]], [[-.6, 0], [-13, 3.4]], [[-13, 3.4], [-11.6, -7]]];
  function mallaFinca() {
    const m = M.modelo(), xs = [], zs = [];
    for (let i = -34; i <= 34; i++) xs.push(Math.sign(i) * (Math.abs(i) <= 22 ? Math.abs(i) * 1.3 : 28.6 + Math.pow(Math.abs(i) - 22, 1.75) * 3.1));
    for (let i = -30; i <= 30; i++) zs.push(Math.sign(i) * (Math.abs(i) <= 16 ? Math.abs(i) * 1.3 : 20.8 + Math.pow(Math.abs(i) - 16, 1.7) * 1.35));
    m.terreno(xs, zs, altura, (x, z, y) => { const s = Math.min(...SENDA.map(([a, b]) => seg(x, z, a, b))) + (ruido(x * .7, z * .7) - .5) * .8, l = suave(.95, 1.5, lejos(x, z)); return mezclaCol(mezclaCol(rgb('#f3dfb4'), rgb('#e9d0a0'), ruido(x * .8, z * .8)), mezclaCol(mezclaCol(rgb('#a2cf88'), rgb('#8dc283'), ruido(x * .3, z * .3)), colorCampo(x, z, Math.max(0, y)), .25 + .75 * l), suave(.5, 2.3, s)); });
    m.finca(CASA.x, altura(CASA.x, CASA.z) - .15, CASA.z, 0, 2.5);
    for (const x of [-6.6, 2.6]) { m.tubo(x, altura(x, -10.6), -10.6, .42, .52, .7, 8, '#cf6a50'); m.bola(x, altura(x, -10.6) + .95, -10.6, .62, '#76b07e', .5, '#5c957c'); }
    m.arbol(ARBOL.x, altura(ARBOL.x, ARBOL.z) - .2, ARBOL.z, 3, '#f7cf5e', '#d99a3c');
    // el banquito del guayacán y el tronco donde se apoya la cámara
    m.caja(ARBOL.x + 3.4, altura(-10, -11) + .5, ARBOL.z + .4, 3, .16, .8, '#c4906a'); for (const x of [2.2, 4.6]) m.caja(ARBOL.x + x, altura(-10, -11) - .1, ARBOL.z + .4, .18, .7, .7, '#8a5a40');
    m.tubo(CITA.x + 2.6, altura(CITA.x + 2.6, 2.2) - .1, 2.2, .6, .52, .85, 9, '#a8704e'); m.tubo(CITA.x + 2.6, altura(CITA.x + 2.6, 2.2) + .74, 2.2, .5, .5, .04, 9, '#e9c58f');
    // el lago, con sus piedras
    const ly = altura(LAGO.x, LAGO.z); m.tubo(LAGO.x, ly - .1, LAGO.z, LAGO.r + .35, LAGO.r + .2, .16, 26, '#d9c7a4'); m.tubo(LAGO.x, ly - .02, LAGO.z, LAGO.r, LAGO.r, .12, 26, '#8fd3de', .2);
    for (let k = 0; k < 17; k++) { const a = k * T2 / 17 + azar(k) * .2; m.bola(LAGO.x + Math.cos(a) * (LAGO.r + .2), ly + .06, LAGO.z + Math.sin(a) * (LAGO.r + .2), .26 + azar(k, 3) * .22, '#cfc6d6', .22, '#8d84a6'); }
    for (const [x, z] of [[1.6, .8], [-1.8, -1], [.4, 2]]) { m.bola(LAGO.x + x, ly + .12, LAGO.z + z, .42, '#76b07e', .05); m.bola(LAGO.x + x + .1, ly + .2, LAGO.z + z, .16, '#f6a9bd'); }
    // las matas donde almuerza el colibrí
    for (let k = 0; k < 9; k++) { const a = k * 2.4, r = Math.sqrt(k / 9) * 2.1, x = JARDIN.x + Math.cos(a) * r, z = JARDIN.z + Math.sin(a) * r * .8; m.bola(x, altura(x, z) + .35, z, .75 + azar(k, 2) * .25, '#76b07e', .62, '#5c957c'); }
    // el gallinero, desocupado por ahora
    m.en(19, altura(19, -4) - .1, -4, -.5, 1.25, () => { m.caja(0, .5, 0, 2.6, 1.5, 1.8, '#e9c58f'); m.techo(0, 1.95, 0, 3.1, .9, 2.4, '#e7748c'); m.caja(0, .5, .92, .7, .95, .04, '#7a4f38'); for (const x of [-1.1, 1.1]) for (const z of [-.7, .7]) m.caja(x, 0, z, .16, .6, .16, '#8a5a40'); m.cuad([-.3, .5, .94], [-.3, .02, 1.9], [.3, .02, 1.9], [.3, .5, .94], rgb('#c4906a')); });
    // cerca del potrero y cerca del fondo
    const cerca = P => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], ya = altura(...a), yb = altura(...b); m.caja(a[0], ya - .2, a[1], .2, 1.35, .2, '#fff7ea'); for (const h of [.5, .92]) { m.cuad([a[0], ya + h - .06, a[1]], [b[0], yb + h - .06, b[1]], [b[0], yb + h + .06, b[1]], [a[0], ya + h + .06, a[1]], rgb('#f3e2c6')); m.cuad([b[0], yb + h - .06, b[1]], [a[0], ya + h - .06, a[1]], [a[0], ya + h + .06, a[1]], [b[0], yb + h + .06, b[1]], rgb('#f3e2c6')); } } };
    const arco = (a, b, n) => Array.from({ length: n }, (_, i) => { const u = mezcla(a, b, i / (n - 1)); return [Math.cos(u) * 27.4, Math.sin(u) * 19.3 - 1]; });
    cerca(arco(2.7, 4.15, 16)); cerca(arco(5.05, 6.75, 19));
    for (let k = 0; k < 520; k++) {
      const a = azar(k, 1) * T2, q = 1.12 + Math.pow(azar(k, 2), 1.4) * 2.4, x = Math.cos(a) * 27 * q, z = Math.sin(a) * 19 * q - 1; if (z > 9 && z < 46 && Math.abs(x) < 50 || z > 52) continue;
      const t = azar(k, 4), s = 1.2 + azar(k, 5) * 1.1, y = altura(x, z) - .15; if (azar(k, 6) < .36 && q < 1.9) m.arbol(x, y, z, s, ...(t < .4 ? ['#93c587', '#5c957c'] : t < .7 ? ['#ee9db0', '#b9628a'] : ['#f7cf5e', '#d99a3c'])); else m.pino(x, y, z, s * 1.25, t);
    }
    return m;
  }

  // ---------- Los cinco encargos ----------
  const ENCARGOS = [
    { id: 'vaca', icono: 'vaca', nota: 'La vaca, por su lado bueno' },
    { id: 'gallina', icono: 'gallina', nota: 'La gallina, disfrutando la vista' },
    { id: 'kenny', icono: 'ojo', nota: '' },
    { id: 'colibri', icono: 'colibri', nota: 'El colibrí que se dejó ver' },
    { id: 'juntos', icono: 'corazon', nota: 'Los dos, en el último segundo' }
  ];
  const TODOS = 31;

  async function abrir({ cfg, hechos = 0, alSello, alFoto, alTerminar, alCamara, alAlbum }) {
    const E = cfg.ella.name, K = cfg.el.name; let mascara = hechos === TODOS ? 0 : hechos;
    ENCARGOS[2].nota = `${K}, con los ojos abiertos. ¡Por fin!`;
    const J = pantalla({ clase: 'ju-paseo', nombre: `${E} y su cámara`, titulo: 'Una finca sin pintar', texto: `Alguien dibujó esta finca con pluma y se le olvidó el color. Lo que ${E} retrate con su cámara vuelve a pintarse.`,
      manos: [[I.toque, `Toca un lugar y ${E} camina hasta allá`], [`<svg viewBox="0 0 48 32" aria-hidden="true"><g transform="translate(12 4)">${Arte.dibujito('foto')}</g></svg>`, 'Toca la cámara para mirar, acercar y disparar']], empezar: 'Colgarse la cámara' });
    J.el.insertAdjacentHTML('beforeend', `
      <div class="pa-visor" hidden><div class="pa-marco"><i></i><i></i><i></i><i></i><b class="pa-cuenta" aria-live="assertive"></b><span class="pa-pista" aria-live="polite" hidden></span><u class="pa-quieta" hidden><s></s></u></div>
        <div class="pa-mandos"><button class="redondo pa-volver" aria-label="Bajar la cámara"><svg class="trazo" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="pa-disparo" aria-label="Tomar la foto"></button><label class="pa-zoom"><span aria-hidden="true">Cerca</span><input type="range" min="0" max="1" step="0.01" value="0" aria-label="Acercar la cámara"></label></div></div>
      <button class="pa-camara" aria-label="Mirar por la cámara" hidden>${Arte.dibujito('foto')}</button>
      <div class="pa-flash" aria-hidden="true"></div><div class="pa-foto" role="button" tabindex="-1" hidden></div>`);
    J.el.append(J.cartel);                                                          // la tarjeta siempre queda encima
    const q = s => J.el.querySelector(s), visorEl = q('.pa-visor'), marcoEl = q('.pa-marco'), pistaEl = q('.pa-pista'), quietaEl = q('.pa-quieta'), cuentaEl = q('.pa-cuenta'), zoomEl = q('.pa-zoom input'), disparoEl = q('.pa-disparo'), camEl = q('.pa-camara'), fotoEl = q('.pa-foto');
    await new Promise(r => setTimeout(r, 60));
    let R; try { R = M.crear(J.canvas, { maxDpr: 1.75 }); } catch (e) { console.error(e); } if (!R) return J.falla();
    let suelo;
    try {
      suelo = R.malla(mallaFinca()); const P = BASE(), DONA = { name: 'Doña Gloria', skin: '#e2b08c', hair: '#d8d0dc', hairStyle: 'bun', outfit: 'dress', outfitColor: '#a99ad6', glasses: true, beard: false, accessory: 'none' };
      const k = muneco(cfg.el, 1), par = Characters.couple(cfg, { heart: false }).replace(/<ellipse cx="200" cy="254"[^>]*>/, '').replace(/viewBox="[^"]*"/, 'viewBox="66 22 268 234"');
      Object.assign(P, {
        cata: { w: 380, h: 600, svg: muneco(cfg.ella, -1, CAMARA) }, cataCorre: { w: 380, h: 600, svg: feliz(muneco(cfg.ella, -1)) }, kenny: { w: 380, h: 600, svg: k }, kennyNo: { w: 380, h: 600, svg: cerrar(k) }, kennyFeliz: { w: 380, h: 600, svg: feliz(k) },
        dona: { w: 304, h: 480, svg: muneco(DONA, -1) }, donaFeliz: { w: 304, h: 480, svg: feliz(muneco(DONA, -1)) }, pareja: { w: 550, h: 480, svg: feliz(par) },
        vaca: { w: 414, h: 306, svg: Characters.vaca(true) }, vacaMala: { w: 414, h: 306, svg: Characters.vaca(false) }, moto: { w: 520, h: 352, svg: Characters.motoScene(cfg, 'sola') },
        gallina: { w: 240, h: 240, svg: gallina }, coli0: { w: 240, h: 192, svg: colibri(true) }, coli1: { w: 240, h: 192, svg: colibri(false) }, pato: { w: 160, h: 120, svg: pato },
        aviso: { w: 128, h: 152, svg: Arte.dibujito('foto'), pinta: (g, w, h, img) => { g.fillStyle = '#fffaf0'; g.strokeStyle = '#c9973a'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * .4, h * .78); g.lineTo(w * .5, h * .96); g.lineTo(w * .6, h * .78); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(w / 2, w / 2, w * .44, 0, T2); g.fill(); g.stroke(); g.beginPath(); g.arc(w / 2, w / 2, w * .41, 0, T2); g.fill(); g.drawImage(img, w * .22, w * .22, w * .56, w * .56); } }
      });
      R.textura(await M.laminas(P));
    } catch (e) { console.error(e); return J.falla(); }
    if (!J.vivo) return;

    // ---------- Quién vive en la finca ----------
    const g = altura, en = (x, z, o) => ({ x, z, y: g(x, z), ...o });
    const S = {
      vaca: en(-17, -1.5, { h: 2.9, ancho: 1.9, puesto: [-13.4, 5.2], min: .3, rad: 6.5 }), dona: en(15, -1, { h: 3.1, ancho: 1, puesto: [12, 4.8], min: .3, rad: 6 }),
      gallina: { x: -4.8, z: -14.75, y: g(CASA.x, CASA.z) - .15 + 6.95, h: 1.25, ancho: .6, min: .115, rad: 0 }, kenny: en(4.2, -7, { h: 3.35, ancho: 1, puesto: [4.6, .6], min: .32, rad: 6 }),
      colibri: { x: JARDIN.x, z: JARDIN.z, y: 3, h: .85, ancho: .5, min: .1, rad: 0 }, jardin: en(JARDIN.x, JARDIN.z, { h: 1.7, ancho: 2, puesto: [-6.2, 14.6], min: .2, rad: 5.5 }),
      casa: en(CASA.x, CASA.z, { h: 7, ancho: 5, min: .34, rad: 9, nota: 'La finca, que siempre huele a café' }), burrita: en(9.6, -9, { h: 2.6, ancho: 1.9, min: .24, rad: 5, nota: 'La burrita, descansando de la subida' }),
      guayacan: en(ARBOL.x, ARBOL.z, { h: 9, ancho: 3, min: .4, rad: 8, nota: 'El guayacán, botando oro' }), patos: en(LAGO.x, LAGO.z, { h: 1.2, ancho: 1.8, min: .11, rad: 6, nota: 'Los patos, haciéndose los que no posan' }),
      cita: en(CITA.x, CITA.z, { h: 3.3, ancho: 1.6, puesto: [CITA.x + 1.4, -1.2], min: .3, rad: 0 })
    };
    const DE = { vaca: 0, dona: 1, kenny: 2, jardin: 3, cita: 4 }, listo = i => !!(mascara & 1 << i), listos = () => ENCARGOS.filter((_, i) => listo(i)).length;
    const visible = n => n === 'cita' ? listos() === 4 : n !== 'kenny' || listos() < 4;
    const TROPIEZOS = [[-6.4, -14.5, 3.9], [-2, -14.5, 3.9], [2.4, -14.5, 3.9], [LAGO.x, LAGO.z, LAGO.r + .7], [JARDIN.x, JARDIN.z, 2.9], [ARBOL.x, ARBOL.z, 1.6], [-10.6, -11.1, 1.7], [S.vaca.x, S.vaca.z, 2.2], [S.dona.x, S.dona.z, 1.2], [9.6, -9, 2.1], [19, -4, 2.5], [CITA.x + 2.6, 2.2, .9]];
    const matas = []; for (let k = 0; k < 430; k++) { const a = azar(k, 21) * T2, r = Math.sqrt(azar(k, 22)) * 1.28, x = Math.cos(a) * 27 * r, z = Math.sin(a) * 19 * r - 1; if (TROPIEZOS.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + .1) || Math.min(...SENDA.map(([p, w]) => seg(x, z, p, w))) < 1.6) continue; matas.push({ x, z, y: g(x, z) - .08, s: .7 + azar(k, 24) * .6, n: ['mataRosa', 'mataBlanca', 'mataOro', 'mataLila', 'pasto', 'pasto', 'pasto', 'pasto', 'pasto'][Math.floor(azar(k, 25) * 9)] }); }
    for (let k = 0; k < 20; k++) { const a = k * 2.4, r = Math.sqrt(k / 20) * 2.5, x = JARDIN.x + Math.cos(a) * r, z = JARDIN.z + Math.sin(a) * r * .8; matas.push({ x, z, y: g(x, z) + .35 * (1 - r / 3), s: 1.35 + azar(k, 3) * .4, n: ['mataRosa', 'mataLila', 'mataRosa', 'mataOro'][k % 4] }); }

    // ---------- Estado ----------
    let estado = 'espera', t = 0, px = 1, pz = 13, vista = 1, anda = 0, camino = null, hacia = '', atorada = 0, cx = 1, cz = 13;
    let giro = 0, alza = 0, zoom = 0, zoomV = 0, abre = 0, movido = 0, calma = 0, coli = 0, susto = 0, tomas = 0, ojos = 0, gesto = '', engancha = '', cuenta = 0, corre = 0, llego = false, dicho = {}, gallinaV = listo(1) ? 1 : 0, kx = S.kenny.x, kz = S.kenny.z, tFin = 0, onda = 0, extra = 0, buscando = 0, dedos = new Map(), pellizco = 0, chispas = [], dicen = '', marco = { x: 0, y: 0, w: 1, h: 1, cy: 0 };
    const visto = new Set(), pinta = [];                                             // manchas de color: [x, z, radio de hoy, radio final]
    const pintar = s => { if (s.rad && !s.pintado) { s.pintado = true; pinta.push([s.x, s.z, 0, s.rad]); } };
    const premiar = i => { if (i === 0) pintar(S.vaca); if (i === 1) { pintar(S.casa); pintar(S.dona); } if (i === 2) pintar(S.kenny); if (i === 3) pintar(S.jardin); };
    ENCARGOS.forEach((_, i) => listo(i) && premiar(i));
    if (listos() === 4) { kx = CITA.x; kz = CITA.z; }
    const medir = () => { const r = marcoEl.getBoundingClientRect(), b = J.el.getBoundingClientRect(); marco = { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height, cy: r.top - b.top + r.height / 2, H: b.height }; };
    const meta = () => { J.meta.innerHTML = ENCARGOS.map((e, i) => `<button class="pa-sello${listo(i) ? ' on' : ''}" data-e="${i}" aria-label="${listo(i) ? 'Sello conseguido' : 'Encargo pendiente'}: ${['la vaca', 'la gallina', K, 'el colibrí', 'los dos'][i]}">${Arte.timbre(e.icono)}</button>`).join(''); };
    meta(); J.meta.onclick = e => { const b = e.target.closest('[data-e]'); if (!b || estado !== 'camina') return; const i = +b.dataset.e; if (i === 4 && listos() < 4) return J.globo('Ese sello es el último', 1900); const n = Object.keys(DE).find(k => DE[k] === i); if (!listo(i)) irA(n); };

    // ---------- Lo que se dicen ----------
    const LINEAS = {
      vaca: ['La vaca', '«Mija, una foto de perfil. Por el lado de la flor, que ese es mi lado bueno.»'],
      dona: ['Doña Gloria', '«¡Se me perdió la gallina! Búsquela con esa cámara, mija. Cuando se asusta le da por treparse.»'],
      kenny: [K, '«A mí sácame bien guapo. Espera… ya. Bueno, ahora sí.»'],
      jardin: ['', 'En estas flores almuerza un colibrí. Solo sale si uno se queda muy quieto.'],
      cita: [K, '«La última es de los dos. Pon el temporizador y corre.»']
    };
    const LISTAS = { vaca: ['La vaca', '«Divina. Esa la mando a enmarcar.»'], dona: ['Doña Gloria', '«Dios le pague, mija. Esta gallina me va a sacar más canas.»'], kenny: [K, '«¿Sí salí con los ojos abiertos? Muéstrame.»'], jardin: ['', 'El colibrí volvió a su almuerzo.'] };
    const decir = ([quien, que], ms) => { dicen = quien; J.voz(quien, que, ms || 2200 + que.length * 48); };
    function hablar(n) { const i = DE[n]; if (listo(i)) return LISTAS[n] && decir(LISTAS[n]); if (n === 'cita') return montarFinal(); decir(LINEAS[n]); dicho[n] = true; camEl.classList.add('llama'); }

    // ---------- Caminar ----------
    const dentro = (x, z) => { const l = lejos(x, z); return l > .95 ? [x / l * .95, (z + 1) / l * .95 - 1] : [x, z]; };
    function irA(n) { const p = S[n].puesto; camino = [...p]; hacia = n; atorada = 0; sonar('toque'); }
    function tocar(x, y) {
      if (estado !== 'camina') return;
      let mejor = '', dm = 1e9; for (const n of ['vaca', 'dona', 'kenny', 'jardin', 'cita']) { if (!visible(n)) continue; const s = S[n], b = R.pantalla([s.x, s.y, s.z]), a = R.pantalla([s.x, s.y + s.h + (listo(DE[n]) ? 0 : 1.6), s.z]); if (a.w < 1) continue; const an = Math.abs(b.y - a.y) * .42 + 16; if (Math.abs(x - b.x) < an && y > a.y - 16 && y < b.y + 18) { const d = Math.abs(x - b.x); if (d < dm) { dm = d; mejor = n; } } }
      if (mejor) return irA(mejor);
      const v = R.rayo(x, y), o = R.cam.ojo; if (v[1] > -.02) return; const k = -(o[1] - .1) / v[1]; camino = dentro(o[0] + v[0] * k, o[2] + v[2] * k); hacia = ''; atorada = 0;
    }
    function llegar() { camino = null; const n = hacia; hacia = ''; if (n) hablar(n); }
    function andar(dt) {
      let dx = 0, dz = 0; const T = J.teclas; if (T.has('ArrowLeft')) dx--; if (T.has('ArrowRight')) dx++; if (T.has('ArrowUp')) dz--; if (T.has('ArrowDown')) dz++;
      if (dx || dz) { camino = null; hacia = ''; } else if (camino) { dx = camino[0] - px; dz = camino[1] - pz; }
      const l = Math.hypot(dx, dz); if (!l) { anda = 0; return; }
      const v = Math.min(8.2 * dt, camino ? l : 9), ax = px, az = pz; dx /= l; dz /= l; let x = px + dx * v, z = pz + dz * v;
      const otros = visible('kenny') ? [...TROPIEZOS, [kx, kz, 1.2]] : TROPIEZOS;
      for (const [ox, oz, r] of otros) { const a = x - ox, b = z - oz, d = Math.hypot(a, b) || .01; if (d < r) { const lado = Math.sign(dz * a - dx * b) || 1; x = ox + a / d * r - lado * b / d * v * .8; z = oz + b / d * r + lado * a / d * v * .8; } }
      [x, z] = dentro(x, z); px = x; pz = z; anda += dt; if (Math.abs(dx) > .15) vista = dx > 0 ? 1 : -1;
      if (camino) { const queda = Math.hypot(camino[0] - px, camino[1] - pz); atorada = Math.hypot(px - ax, pz - az) < v * .25 ? atorada + dt : 0; if (queda < .12 || atorada > .5) llegar(); }
      if (!hacia && !(estado !== 'camina')) for (const n of ['vaca', 'dona', 'kenny', 'jardin', 'cita']) if (visible(n) && !listo(DE[n]) && !dicho[n]) { const p = S[n].puesto; if (Math.hypot(p[0] - px, p[1] - pz) < 1.6) { dicho[n] = true; hablar(n); camino = null; break; } }
    }

    // ---------- Mirar por la cámara ----------
    function apuntar(s, alto = .5) { const dx = s.x - px, dz = s.z - pz, d = Math.hypot(dx, dz) || 1; giro = Math.atan2(dx, -dz); alza = Math.atan2(s.y + s.h * alto - (g(px, pz) + 2.5), d); }
    function subirCamara() {
      if (estado !== 'camina') return; estado = 'visor'; camino = null; hacia = ''; zoom = zoomV = 0; zoomEl.value = 0; calma = 0; susto = 0; engancha = ''; buscando = 0; camEl.classList.remove('llama');
      let n = '', d = 15; for (const k of ['vaca', 'dona', 'kenny', 'jardin', 'burrita', 'patos', 'casa', 'guayacan']) { const s = S[k], l = Math.hypot(s.x - px, s.z - pz) * (DE[k] !== undefined && !listo(DE[k]) ? .7 : 1.15); if (l < d && visible(k)) { d = l; n = k; } }
      if (n) apuntar(S[n]); else { giro = 0; alza = -.05; }
      J.el.classList.add('mirando'); visorEl.hidden = false; camEl.hidden = true; J.el.querySelector('.ju-voz').hidden = true; medir(); abre = 0; sonar('toque'); if (!dicho.visor) { dicho.visor = 1; J.globo('Arrastra para encuadrar', 2400); }
    }
    function bajarCamara() { if (estado !== 'visor') return; estado = 'camina'; J.el.classList.remove('mirando'); visorEl.hidden = true; camEl.hidden = false; pistaEl.hidden = quietaEl.hidden = true; }
    const alAlto = () => mezcla(.41, .095, zoomV);
    function camaraVisor(o, gy, al) { const f = alAlto(), fov = 2 * Math.atan(f * marco.H / marco.h), c = Math.cos(al); R.inclina = 1 - 2 * marco.cy / marco.H; R.camara(o, [o[0] + Math.sin(gy) * c, o[1] + Math.sin(al), o[2] - Math.cos(gy) * c], fov, 260); }
    function enCuadro(s) {
      const b = R.pantalla([s.x, s.y, s.z]), a = R.pantalla([s.x, s.y + s.h, s.z]); if (b.w < .6 || a.w < .6) return { si: false, alto: 0 };
      const alto = (b.y - a.y) / marco.h, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, m = Math.min(.42, alto * .3); return { alto, si: x > marco.x + marco.w * .07 && x < marco.x + marco.w * .93 && y > marco.y + marco.h * m && y < marco.y + marco.h * (1 - Math.min(.1, m)) };
    }
    const bien = (s, c) => c.si && c.alto >= s.min && c.alto < 1.35;
    const mover = (dx, dy) => { const k = 2 * alAlto() / marco.h; giro -= dx * k; alza = limitar(alza + dy * k, -.62, .8); movido += Math.hypot(dx, dy) / marco.h; };
    zoomEl.oninput = () => { zoom = +zoomEl.value; movido += .012; };
    disparoEl.onclick = () => disparar(); q('.pa-volver').onclick = bajarCamara; camEl.onclick = subirCamara;
    const poner = z => { zoom = limitar(z, 0, 1); zoomEl.value = zoom; movido += .008; };
    const buena = () => ((t * .36) % 1) < .56, cierra = () => (t * (tomas > 2 ? .3 : .55)) % 1 > (tomas > 2 ? .8 : .52);
    const PASTO = ['El pasto. Muy artístico.', 'Una foto con mucho aire, dirían los expertos.', 'Aquí casi sale algo.', 'Quedó movida, pero con sentimiento.'];

    function retratar() {                                                            // la foto sale a todo color
      const cv = document.createElement('canvas'); cv.width = 960; cv.height = 720; const a = R.tinta, b = R.tintaCielo; R.tinta = R.tintaCielo = 0; const e = estado === 'final' ? 'final' : 'visor'; dibujar(0, e, true);
      const k = J.canvas.width / J.canvas.clientWidth; cv.getContext('2d').drawImage(J.canvas, marco.x * k, marco.y * k, marco.w * k, marco.h * k, 0, 0, 960, 720); R.tinta = a; R.tintaCielo = b; return cv;
    }
    function disparar() {
      if (estado === 'final') return arrancarReloj(); if (estado !== 'visor') return;
      const c = Object.fromEntries(Object.keys(S).map(n => [n, enCuadro(S[n])])), hay = n => bien(S[n], c[n]); let sello = -1, nota = '', extraN = '', quien = null;
      if (hay('kenny') && !listo(2) && visible('kenny')) {
        const mal = !tomas || cierra(); gesto = mal ? 'no' : 'si'; tomas++; if (mal) { nota = tomas === 1 ? 'Pestañeó. Justo ahí.' : tomas === 2 ? 'Otra vez. Es un talento.' : 'Casi, casi.'; quien = [K, tomas === 1 ? '«¿Salí con los ojos cerrados? Otra, otra. Espera a que los abra.»' : '«Avísame a la cuenta de tres… ¿ya la tomaste?»']; } else sello = 2;
      } else if (hay('vaca') && !listo(0)) { if (buena()) sello = 0; else { nota = 'Este no era el lado bueno'; quien = ['La vaca', '«¡Ay, no! Por ese lado me veo cachetona. Espere que me volteo.»']; } }
      else if (hay('gallina') && !listo(1)) sello = 1; else if (coli > .8 && hay('colibri') && !listo(3)) sello = 3;
      else { extraN = ['burrita', 'patos', 'guayacan', 'casa'].find(n => hay(n)) || ''; if (extraN) nota = S[extraN].nota; else if (hay('dona')) nota = 'Doña Gloria, preocupada pero elegante'; else if (hay('kenny')) nota = `${K}, repitiendo pose`; else if (hay('vaca')) nota = 'La vaca pidió copia'; else if (hay('jardin')) nota = 'Las flores del colibrí'; else nota = PASTO[Math.floor(Math.random() * PASTO.length)]; }
      if (sello >= 0) nota = ENCARGOS[sello].nota;
      const cv = retratar(); gesto = ''; sonar('shutter'); destello(); estado = 'foto';
      if (sello < 0 && !extraN) for (const n of ['dona', 'jardin', 'kenny', 'vaca']) if (hay(n) && listo(DE[n])) pintar(S[n]);
      if (extraN) { const nueva = !visto.has(extraN); visto.add(extraN); pintar(S[extraN]); if (nueva) extra++; guardar(extraN, nota, cv); }
      if (sello >= 0) { guardar(ENCARGOS[sello].id, nota, cv); ganar(sello); }
      mostrar(cv, nota, sello, () => {
        estado = 'visor'; if (quien) decir(quien, 3400);
        if (sello >= 0) { bajarCamara(); const n = Object.keys(DE).find(k => DE[k] === sello); if (sello === 1) { decir(['Doña Gloria', '«¡En el techo! ¡Bájese de ahí, señorita!»'], 3800); } else if (LISTAS[n]) decir(LISTAS[n], 3200); if (listos() === 4) setTimeout(() => { if (J.vivo && estado === 'camina') decir([K, '«Falta la más importante. Te espero debajo del guayacán.»'], 5200); }, 3700); }
      });
    }
    const guardar = (id, nota, cv) => cv.toBlob(b => { if (b) alFoto && alFoto({ id, nota, blob: Object.assign(b, { medida: [960, 720] }) }); }, 'image/jpeg', .88);
    function ganar(i) { mascara |= 1 << i; alSello && alSello(mascara); premiar(i); }
    const destello = () => { const f = q('.pa-flash'); f.classList.remove('va'); void f.offsetWidth; f.classList.add('va'); };
    function mostrar(cv, nota, sello, luego, dura) {
      J.el.querySelector('.ju-voz').hidden = true; fotoEl.hidden = false; fotoEl.className = 'pa-foto'; fotoEl.innerHTML = '<figure></figure><small>Toca para seguir</small>'; const f = fotoEl.firstChild; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', nota); f.append(cv); const p = document.createElement('figcaption'); p.textContent = nota; f.append(p); void fotoEl.offsetWidth; fotoEl.classList.add('va'); fotoEl.focus({ preventScroll: true });
      let lista = false, ido = false; const seguir = () => { if (!lista || ido) return; ido = true; clearTimeout(rel); fotoEl.classList.add('sale'); setTimeout(() => { fotoEl.hidden = true; J.el.focus({ preventScroll: true }); if (J.vivo) luego(); }, 320); };
      if (sello >= 0) setTimeout(() => { if (!J.vivo) return; const s = document.createElement('span'); s.className = 'pa-pum'; s.innerHTML = Arte.timbre(ENCARGOS[sello].icono); f.append(s); sonar('seal'); setTimeout(() => sonar('acorde'), 260); meta(); }, 900);
      setTimeout(() => { lista = true; fotoEl.classList.add('lista'); }, sello >= 0 ? 1500 : 650); const rel = setTimeout(() => { lista = true; seguir(); }, dura || (sello >= 0 ? 5200 : 3600)); fotoEl.onclick = seguir; J.seguir = seguir;
    }

    // ---------- La última foto: los dos ----------
    function montarFinal() {
      estado = 'final'; camino = null; cuenta = 0; corre = 0; llego = false; zoom = zoomV = 0; vista = -1; medir(); J.el.classList.add('mirando', 'juntos'); visorEl.hidden = false; camEl.hidden = true; medir();
      decir(LINEAS.cita, 4200); disparoEl.setAttribute('aria-label', 'Poner el temporizador'); disparoEl.innerHTML = Arte.icono('tiempo');
    }
    const META = 5.2;
    function arrancarReloj() { if (cuenta) return; cuenta = .001; disparoEl.disabled = true; J.el.querySelector('.ju-voz').hidden = true; sonar('toque'); J.globo('¡Corre! Toca para correr más rápido', 2600); }
    function correr() { if (estado === 'final' && cuenta && !llego) { corre = Math.min(1, corre + .055); sonar('nota', Math.floor(corre * 12)); } }
    function pasoFinal(dt) {
      if (!cuenta) return; const antes = Math.ceil(META - cuenta); cuenta += dt; const n = Math.ceil(META - cuenta);
      corre = llego ? 1 : Math.max(corre + dt * .1, suave(META - 2.6, META - .35, cuenta)); if (corre >= 1 && !llego) { llego = true; corre = 1; sonar('acorde'); chispear(CITA.x, 3, CITA.z, 14); }
      if (n !== antes && n > 0 && n <= 5) sonar('soft'); const tx = n > 0 && n <= 5 ? String(n) : ''; if (cuentaEl.textContent !== tx) { cuentaEl.textContent = tx; cuentaEl.classList.remove('late'); void cuentaEl.offsetWidth; cuentaEl.classList.add('late'); }
      if (cuenta >= META) {
        const cv = retratar(); sonar('shutter'); destello(); cuentaEl.textContent = ''; estado = 'foto'; ganar(4); guardar('juntos', ENCARGOS[4].nota, cv); onda = .001; pinta.push([CITA.x, CITA.z, 0, 0]);
        mostrar(cv, ENCARGOS[4].nota, 4, () => { J.el.classList.remove('mirando', 'juntos'); visorEl.hidden = true; estado = 'fin'; tFin = 0; sonar('chime'); }, 6000);
      }
    }
    function terminar() {
      const l = [`«Ten», dice la ${E} de papel, y te pasa la cámara. «Ahora les toca a ustedes.»`]; alTerminar && alTerminar(mascara);
      J.final('La finca volvió a tener color', l, [['Tomar nuestra foto', () => { J.cerrar(); alCamara && setTimeout(alCamara, 420); }, true], ['Ver el álbum', () => { J.cerrar(); alAlbum && setTimeout(alAlbum, 420); }]]);
    }
    const chispear = (x, y, z, n) => { for (let k = 0; k < n; k++) chispas.push({ x, y, z, vx: (Math.random() - .5) * 5, vy: 2.5 + Math.random() * 3, vz: (Math.random() - .5) * 3, t: 0, g: Math.random() - .5 }); };

    // ---------- Dedos y teclas ----------
    const c = J.canvas, donde = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; let ini = null;
    c.addEventListener('pointerdown', e => { const p = donde(e); dedos.set(e.pointerId, p); try { c.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } if (dedos.size === 1) ini = { p, t: performance.now(), s: 0 }; else { const [a, b] = [...dedos.values()]; pellizco = Math.hypot(a[0] - b[0], a[1] - b[1]); ini = null; } if (estado === 'final') correr(); });
    c.addEventListener('pointermove', e => {
      const a = dedos.get(e.pointerId); if (!a) return; const p = donde(e), dx = p[0] - a[0], dy = p[1] - a[1]; dedos.set(e.pointerId, p); if (ini) ini.s += Math.hypot(dx, dy);
      if (estado === 'visor') { if (dedos.size === 1) mover(dx, dy); else { const [u, v] = [...dedos.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); poner(zoom + (d - pellizco) / marco.w * 1.4); pellizco = d; } }
      else if (estado === 'camina' && ini && ini.s > 14) { const v = R.rayo(...p), o = R.cam.ojo; if (v[1] < -.02) { const k = -(o[1] - .1) / v[1]; camino = dentro(o[0] + v[0] * k, o[2] + v[2] * k); hacia = ''; } }
    });
    const suelta = e => { const p = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (!p || !ini) return; const i = ini; ini = null; if (e.type === 'pointerup' && i.s < 14 && performance.now() - i.t < 500) tocar(...p); else if (i.s >= 14 && estado === 'camina') camino = null; };
    c.addEventListener('pointerup', suelta); c.addEventListener('pointercancel', suelta);
    c.addEventListener('wheel', e => { e.preventDefault(); if (estado === 'visor') poner(zoom - e.deltaY * .0009); }, { passive: false });
    J.alTecla = k => { if (k === ' ') { if (estado === 'camina') subirCamara(); else if (estado === 'visor') disparar(); else if (estado === 'final') { if (cuenta) correr(); else arrancarReloj(); } else if (estado === 'foto') J.seguir && J.seguir(); } };
    J.el.addEventListener('keydown', e => { if (estado === 'visor' && (e.key === '+' || e.key === '-')) poner(zoom + (e.key === '+' ? .08 : -.08)); if (estado === 'foto' && e.key === 'Enter') J.seguir && J.seguir(); });
    J.alEscape = () => { if (estado === 'visor') { bajarCamara(); return true; } };
    const giraPantalla = () => { if (!visorEl.hidden) requestAnimationFrame(medir); }; addEventListener('resize', giraPantalla); J.alCerrar.push(() => removeEventListener('resize', giraPantalla));
    J.alEmpezar = () => { estado = 'camina'; camEl.hidden = false; decir(['', mascara ? `${E} vuelve al paseo. Lo que ya retrató sigue pintado.` : `${E} llegó a la finca. Todos quieren foto y nadie tiene color.`], 4600); setTimeout(() => { if (J.vivo && estado === 'camina' && !camino) J.globo('Toca a alguien para acercarte', 2600); }, 4700); };

    // ---------- Cada cuadro ----------
    function paso(dt) {
      t += dt;
      if (estado === 'camina') andar(dt); else anda = estado === 'final' && cuenta && !llego ? anda + dt : 0;
      if (listos() >= 4) { const dx = CITA.x - kx, dz = CITA.z - kz, l = Math.hypot(dx, dz); if (l > .05) { const v = Math.min(l, 5 * dt); kx += dx / l * v; kz += dz / l * v; } }
      S.kenny.x = kx; S.kenny.z = kz; S.kenny.y = g(kx, kz);
      if (listo(1) && gallinaV < 1) gallinaV = Math.min(1, gallinaV + dt * .28 * (estado === 'camina' ? 1 : 0));
      { const u = gallinaV * gallinaV * (3 - 2 * gallinaV), tx = S.dona.x - 1.9, tz = S.dona.z + .8; S.gallina.x = mezcla(-4.8, tx, u); S.gallina.z = mezcla(-14.75, tz, u); S.gallina.y = mezcla(g(CASA.x, CASA.z) + 6.8, g(tx, tz), u) + Math.sin(gallinaV * Math.PI) * 2.6; }
      for (const m of pinta) m[2] = mezcla(m[2], m[3], 1 - Math.exp(-dt * 1.5));
      if (onda) { onda += dt; pinta[pinta.length - 1][3] = 0; pinta[pinta.length - 1][2] = Math.pow(onda, 1.7) * 7; }
      const meta2 = onda ? 1 - suave(1.4, 4.5, onda) : 1; R.tinta = meta2; const cl = onda ? 0 : 1 - listos() * .14; R.tintaCielo = mezcla(R.tintaCielo || 0, cl, 1 - Math.exp(-dt * 1.2)); if (t < .1) R.tintaCielo = cl;
      if (estado === 'visor') pasoVisor(dt); if (estado === 'final') pasoFinal(dt);
      if (estado === 'fin') { tFin += dt; if (tFin > 1.6 && tFin - dt <= 1.6) terminar(); if (Math.random() < dt * 1.5) chispear(CITA.x, 3.4, CITA.z, 1); }
      chispas = chispas.filter(k => (k.t += dt) < 1.3); for (const k of chispas) { k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.vy -= 3.4 * dt; }
      dibujar(dt, estado === 'foto' ? (cuenta ? 'final' : 'visor') : estado);
    }
    function pasoVisor(dt) {
      const T = J.teclas, v = dt * marco.h * .8; if (T.has('ArrowLeft')) mover(v, 0); if (T.has('ArrowRight')) mover(-v, 0); if (T.has('ArrowUp')) mover(0, v); if (T.has('ArrowDown')) mover(0, -v);
      zoomV = mezcla(zoomV, zoom, 1 - Math.exp(-dt * 9)); abre += dt; buscando += dt;
      const rapidez = movido / Math.max(dt, .008); movido = 0;
      const cj = enCuadro(S.jardin), cerca = !listo(3) && Math.hypot(S.jardin.x - px, S.jardin.z - pz) < 12 && cj.si; susto = Math.max(0, susto - dt);
      if (cerca && !susto) { calma = rapidez < .12 ? Math.min(2.4, calma + dt) : Math.max(0, calma - rapidez * dt * (coli > .5 ? .9 : 3)); } else calma = Math.max(0, calma - dt * 2);
      if (coli > .5 && rapidez > 2.6) { susto = 1.4; calma = 0; }
      const quiere = calma >= 2.3 || coli > .2 && calma > .5 ? 1 : 0; if (quiere && coli < .02) { const o = R.cam.ojo, d = Math.hypot(JARDIN.x - px, JARDIN.z - pz), x = px + Math.sin(giro) * d, z = pz - Math.cos(giro) * d, a = x - JARDIN.x, b = z - JARDIN.z, l = Math.max(1, Math.hypot(a, b) / 2.2); S.colibri.x = JARDIN.x + a / l; S.colibri.z = JARDIN.z + b / l; S.colibri.y0 = limitar(o[1] + Math.tan(alza) * d - .3, 1.7, 3.6); sonar('nota', 9); }
      coli = mezcla(coli, quiere, 1 - Math.exp(-dt * (quiere ? 2.6 : 5))); if (!quiere && coli < .02) coli = 0; S.colibri.y = (S.colibri.y0 || 2.4) + Math.sin(t * 2.3) * .12 + (1 - coli) * 5;
      ojos = tomas === 0 && bien(S.kenny, enCuadro(S.kenny)) ? ojos + dt : 0;
      // qué hay en el cuadro
      let en = '', pista = ''; const mira = [['gallina', 1], ['kenny', 2], ['vaca', 0], ['colibri', 3]].filter(([n, i]) => !listo(i) && visible(n) && (n !== 'colibri' || coli > .8));
      for (const [n] of mira) { const k = enCuadro(S[n]); if (bien(S[n], k)) { en = n; break; } if (k.si && k.alto < S[n].min && !pista && k.alto > .02) pista = n === 'gallina' ? (dicho.dona ? '¿Y eso en el techo? Acércala' : 'Hay algo en el techo') : 'Acerca un poco'; else if (k.si && k.alto >= 1.35) pista = 'Aleja un poco'; }
      if (!en) { const x = ['burrita', 'patos', 'guayacan', 'casa'].find(n => !visto.has(n) && bien(S[n], enCuadro(S[n]))); if (x && !pista) en = '+' + x; }
      if (en === 'vaca') pista = buena() ? '¡Ese es el lado bueno!' : 'Espera a que se voltee'; if (en === 'kenny' && tomas) pista = cierra() ? 'Tiene los ojos cerrados' : '¡Ahora!';
      if (cerca && coli < .5) pista = susto ? 'Se asustó. Más despacito' : 'Quietecita…'; if (en === 'colibri') pista = '¡Ahí está!';
      if (!pista && buscando > 16 && dicho.dona && !listo(1) && Math.hypot(S.dona.x - px, S.dona.z - pz) < 11) pista = 'Mira hacia la casa, bien arriba';
      if (en !== engancha) { engancha = en; if (en) sonar('toque'); } marcoEl.classList.toggle('listo', !!en); if (pistaEl.textContent !== pista) pistaEl.textContent = pista; pistaEl.hidden = !pista;
      quietaEl.hidden = !(cerca && coli < .5 && !susto); quietaEl.firstChild.style.width = Math.min(100, calma / 2.3 * 100) + '%';
    }
    const A = M.AIRES, DIA = { ...M.entre(A.manana, A.dorada, .25), dens: .0052 }, TARDE = { ...M.entre(A.dorada, A.manana, .25), dens: .005 };
    function dibujar(dt, e, foto) {
      const visor = e === 'visor', fin = e === 'final', py = g(px, pz); R.curva = 0; R.aire = fin || e === 'fin' ? TARDE : DIA; R.aire.fondo = rgb('#f3ead0');
      if (visor) camaraVisor([px, py + 2.5, pz], giro, alza);
      else if (fin) { const o = [CITA.x + 1.3, g(CITA.x, CITA.z) + 2.6, CITA.z + 9.4]; camaraVisor(o, -.1, .03); }
      else {
        const asp = R.W ? R.W / Math.max(1, R.H) : 1.3, k = (asp < .6 ? 1.62 : asp < .85 ? 1.42 : asp > 1.8 ? 1 : 1.12), s = 1 - Math.exp(-dt * 3.4); let X = px, Z = pz, K2 = k;
        if (e === 'fin') { X = CITA.x; Z = CITA.z + 1; K2 = k * mezcla(.8, 1.08, suave(0, 5, tFin)); R.inclina = J.tapado(dt); } else R.inclina = 0; cx = mezcla(cx, X, s); cz = mezcla(cz, Z, s);
        const v = e === 'fin' && !quieto ? Math.sin(tFin * .22) * 3 : 0, x = limitar(cx, -19, 19); R.camara([x + v, 6.6 * K2 + 1.2, cz + 13.8 * K2], [x, 2.9, cz - 2.6], .66, 260);
      }
      { const L = R.pinta; L.fill(0); let i = 0; const pon = (x, z, r) => { if (i < 12) { L[i * 3] = x; L[i * 3 + 1] = z; L[i * 3 + 2] = r; i++; } }; if (e === 'camina' || e === 'espera') pon(px, pz, 1.9 + (quieto ? 0 : Math.sin(t * 2) * .08)); if (fin) pon(mezcla(CITA.x + 3.2, CITA.x + 1.1, corre), mezcla(CITA.z + 5.2, CITA.z, corre), cuenta ? 1.6 : 0); for (const m of pinta.slice(-11)) pon(m[0], m[1], m[2]); }
      R.cielo(t); R.dibujar([[suelo]]);
      const sombra = (x, y, z, w) => R.lamina('sombra', x, y + .06, z, w * .42, { modo: 1, ancho: w }), viento = x => quieto ? 0 : Math.sin(t * 1.6 + x) * .06, o = R.cam.ojo;
      for (const m of matas) if (!(visor && Math.hypot(m.x - px, m.z - pz) < 1.8) && (m.x - o[0]) * R.cam.fre[0] + (m.z - o[2]) * R.cam.fre[2] > -1) R.lamina(m.n, m.x, m.y, m.z, m.s, { giro: viento(m.x) });
      const salta = f => quieto ? 0 : Math.abs(Math.sin(t * f)) * .14, fiesta = e === 'fin' ? 1 : 0;
      // la vaca cambia de lado con un saltico
      { const b = buena(), s = S.vaca, u = (t * .36) % 1, h = quieto ? 0 : Math.max(0, 1 - Math.min(Math.abs(u - .56), u, 1 - u) * 14) * .35; sombra(s.x, s.y, s.z, 4); R.lamina(listo(0) || b ? 'vaca' : 'vacaMala', s.x, s.y - .05 + h + fiesta * salta(4), s.z, s.h, { espejo: !(listo(0) || b) }); }
      { const s = S.dona; sombra(s.x, s.y, s.z, 2.6); R.lamina(listo(1) ? 'donaFeliz' : 'dona', s.x, s.y + (listo(1) ? salta(3) * .5 : 0), s.z, s.h, { giro: listo(1) || quieto ? 0 : Math.sin(t * 2.4) * .04 }); }
      { const s = S.gallina, vuela = gallinaV > 0 && gallinaV < 1; if (gallinaV >= 1) sombra(s.x, s.y, s.z, 1.2); R.lamina('gallina', s.x, s.y + (vuela ? 0 : salta(2.2) * .5), s.z, s.h, { espejo: !listo(1) && Math.sin(t * .7) > 0, giro: vuela ? Math.sin(t * 22) * .16 : 0 }); if (vuela) for (let k = 0; k < 5; k++) R.petalo(s.x + Math.sin(t * 3 + k * 2) * .8, s.y + 1 - (t * .9 + k * .3) % 1.5, s.z + .2, t * 2 + k, k, t, .26, rgb('#fffaf0'), .1); }
      if (!(fin && llego) && e !== 'fin') { const an = listos() >= 4 && Math.hypot(CITA.x - kx, CITA.z - kz) > .06, y = S.kenny.y, no = gesto ? gesto === 'no' : !listo(2) && (tomas ? visor && cierra() : ojos > .55); sombra(kx, y, kz, 2.4); R.lamina(no ? 'kennyNo' : listo(2) && !an ? 'kennyFeliz' : 'kenny', kx - (fin ? .9 : 0), y + (an ? Math.abs(Math.sin(t * 9)) * .16 : 0), kz, 3.35, { giro: an ? Math.sin(t * 9) * .06 : 0 }); }
      { const s = S.burrita; sombra(s.x, s.y, s.z, 5); R.lamina('moto', s.x, s.y - .12, s.z, s.h, {}); }
      for (let k = 0; k < 3; k++) { const a = t * .16 + k * .55, x = LAGO.x + Math.cos(a) * (1.9 - k * .1), z = LAGO.z + Math.sin(a) * 1.7; R.lamina('onda', x, S.patos.y + .13, z, .5, { modo: 1, ancho: 1.7 - k * .3, alfa: .6 }); R.lamina('pato', x, S.patos.y + .06 + viento(k * 2) * .5, z, k ? .62 : 1.05, { espejo: Math.sin(a) > 0 }); }
      if (coli > .01 && (visor || foto)) R.lamina(Math.floor(t * 22) % 2 ? 'coli0' : 'coli1', S.colibri.x, S.colibri.y, S.colibri.z, S.colibri.h, { alfa: 2, espejo: Math.sin(giro) > .2 }); else if (listo(3) && !visor) { const a = t * .9; R.lamina(Math.floor(t * 22) % 2 ? 'coli0' : 'coli1', JARDIN.x + Math.cos(a) * 1.6, 2.7 + Math.sin(t * 2) * .3, JARDIN.z + Math.sin(a), .85, { espejo: Math.sin(a) > 0 }); }
      // los pétalos del guayacán
      for (let k = 0; k < 34; k++) { const a = azar(k, 31) * T2, r = Math.sqrt(azar(k, 32)) * 5.4, u = ((azar(k, 33) * 7.5 - t * .75) % 7.5 + 7.5) % 7.5; R.petalo(ARBOL.x + Math.cos(a) * r + Math.sin(t * .8 + k) * .5, S.guayacan.y + u, ARBOL.z + Math.sin(a) * r + 1, k + t * 1.5, k * 2 + t, k, .3, k % 3 ? rgb('#f8d05e') : rgb('#f5b942'), .15); }
      for (let k = 0; k < 46; k++) { const a = azar(k, 41) * T2, r = 1 + Math.sqrt(azar(k, 42)) * 4.6, x = ARBOL.x + Math.cos(a) * r, z = ARBOL.z + Math.sin(a) * r; R.petalo(x, g(x, z) + .1, z, -1.4, 0, k, .3, k % 3 ? rgb('#f8d05e') : rgb('#f5b942'), .1); }
      if (e === 'fin' || fin && llego) { sombra(CITA.x, S.cita.y, CITA.z, 5); R.lamina('pareja', CITA.x, S.cita.y + salta(3.4), CITA.z, 3.35, { giro: quieto ? 0 : Math.sin(t * 3.4) * .03 }); }
      else if (fin && cuenta) { const x = mezcla(CITA.x + 3.2, CITA.x + 1.1, corre), z = mezcla(CITA.z + 5.2, CITA.z, corre), y = g(x, z), h = Math.abs(Math.sin(anda * 11)) * .28; sombra(x, y, z, 2.2); R.lamina('cataCorre', x, y + h, z, 3.1, { giro: Math.sin(anda * 11) * .1, espejo: false }); }
      else if (!visor && !fin) { const h = anda ? Math.abs(Math.sin(anda * 9.5)) * .24 : 0; sombra(px, py, pz, 2.3 - h * 2); R.lamina('cata', px, py + h, pz, 3.1 * (1 + (anda || quieto ? 0 : Math.sin(t * 2.2) * .008)), { giro: anda ? Math.sin(anda * 9.5) * .07 : 0, espejo: vista > 0 }); }
      if (e === 'camina') { for (const n in DE) if (!listo(DE[n]) && visible(n)) { const s = S[n]; R.lamina('aviso', s.x, s.y + s.h + .35 + (quieto ? 0 : Math.sin(t * 3 + s.x) * .13), s.z, 1.45, { alfa: 2 }); } if (camino) R.lamina('luz', camino[0], g(...camino) + .12, camino[1], 2, { modo: 1, luz: 1, alfa: .9 }); }
      if (e === 'fin') for (let k = 0; k < 90; k++) { const f = [rgb('#f6a9bd'), rgb('#f8d678'), rgb('#fff3dc')][k % 3]; R.petalo(CITA.x - 14 + azar(k, 1) * 28 + Math.sin(t + k) * .5, ((azar(k, 3) * 11 - t * .9) % 11 + 11) % 11, CITA.z - 6 + azar(k, 2) * 16, k + t * 1.4, k * 2 + t, k, .3, f, .2); }
      for (const k of chispas) R.lamina('corazon', k.x, k.y, k.z, .55, { modo: 2, giro: k.g, alfa: k.t < .7 ? 2 : (1.3 - k.t) / .6 });
      R.terminar();
    }
    J.bucle(R, paso);
    if (window.__juego) Object.assign(window.__juego, { S, irA, ganar, subirCamara, bajarCamara, disparar, apuntar, zoom: poner, ver: () => ({ estado, px, pz, giro, alza, zoom, mascara, engancha, tomas, coli, calma, cuenta, corre, camino, t, buena: buena() }), va: (x, z) => { px = x; pz = z; } });
    J.lista();
  }

  return { abrir, TODOS, ENCARGOS };
})();
