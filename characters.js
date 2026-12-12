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
    const isLong = style === 'long' || style === 'curlyLong';
    let g = '';

    // Pelo de atrás (largo)
    if (isLong) {
      g += `<path d="M${cx - 54} 92 Q${cx - 66} 178 ${cx - 34} 194 L${cx + 34} 194 Q${cx + 66} 178 ${cx + 54} 92 Z" fill="${hd}"/>`;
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
    g += `<circle cx="${cx}" cy="${isLong ? 90 : 87}" r="${isLong ? 54 : 51}" fill="${h}"/>`;
    if (style === 'bun') g += `<circle cx="${cx}" cy="34" r="20" fill="${h}"/>`;
    if (style === 'curly' || style === 'curlyLong') {
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        g += `<circle cx="${cx + Math.cos(a) * 50}" cy="${90 + Math.sin(a) * 50}" r="13" fill="${h}"/>`;
      }
    }

    // Orejas y cara
    g += `<circle cx="${cx - 46}" cy="108" r="8" fill="${s}"/><circle cx="${cx + 46}" cy="108" r="8" fill="${s}"/>`;
    g += `<ellipse cx="${cx}" cy="104" rx="46" ry="44" fill="${s}"/>`;

    // Barba
    if (p.beard) {
      g += `<path d="M${cx - 45} 108 Q${cx - 42} 152 ${cx} 154 Q${cx + 42} 152 ${cx + 45} 108 Q${cx + 34} 140 ${cx} 141 Q${cx - 34} 140 ${cx - 45} 108 Z" fill="${h}" opacity=".85"/>`;
    }

    // Flequillo
    if (isLong) {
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

  window.Characters = { couple, single, shade };
})();
