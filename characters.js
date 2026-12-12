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
    // Sonrisa grande, con dientes
    g += `<path d="M${cx - 11} 122 Q${cx} 137 ${cx + 11} 122 Z" fill="#7a3343" stroke="#7a3343" stroke-width="1.5" stroke-linejoin="round"/>`;
    g += `<path d="M${cx - 9} 122.6 Q${cx} 128 ${cx + 9} 122.6 Z" fill="#fff"/>`;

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

  window.Characters = { couple, single, shade };
})();
