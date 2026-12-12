// Ilustraciones de los personajes, dibujadas con SVG a partir de STORY_CONFIG.
(function () {
  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16);
    const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function flower(x, y) {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s += `<circle cx="${x + Math.cos(a) * 7}" cy="${y + Math.sin(a) * 7}" r="6" fill="#ffd1dc"/>`;
    }
    return s + `<circle cx="${x}" cy="${y}" r="4.5" fill="#f5c96a"/>`;
  }

  // dir = +1 si la pareja está a la derecha, -1 si está a la izquierda
  function person(p, cx, dir, hand) {
    const s = p.skin, h = p.hair, hd = shade(h, -0.25), o = p.outfitColor, od = shade(o, -0.25);
    const pants = p.pantsColor || shade(o, -0.45);
    const style = p.hairStyle || 'short';
    const isLong = style === 'long' || style === 'curlyLong' || style === 'longMiddle';
    let g = '';

    // Pelo con puntas más claras (degradado), si se configura hairEnds
    let hl = h, hb = hd;
    if (p.hairEnds) {
      const id = 'hg' + Math.round(cx);
      g += `<defs><linearGradient id="${id}" x1="0" y1="60" x2="0" y2="195" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${h}"/><stop offset=".4" stop-color="${h}"/><stop offset="1" stop-color="${p.hairEnds}"/></linearGradient>`;
      g += `<linearGradient id="${id}b" x1="0" y1="60" x2="0" y2="195" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${hd}"/><stop offset=".4" stop-color="${hd}"/><stop offset="1" stop-color="${shade(p.hairEnds, -0.15)}"/></linearGradient></defs>`;
      hl = `url(#${id})`; hb = `url(#${id}b)`;
    }

    // Pelo de atrás (largo)
    if (isLong) {
      g += `<path d="M${cx - 54} 92 Q${cx - 66} 178 ${cx - 34} 194 L${cx + 34} 194 Q${cx + 66} 178 ${cx + 54} 92 Z" fill="${hb}"/>`;
    }

    // Piernas y zapatos
    const legColor = p.outfit === 'dress' ? s : pants;
    g += `<rect x="${cx - 15}" y="205" width="11" height="44" rx="5" fill="${legColor}"/>`;
    g += `<rect x="${cx + 4}" y="205" width="11" height="44" rx="5" fill="${legColor}"/>`;
    const shoe = p.shoeColor || (p.outfit === 'dress' ? shade(o, -0.35) : '#3a2a2a');
    g += `<ellipse cx="${cx - 11}" cy="250" rx="10" ry="5" fill="${shoe}"/><ellipse cx="${cx + 11}" cy="250" rx="10" ry="5" fill="${shoe}"/>`;

    // Cuerpo
    if (p.outfit === 'dress') {
      g += `<path d="M${cx - 20} 146 Q${cx - 26} 185 ${cx - 46} 224 Q${cx} 236 ${cx + 46} 224 Q${cx + 26} 185 ${cx + 20} 146 Z" fill="${o}"/>`;
      g += `<path d="M${cx - 41} 219 Q${cx} 230 ${cx + 41} 219" stroke="${od}" stroke-width="3" fill="none"/>`;
      g += `<path d="M${cx - 21} 170 Q${cx} 177 ${cx + 21} 170" stroke="${od}" stroke-width="4" fill="none"/>`;
      g += `<circle cx="${cx - 18}" cy="200" r="2.2" fill="#fff" opacity=".5"/><circle cx="${cx + 12}" cy="190" r="2" fill="#fff" opacity=".5"/><circle cx="${cx + 2}" cy="212" r="2.2" fill="#fff" opacity=".5"/>`;
    } else {
      g += `<path d="M${cx - 26} 150 Q${cx - 32} 180 ${cx - 29} 210 L${cx + 29} 210 Q${cx + 32} 180 ${cx + 26} 150 Z" fill="${o}"/>`;
      g += `<path d="M${cx - 9} 147 L${cx} 166 L${cx + 9} 147 Z" fill="${p.shirtColor || '#fff8ec'}"/>`;
      if (p.tie !== false) g += `<path d="M${cx - 3} 156 L${cx + 3} 156 L${cx + 4.5} 180 L${cx} 186 L${cx - 4.5} 180 Z" fill="${p.accentColor || '#c9405e'}"/>`;
      g += `<path d="M${cx - 9} 147 L${cx - 2} 190 M${cx + 9} 147 L${cx + 2} 190" stroke="${od}" stroke-width="2"/>`;
    }

    // Cuello
    g += `<rect x="${cx - 7}" y="134" width="14" height="18" rx="4" fill="${shade(s, -0.08)}"/>`;

    // Brazos
    const sleeve = p.outfit === 'dress' ? s : o;
    const outerX = cx - dir * 23, innerX = cx + dir * 21;
    g += `<path d="M${outerX} 156 Q${outerX - dir * 13} 180 ${outerX - dir * 9} 203" stroke="${sleeve}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    g += `<circle cx="${outerX - dir * 9}" cy="206" r="6.5" fill="${s}"/>`;
    g += `<path d="M${innerX} 156 Q${innerX + dir * 6} 186 ${hand[0]} ${hand[1]}" stroke="${sleeve}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    g += `<circle cx="${hand[0]}" cy="${hand[1]}" r="6.5" fill="${s}"/>`;

    // Cabeza: pelo de base
    const capR = style === 'curlyFringe' ? 49 : (isLong ? 54 : 51);
    g += `<circle cx="${cx}" cy="${isLong ? 90 : 87}" r="${capR}" fill="${h}"/>`;
    if (style === 'bun') g += `<circle cx="${cx}" cy="34" r="20" fill="${h}"/>`;
    if (style === 'curlyTop') {
      // Afro recogido arriba: un copo de rizos sobre la cabeza
      const curls = [[0, 26, 17], [-20, 32, 15], [20, 32, 15], [-34, 46, 13], [34, 46, 13], [-11, 14, 13], [11, 14, 13], [0, 44, 16], [-24, 52, 12], [24, 52, 12]];
      for (const [dx, y, r] of curls) g += `<circle cx="${cx + dx}" cy="${y}" r="${r}" fill="${h}"/>`;
      for (const [dx, y] of [[-14, 20], [12, 28], [-26, 42], [26, 40], [2, 36]]) {
        g += `<path d="M${cx + dx - 5} ${y} q5 -6 10 0" stroke="${shade(h, 0.25)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      }
    }
    if (style === 'curly' || style === 'curlyLong') {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        g += `<circle cx="${cx + Math.cos(a) * 50}" cy="${90 + Math.sin(a) * 50}" r="13" fill="${h}"/>`;
      }
    }

    // Orejas y cara
    g += `<circle cx="${cx - 46}" cy="108" r="8" fill="${s}"/><circle cx="${cx + 46}" cy="108" r="8" fill="${s}"/>`;
    g += `<ellipse cx="${cx}" cy="104" rx="46" ry="44" fill="${s}"/>`;

    // Barba y bigote
    if (p.beard) {
      g += `<path d="M${cx - 45} 108 Q${cx - 42} 149 ${cx} 151 Q${cx + 42} 149 ${cx + 45} 108 Q${cx + 38} 138 ${cx + 12} 141 Q${cx} 143 ${cx - 12} 141 Q${cx - 38} 138 ${cx - 45} 108 Z" fill="${h}" opacity=".85"/>`;
      g += `<path d="M${cx - 11} 120 Q${cx} 115 ${cx + 11} 120" stroke="${h}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    if (p.earring) {
      const ec = p.earringColor || '#f5c96a';
      g += `<circle cx="${cx - 47}" cy="116" r="3" fill="${ec}" stroke="${shade(ec, -0.3)}" stroke-width="1"/><circle cx="${cx - 48}" cy="115" r="1" fill="#fff"/>`;
    }

    // Flequillo
    if (style === 'longMiddle') {
      g += `<path d="M${cx - 49} 116 C${cx - 58} 40 ${cx + 58} 40 ${cx + 49} 116 C${cx + 46} 84 ${cx + 24} 64 ${cx} 60 C${cx - 24} 64 ${cx - 46} 84 ${cx - 49} 116 Z" fill="${h}"/>`;
      g += `<path d="M${cx} 44 L${cx} 60" stroke="${hd}" stroke-width="2"/>`;
      g += `<path d="M${cx - 48} 100 Q${cx - 60} 156 ${cx - 42} 184 Q${cx - 40} 142 ${cx - 41} 104 Z" fill="${hl}"/>`;
      g += `<path d="M${cx + 48} 100 Q${cx + 60} 156 ${cx + 42} 184 Q${cx + 40} 142 ${cx + 41} 104 Z" fill="${hl}"/>`;
      g += `<path d="M${cx - 30} 58 Q${cx - 44} 80 ${cx - 46} 110 M${cx + 30} 58 Q${cx + 44} 80 ${cx + 46} 110" stroke="${shade(h, 0.2)}" stroke-width="2" fill="none" opacity=".7"/>`;
    } else if (style === 'curlyFringe') {
      // Rizos arriba que caen hacia la frente, lados cortos
      g += `<path d="M${cx - 46} 98 C${cx - 50} 54 ${cx + 50} 54 ${cx + 46} 98 C${cx + 40} 80 ${cx + 24} 72 ${cx + 6} 72 C${cx - 14} 72 ${cx - 38} 80 ${cx - 46} 98 Z" fill="${h}"/>`;
      const curls = [[-30, 52, 13], [-14, 44, 15], [4, 40, 16], [22, 44, 15], [36, 54, 12], [-22, 62, 11], [-4, 60, 12], [14, 62, 11], [28, 66, 9], [-10, 73, 8], [4, 76, 7], [-22, 71, 6], [18, 72, 6]];
      for (const [dx, y, r] of curls) g += `<circle cx="${cx + dx}" cy="${y}" r="${r}" fill="${h}"/>`;
      for (const [dx, y] of [[-16, 42], [6, 36], [24, 46], [-26, 56], [-6, 58], [14, 60], [-8, 72]]) {
        g += `<path d="M${cx + dx - 4} ${y} q4 -5 8 0" stroke="${shade(h, 0.3)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
      }
    } else if (style === 'curlyTop') {
      g += `<path d="M${cx - 47} 100 C${cx - 50} 56 ${cx + 50} 56 ${cx + 47} 100 C${cx + 42} 80 ${cx + 22} 72 ${cx} 73 C${cx - 22} 72 ${cx - 42} 80 ${cx - 47} 100 Z" fill="${h}"/>`;
    } else if (isLong) {
      g += `<path d="M${cx - 49} 114 C${cx - 58} 42 ${cx + 58} 42 ${cx + 49} 114 C${cx + 43} 88 ${cx + 27} 74 ${cx + 8} 70 C${cx - 14} 84 ${cx - 38} 90 ${cx - 49} 114 Z" fill="${h}"/>`;
      g += `<path d="M${cx - 48} 100 Q${cx - 58} 152 ${cx - 40} 176 Q${cx - 40} 140 ${cx - 40} 104 Z" fill="${h}"/>`;
      g += `<path d="M${cx + 48} 100 Q${cx + 58} 152 ${cx + 40} 176 Q${cx + 40} 140 ${cx + 40} 104 Z" fill="${h}"/>`;
    } else if (style === 'bun') {
      g += `<path d="M${cx - 48} 102 C${cx - 50} 50 ${cx + 50} 50 ${cx + 48} 102 C${cx + 40} 78 ${cx + 20} 70 ${cx} 72 C${cx - 20} 70 ${cx - 40} 78 ${cx - 48} 102 Z" fill="${h}"/>`;
    } else {
      g += `<path d="M${cx - 48} 104 C${cx - 53} 46 ${cx + 53} 46 ${cx + 48} 104 C${cx + 44} 82 ${cx + 30} 70 ${cx + 12} 77 C${cx - 4} 66 ${cx - 30} 73 ${cx - 48} 104 Z" fill="${h}"/>`;
    }

    // Cejas, ojos, mejillas, sonrisa
    g += `<path d="M${cx - 23} 94 Q${cx - 16} 90 ${cx - 9} 94 M${cx + 9} 94 Q${cx + 16} 90 ${cx + 23} 94" stroke="${hd}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    g += `<g class="eyes"><ellipse cx="${cx - 16}" cy="108" rx="5" ry="6.5" fill="#2a1a1f"/><ellipse cx="${cx + 16}" cy="108" rx="5" ry="6.5" fill="#2a1a1f"/>`;
    g += `<circle cx="${cx - 14}" cy="105.5" r="1.9" fill="#fff"/><circle cx="${cx + 18}" cy="105.5" r="1.9" fill="#fff"/></g>`;
    if (p.glasses) {
      g += `<circle cx="${cx - 16}" cy="108" r="11" stroke="#3a2a2a" stroke-width="2.4" fill="none"/><circle cx="${cx + 16}" cy="108" r="11" stroke="#3a2a2a" stroke-width="2.4" fill="none"/><path d="M${cx - 5} 107 L${cx + 5} 107" stroke="#3a2a2a" stroke-width="2.4"/>`;
    }
    g += `<ellipse cx="${cx - 27}" cy="122" rx="7" ry="4.5" fill="#f28fad" opacity=".55"/><ellipse cx="${cx + 27}" cy="122" rx="7" ry="4.5" fill="#f28fad" opacity=".55"/>`;
    g += `<path d="M${cx - 8} 123 Q${cx} 131 ${cx + 8} 123" stroke="#7a3343" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

    if (p.accessory === 'flower') g += flower(cx + dir * -34, 60);

    return `<g class="person">${g}</g>`;
  }

  function couple(cfg, opts = {}) {
    const left = cfg.el, right = cfg.ella;
    const heart = opts.heart !== false;
    let s = `<svg class="couple" viewBox="0 0 400 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${left.name} y ${right.name} tomados de la mano">`;
    s += `<ellipse cx="200" cy="254" rx="130" ry="10" fill="#000" opacity=".12"/>`;
    s += `<g class="sway-l">${person(left, 140, 1, [195, 197])}</g>`;
    s += `<g class="sway-r">${person(right, 260, -1, [205, 197])}</g>`;
    if (heart) s += `<g class="float-heart"><path d="M200 34 C200 24 186 18 180 28 C174 38 190 48 200 56 C210 48 226 38 220 28 C214 18 200 24 200 34Z" fill="#f2557d"/><circle cx="188" cy="30" r="3" fill="#fff" opacity=".6"/></g>`;
    return s + '</svg>';
  }

  function single(p, dir = 1) {
    return `<svg class="single" viewBox="40 20 220 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}">${person(p, 150, dir, [150 + dir * 34, 200])}</svg>`;
  }

  // ---------- Escena: los dos en la moto, camino a la finca ----------
  function pine(x, y, s = 1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-6" width="6" height="12" fill="#5b3b25"/>
      <path d="M0 -62 L-16 -30 L16 -30 Z M0 -46 L-20 -12 L20 -12 Z M0 -30 L-24 4 L24 4 Z" fill="#2f6b45" transform="translate(0 -4)"/></g>`;
  }
  function cow(x, y, flip = 1) {
    return `<g transform="translate(${x} ${y}) scale(${flip} 1)">
      <rect x="-14" y="-10" width="28" height="15" rx="6" fill="#fdfdfb"/>
      <ellipse cx="-6" cy="-5" rx="5" ry="4" fill="#2b2b2b"/><ellipse cx="7" cy="0" rx="4" ry="3" fill="#2b2b2b"/>
      <rect x="-11" y="3" width="3.5" height="9" fill="#fdfdfb"/><rect x="7" y="3" width="3.5" height="9" fill="#fdfdfb"/>
      <rect x="13" y="-14" width="10" height="9" rx="3" fill="#fdfdfb"/><ellipse cx="22" cy="-7" rx="3" ry="2.4" fill="#f2b8c6"/>
      <path d="M14 -14 l-3 -3 M21 -14 l3 -3" stroke="#8a7a6a" stroke-width="1.6"/></g>`;
  }
  function finca(x, y) {
    return `<g transform="translate(${x} ${y})">
      <rect x="0" y="0" width="86" height="42" fill="#fdfaf3"/>
      <path d="M-8 3 L43 -24 L94 3 Z" fill="#c4553a"/><path d="M-8 3 L94 3" stroke="#9a3f2a" stroke-width="3"/>
      <rect x="10" y="16" width="13" height="26" fill="#2e7d6b"/><rect x="34" y="13" width="13" height="13" fill="#d9483b"/>
      <rect x="58" y="13" width="13" height="13" fill="#2f5fa7"/><rect x="0" y="36" width="86" height="6" fill="#e9dcc3"/>
      <circle cx="80" cy="-6" r="0"/></g>`;
  }
  function landscape(offset) {
    let s = `<g transform="translate(${offset} 0)">`;
    s += `<path d="M0 250 Q100 205 200 238 T400 226 T600 240 T800 250 V300 H0Z" fill="#6fae63"/>`;
    s += finca(470, 196);
    s += `<path d="M560 238 L560 224 M600 240 L600 226 M640 242 L640 228 M556 230 L644 234" stroke="#8a6a4a" stroke-width="2.5"/>`;
    s += cow(150, 246) + cow(210, 252, -1) + cow(640, 256);
    s += pine(40, 236, .9) + pine(80, 240, .7) + pine(330, 232, 1) + pine(370, 238, .75) + pine(740, 242, .9);
    return s + '</g>';
  }
  function near(offset, sign) {
    let s = `<g transform="translate(${offset} 0)">`;
    s += `<rect x="0" y="288" width="800" height="16" fill="#4f8f48"/>`;
    for (let x = 30; x < 800; x += 90) s += `<rect x="${x}" y="270" width="6" height="26" fill="#8a6a4a"/>`;
    s += `<path d="M0 278 H800" stroke="#8a6a4a" stroke-width="2"/>`;
    if (sign) {
      s += `<rect x="608" y="226" width="7" height="66" fill="#6b4a2e"/>`;
      s += `<rect x="560" y="214" width="112" height="32" rx="5" fill="#2e7d4f" stroke="#fff" stroke-width="2.5"/>`;
      s += `<text x="616" y="236" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="700" font-size="15" fill="#fff">${sign} →</text>`;
    }
    return s + '</g>';
  }
  function wheel(cx, cy) {
    let spokes = '';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      spokes += `<path d="M${cx} ${cy} L${(cx + Math.cos(a) * 23).toFixed(1)} ${(cy + Math.sin(a) * 23).toFixed(1)}" stroke="#c9ccd3" stroke-width="2.5"/>`;
    }
    return `<circle cx="${cx}" cy="${cy}" r="35" fill="#1f1f24"/><circle cx="${cx}" cy="${cy}" r="35" fill="none" stroke="#33343a" stroke-width="4" stroke-dasharray="4 5"/>
      <g class="m-spin"><circle cx="${cx}" cy="${cy}" r="25" fill="#2a2b30" stroke="#c9ccd3" stroke-width="3"/>${spokes}</g>
      <circle cx="${cx}" cy="${cy}" r="6" fill="#c9ccd3"/>`;
  }
  function rider(p, hx, hy, sx, sy, headX, headY, helmet, armTo, legTo, opts = {}) {
    const top = opts.top || p.outfitColor, pants = opts.pants || p.pantsColor || '#2b2f3a';
    let g = '';
    // pierna
    g += `<path d="M${hx} ${hy} L${legTo[0]} ${legTo[1]} L${legTo[2]} ${legTo[3]}" stroke="${pants}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<ellipse cx="${legTo[2] + 4}" cy="${legTo[3] + 4}" rx="9" ry="5" fill="#3a2a2a"/>`;
    // torso
    g += `<path d="M${hx} ${hy} L${sx} ${sy}" stroke="${top}" stroke-width="22" stroke-linecap="round"/>`;
    // pelo al viento (largo)
    if (opts.hairWind) {
      g += `<path class="m-hair" d="M${headX - 12} ${headY + 2} C${headX - 32} ${headY + 4} ${headX - 40} ${headY + 22} ${headX - 58} ${headY + 18} C${headX - 44} ${headY + 30} ${headX - 26} ${headY + 30} ${headX - 10} ${headY + 16} Z" fill="${p.hairEnds || p.hair}"/>`;
    }
    // brazo
    g += `<path d="M${sx + 2} ${sy + 4} L${armTo[0]} ${armTo[1]} L${armTo[2]} ${armTo[3]}" stroke="${top}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<circle cx="${armTo[2]}" cy="${armTo[3]}" r="5.5" fill="${p.skin}"/>`;
    // cabeza con casco abierto
    g += `<circle cx="${headX - 3}" cy="${headY - 3}" r="20" fill="${helmet}"/>`;
    g += `<ellipse cx="${headX + 5}" cy="${headY + 4}" rx="12" ry="13" fill="${p.skin}"/>`;
    g += `<path d="M${headX - 6} ${headY - 7} Q${headX + 8} ${headY - 15} ${headX + 19} ${headY - 6}" stroke="${shade(helmet, -0.25)}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    g += `<ellipse cx="${headX + 10}" cy="${headY + 1}" rx="2" ry="2.6" fill="#2a1a1f"/>`;
    g += `<ellipse cx="${headX + 7}" cy="${headY + 9}" rx="3.5" ry="2.2" fill="#f28fad" opacity=".55"/>`;
    if (p.beard) g += `<path d="M${headX - 3} ${headY + 8} Q${headX + 2} ${headY + 19} ${headX + 14} ${headY + 14}" stroke="${p.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${headX + 9} ${headY + 10} Q${headX + 13} ${headY + 13} ${headX + 16} ${headY + 9}" stroke="#7a3343" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M${headX - 10} ${headY + 12} L${headX - 2} ${headY + 17}" stroke="#2a2a2a" stroke-width="2"/>`;
    return g;
  }
  function motoScene(cfg) {
    const m = cfg.moto || {};
    const white = m.color || '#f7f8fa', line = '#d3d7de', accent = m.accent || '#1f3a8a', accent2 = m.accent2 || '#c8102e';
    let s = `<svg class="moto-scene" viewBox="0 0 800 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${cfg.el.name} y ${cfg.ella.name} en la moto camino a ${m.destino || 'la finca'}">`;
    s += `<defs><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcbee"/><stop offset="1" stop-color="#fde9cc"/></linearGradient>
      <clipPath id="mClip"><rect width="800" height="380" rx="18"/></clipPath></defs>`;
    s += `<g clip-path="url(#mClip)"><rect width="800" height="380" fill="url(#mSky)"/>`;
    s += `<circle cx="660" cy="78" r="36" fill="#ffe08a"/><circle cx="660" cy="78" r="52" fill="#ffe08a" opacity=".25"/>`;
    s += `<g class="m-clouds">${[[80, 70], [300, 50], [520, 90], [880, 70], [1100, 50], [1320, 90]].map(([x, y]) => `<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="38" ry="13"/><ellipse cx="${x + 20}" cy="${y - 9}" rx="22" ry="13"/><ellipse cx="${x - 16}" cy="${y - 5}" rx="16" ry="10"/></g>`).join('')}</g>`;
    s += `<path d="M0 225 Q90 140 200 190 T420 165 T620 185 T800 160 V300 H0Z" fill="#9cc49a"/>`;
    s += `<path d="M0 235 Q140 180 260 215 T520 200 T800 215 V300 H0Z" fill="#86b97f"/>`;
    s += `<g class="m-far">${landscape(0)}${landscape(800)}</g>`;
    s += `<g class="m-near">${near(0, m.destino || 'Entrerríos')}${near(800, '')}</g>`;
    s += `<rect x="0" y="300" width="800" height="80" fill="#5b5662"/><rect x="0" y="300" width="800" height="5" fill="#d9d4c6"/>`;
    s += `<path class="m-dash" d="M0 342 H800" stroke="#fff" stroke-width="5" stroke-dasharray="44 40"/>`;

    // Moto (coordenadas locales), con los dos encima
    let b = '';
    b += `<ellipse cx="148" cy="190" rx="130" ry="9" fill="#000" opacity=".18"/>`;
    b += `<path d="M58 150 L132 134" stroke="#2c2e33" stroke-width="9" stroke-linecap="round"/>`;
    b += wheel(58, 150) + wheel(238, 150);
    b += `<path d="M140 152 L98 146 L66 122" stroke="#9aa0a8" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="112" width="34" height="13" rx="6" fill="#b5bac2" transform="rotate(28 57 118)"/>`;
    b += `<rect x="120" y="112" width="58" height="40" rx="9" fill="#5d6169"/><path d="M128 120 H170 M128 128 H170 M128 136 H170" stroke="#7a7f88" stroke-width="2"/>`;
    b += `<path d="M238 150 L206 64" stroke="#c9ccd3" stroke-width="8" stroke-linecap="round"/>`;
    b += `<path d="M212 128 Q238 104 266 124 L256 128 Q238 114 220 132 Z" fill="${white}" stroke="${line}" stroke-width="2"/>`;
    b += `<path d="M28 94 L112 102 L124 116 L46 112 Z" fill="${white}" stroke="${line}" stroke-width="2"/><path d="M24 90 L64 95" stroke="#2c2e33" stroke-width="4" stroke-linecap="round"/>`;
    b += `<ellipse cx="34" cy="100" rx="5" ry="3.5" fill="#e0473b"/>`;
    b += `<path d="M112 110 L152 84 L206 76 L224 96 L216 118 L172 120 L132 124 Z" fill="${white}" stroke="${line}" stroke-width="2"/>`;
    b += `<path d="M150 94 L202 86 L210 98 L160 105 Z" fill="${accent}"/><path d="M160 107 L212 100" stroke="${accent2}" stroke-width="3"/>`;
    b += `<path d="M62 100 Q104 90 152 95 L152 104 Q104 104 66 109 Z" fill="#26272c"/>`;
    b += `<path d="M204 70 L240 88 L228 104 L208 96 Z" fill="${white}" stroke="${line}" stroke-width="2"/>`;
    b += `<path d="M236 92 L262 104 L244 110 Z" fill="${white}" stroke="${line}" stroke-width="2"/>`;
    b += `<ellipse cx="232" cy="92" rx="6" ry="4.5" fill="#fff6c2" stroke="#c9ccd3"/>`;
    b += `<path class="m-beam" d="M238 92 L330 70 L330 118 Z" fill="#fff6c2" opacity=".25"/>`;
    b += `<path d="M204 72 L216 32 L230 38 L222 82 Z" fill="#a9c6dc" opacity=".8" stroke="#6c8aa3" stroke-width="1.5"/>`;
    b += `<path d="M202 62 L188 56" stroke="#26272c" stroke-width="5" stroke-linecap="round"/>`;
    // Cata atrás, abrazando a Kenny
    b += rider(cfg.ella, 96, 98, 104, 58, 106, 36, m.cascoElla || '#f4f1ec', [124, 76, 146, 80], [122, 112, 112, 140],
      { top: cfg.ella.outfitColor, pants: '#3b5478', hairWind: true });
    // Kenny adelante, manejando
    b += rider(cfg.el, 134, 96, 148, 54, 156, 32, m.cascoEl || '#26272c', [170, 66, 190, 60], [164, 108, 154, 140],
      { top: cfg.el.outfitColor, pants: cfg.el.pantsColor });
    b += `<path d="M150 76 Q158 84 162 82" stroke="${cfg.ella.skin}" stroke-width="6" fill="none" stroke-linecap="round"/>`;

    s += `<g transform="translate(250 140)"><g class="m-bob">${b}</g></g>`;
    s += `<g class="m-hearts"><text x="420" y="150" font-size="20">💕</text><text x="390" y="120" font-size="14">💗</text></g>`;
    s += `</g></svg>`;
    return s;
  }

  window.Characters = { couple, single, shade, motoScene };
})();
