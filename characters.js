// Ilustraciones de los personajes, dibujadas con SVG a partir de STORY_CONFIG.
(function () {
  let dibujos = 0;
  function shade(hex, amt) {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const n = parseInt(c, 16);
    const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
    const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function flower(x, y, color = '#ffd1dc') {
    let s = '';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s += `<circle cx="${x + Math.cos(a) * 7}" cy="${y + Math.sin(a) * 7}" r="6" fill="${color}"/>`;
    }
    for(let i=0;i<5;i++) s += `<path transform="translate(${x} ${y}) rotate(${i*72})" d="M4 0L9 0" fill="none" stroke="${shade(color,-.23)}" stroke-linecap="round" stroke-width="1.3"/>`;
    return s + `<circle cx="${x}" cy="${y}" r="4.5" fill="#f5c96a"/>`;
  }


  // Cabeza (pelo, cara, barba, flequillo y opcionalmente casco), centrada en (cx, 104)
  function drawHead(p, cx, dir, opts = {}) {
    const s = p.skin, h = p.hair, hd = opts.hd || shade(h, -0.25), hl = opts.hl || h;
    const style = p.hairStyle || 'short';
    const isLong = style === 'long' || style === 'curlyLong' || style === 'longMiddle';
    let g = '';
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
      g += `<path d="M${cx - 45} 108 Q${cx - 42} 149 ${cx} 151 Q${cx + 42} 149 ${cx + 45} 108 Q${cx + 38} 138 ${cx + 12} 141 Q${cx} 143 ${cx - 12} 141 Q${cx - 38} 138 ${cx - 45} 108 Z" fill="${h}" opacity="${opts.impreso ? 1 : .85}"/>`;
      g += `<path d="M${cx - 11} 120 Q${cx} 115 ${cx + 11} 120" stroke="${h}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".9"/>`;
    }
    if (p.earring) {
      const ec = p.earringColor || '#f5c96a';
      g += `<circle cx="${cx - 47}" cy="116" r="3" fill="${ec}" stroke="${shade(ec, -0.3)}" stroke-width="1"/><circle cx="${cx - 48}" cy="115" r="1" fill="#fff"/>`;
    }

    // Flequillo
    if (style === 'longMiddle') {
      // Una sola caída por lado, de la raya a las puntas: enmarca la cara y tapa las orejas
      for (const d of [-1, 1]) {
        const x = n => cx + d * n;
        g += `<path d="M${cx - d} 42 L${cx - d} 60 L${cx} 60 C${x(26)} 65 ${x(41)} 84 ${x(42)} 112 C${x(43)} 140 ${x(38)} 164 ${x(44)} 188 C${x(58)} 168 ${x(61)} 130 ${x(54)} 90 C${x(53)} 58 ${x(30)} 42 ${cx - d} 42 Z" fill="${hl}"/>`;
      }
      g += `<path d="M${cx} 44 L${cx} 60" stroke="${hd}" stroke-width="2"/>`;
      g += `<path d="M${cx - 30} 58 Q${cx - 44} 80 ${cx - 46} 110 M${cx + 30} 58 Q${cx + 44} 80 ${cx + 46} 110" stroke="${shade(h, 0.2)}" stroke-width="2" fill="none" opacity=".7"/>`;
      g += `<path transform="translate(${cx} 0)" d="M-48 124Q-50 147-46 163M49 119Q52 140 47 154" fill="none" stroke="#fff2da" opacity=".16" stroke-width="2" stroke-linecap="round"/>`;
      // Orejitas, con un mechón fino que les pasa por delante
      if (!opts.helmet) for (const d of [-1, 1]) {
        const x = n => cx + d * n;
        g += `<ellipse cx="${x(46.5)}" cy="109" rx="7.5" ry="9" fill="${s}"/>`;
        g += `<path d="M${x(48.5)} 104.5 q${d * 3.6} 4 0 9" stroke="${shade(s, -0.16)}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
        g += `<path d="M${x(35)} 78 C${x(39)} 90 ${x(41)} 100 ${x(41)} 113 C${x(41)} 130 ${x(40)} 146 ${x(42)} 162 C${x(46)} 146 ${x(47.5)} 128 ${x(46.5)} 112 C${x(46)} 98 ${x(44)} 86 ${x(41)} 76 Z" fill="${hl}"/>`;
      }
    } else if (style === 'curlyFringe') {
      // Rizos arriba que caen hacia la frente, lados cortos
      g += `<path d="M${cx - 46} 98 C${cx - 50} 54 ${cx + 50} 54 ${cx + 46} 98 C${cx + 40} 80 ${cx + 24} 72 ${cx + 6} 72 C${cx - 14} 72 ${cx - 38} 80 ${cx - 46} 98 Z" fill="${h}"/>`;
      g += `<rect x="${cx - 36}" y="60" width="72" height="15" fill="${h}"/>`;
      const curls = [[-30, 52, 13], [-14, 44, 15], [4, 40, 16], [22, 44, 15], [36, 54, 12], [-22, 62, 11], [-4, 60, 12], [14, 62, 11], [28, 66, 9], [-10, 73, 8], [4, 76, 7], [-22, 71, 6], [18, 72, 6]];
      for (const [dx, y, r] of curls) g += `<circle cx="${cx + dx}" cy="${y}" r="${r}" fill="${h}"/>`;
      for (const [dx, y] of [[-16, 42], [6, 36], [24, 46], [-26, 56], [-6, 58], [14, 60], [-8, 72]]) {
        g += `<path d="M${cx + dx - 4} ${y} q4 -5 8 0" stroke="${shade(h, 0.36)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      }
    } else if (style === 'curlyTop') {
      g += `<path d="M${cx - 47} 100 C${cx - 50} 56 ${cx + 50} 56 ${cx + 47} 100 C${cx + 42} 80 ${cx + 22} 72 ${cx} 73 C${cx - 22} 72 ${cx - 42} 80 ${cx - 47} 100 Z" fill="${h}"/>`;
    } else if (isLong) {
      g += `<path d="M${cx - 49} 114 C${cx - 58} 42 ${cx + 58} 42 ${cx + 49} 114 C${cx + 43} 88 ${cx + 27} 74 ${cx + 8} 70 C${cx - 14} 84 ${cx - 38} 90 ${cx - 49} 114 Z" fill="${h}"/>`;
      g += `<path d="M${cx - 48} 100 Q${cx - 58} 152 ${cx - 40} 176 Q${cx - 40} 140 ${cx - 40} 104 Z" fill="${h}"/>`;
      g += `<path d="M${cx + 48} 100 Q${cx + 58} 152 ${cx + 40} 176 Q${cx + 40} 140 ${cx + 40} 104 Z" fill="${h}"/>`;
    } else if (style === 'cortico') {
      // Corto y suelto: raya al lado, copete peinado y las patillas tapando media oreja
      g += `<g transform="translate(${cx} 0)">`;
      for (const d of [-1, 1]) g += `<g transform="scale(${d} 1)"><circle cx="48.5" cy="118" r="2.2" fill="#f5c96a"/><path d="M36 66C54 74 59 94 55 112C53 115 50 114 49 110C48 114 45 115 43 111C44 96 42 84 34 76Z" fill="${h}"/><path d="M48 82Q53 95 51 107" stroke="${hd}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/></g>`;
      g += `<path d="M-46 100C-62 22 58 18 47 98C45 87 40 79 32 74C26 71 20 66 16 59C6 71 -14 74 -27 77C-37 81 -44 90 -46 100Z" fill="${h}"/>`;
      g += `<path d="M17 39Q12 48 16 59M8 41Q-18 47 -36 73M12 48Q-4 62 -24 69M23 42Q38 52 42 76" stroke="${hd}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`;
      g += `<path d="M-4 40Q-30 45 -42 70M27 46Q36 52 40 63" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".5"/></g>`;
    } else if (style === 'bun') {
      g += `<path d="M${cx - 48} 102 C${cx - 50} 50 ${cx + 50} 50 ${cx + 48} 102 C${cx + 40} 78 ${cx + 20} 70 ${cx} 72 C${cx - 20} 70 ${cx - 40} 78 ${cx - 48} 102 Z" fill="${h}"/>`;
    } else {
      g += `<path d="M${cx - 48} 104 C${cx - 53} 46 ${cx + 53} 46 ${cx + 48} 104 C${cx + 44} 82 ${cx + 30} 70 ${cx + 12} 77 C${cx - 4} 66 ${cx - 30} 73 ${cx - 48} 104 Z" fill="${h}"/>`;
    }


    if (opts.helmet) {
      const hc = opts.helmet, hcd = shade(hc, -0.22);
      if (style === 'curlyFringe' || style === 'curlyTop' || style === 'curly') {
        g += `<circle cx="${cx - 40}" cy="94" r="7" fill="${h}"/><circle cx="${cx + 41}" cy="95" r="6" fill="${h}"/>`;
      }
      g += `<path d="M${cx - 57} 98 C${cx - 66} -8 ${cx + 66} -8 ${cx + 57} 98 Q${cx} 76 ${cx - 57} 98 Z" fill="${hc}"/>`;
      g += `<path d="M${cx - 57} 98 Q${cx} 76 ${cx + 57} 98" stroke="${hcd}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${cx - 34} 42 Q${cx - 14} 30 ${cx + 8} 32" stroke="#fff" stroke-width="6" opacity=".4" fill="none" stroke-linecap="round"/>`;
      g += `<path d="M${cx - 52} 100 Q${cx - 42} 138 ${cx - 16} 147 M${cx + 52} 100 Q${cx + 42} 138 ${cx + 16} 147" stroke="${hcd}" stroke-width="3" fill="none" opacity=".6"/>`;
    }
    // Cejas, ojos, mejillas, sonrisa
    g += `<path d="M${cx - 23} 94 Q${cx - 16} 90 ${cx - 9} 94 M${cx + 9} 94 Q${cx + 16} 90 ${cx + 23} 94" stroke="${hd}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    g += `<g class="eyes"><ellipse cx="${cx - 16}" cy="108" rx="5" ry="6.5" fill="#2a1a1f"/><ellipse cx="${cx + 16}" cy="108" rx="5" ry="6.5" fill="#2a1a1f"/>`;
    g += `<circle cx="${cx - 14}" cy="105.5" r="1.9" fill="#fff"/><circle cx="${cx + 18}" cy="105.5" r="1.9" fill="#fff"/></g>`;
    g += `<path class="arquitos" opacity="0" d="M${cx - 23} 111 Q${cx - 16} 100 ${cx - 9} 111 M${cx + 9} 111 Q${cx + 16} 100 ${cx + 23} 111" stroke="#2a1a1f" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;   // ojitos cerrados de alegría, tipo anime
    if (p.glasses) {
      g += `<circle cx="${cx - 16}" cy="108" r="11" stroke="#3a2a2a" stroke-width="2.4" fill="none"/><circle cx="${cx + 16}" cy="108" r="11" stroke="#3a2a2a" stroke-width="2.4" fill="none"/><path d="M${cx - 5} 107 L${cx + 5} 107" stroke="#3a2a2a" stroke-width="2.4"/>`;
    }
    g += `<g class="cachetes"><ellipse cx="${cx - 27}" cy="122" rx="7" ry="4.5" fill="#f28fad" opacity=".55"/><ellipse cx="${cx + 27}" cy="122" rx="7" ry="4.5" fill="#f28fad" opacity=".55"/></g>`;
    g += `<path class="boca" d="M${cx - 8} 123 Q${cx} 131 ${cx + 8} 123" stroke="#7a3343" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    g += `<path class="risa" opacity="0" d="M${cx - 12} 121 Q${cx} 138 ${cx + 12} 121" stroke="#7a3343" stroke-width="3" fill="none" stroke-linecap="round"/>`;   // sonrisa grande: solo mientras se escribe

    if (p.accessory === 'flower' && !opts.helmet) g += flower(cx + dir * -34, 60, p.flowerColor);
    return g;
  }

  // Los dos brazos al frente, sosteniendo un ramo de rosas rojas y astromelias
  function conRamo(p, cx) {
    const o = p.outfitColor, s = p.skin, papel = '#3a2a38';
    let g = `<g transform="translate(${cx} 0)">`;
    for (const d of [-1, 1]) g += `<path d="M${d * 25} 157Q${d * 40} 180 ${d * 27} 196L${d * 15} 204" stroke="${shade(o, -.12)}" stroke-width="12.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M${d * 25} 157Q${d * 40} 180 ${d * 27} 196L${d * 15} 204" stroke="${o}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += '<g transform="translate(1 10) rotate(9 2 205) translate(.4 41) scale(.8)"><path d="M-3 206L-6 223M2 206V225M6 206L10 222" stroke="#5f8f62" stroke-width="2.6" stroke-linecap="round"/>';
    g += `<path d="M-27 168L-12 160L2 164L17 158L31 168L10 209H-6Z" fill="${papel}"/><path d="M-27 168L-12 160L2 164L17 158L31 168" stroke="#d8ab57" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`;
    for (const [x, y, a] of [[-19, 169, -50], [22, 168, 50], [2, 160, 0], [-9, 181, -30], [13, 182, 30]]) g += `<ellipse cx="${x}" cy="${y}" rx="4" ry="8" transform="rotate(${a} ${x} ${y})" fill="#6fa36c"/>`;
    for (const [x, y] of [[-15, 163], [18, 162], [3, 179]]) { for (let k = 0; k < 5; k++) g += `<circle cx="${(x + Math.cos(k * 1.257 - 1.57) * 3.7).toFixed(1)}" cy="${(y + Math.sin(k * 1.257 - 1.57) * 3.7).toFixed(1)}" r="3.1" fill="#f2b93b"/>`; g += `<circle cx="${x}" cy="${y}" r="2.1" fill="#c9782f"/>`; }
    for (const [x, y] of [[-7, 171], [12, 171], [2, 164]]) g += `<circle cx="${x}" cy="${y}" r="6.6" fill="#cf3f4d"/><path d="M${x - 3.4} ${y + .6}a3.4 3.4 0 1 1 3.6 3.2M${x - 1} ${y + .4}a1.4 1.4 0 1 1 1.6 1.2" stroke="#8f2438" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
    g += `<path d="M-27 168Q-9 184 -5 209H9Q12 184 31 168L11 211H-7Z" fill="${shade(papel, .16)}"/></g>`;
    return g + `<circle cx="-7" cy="206" r="6.6" fill="${s}"/><circle cx="7" cy="209" r="6.6" fill="${s}"/><path d="M-9 203l5 1.6M-10 207l5 1M9 206l-5 1.6M10 210l-5 1" stroke="${shade(s, -.2)}" stroke-width="1.3" stroke-linecap="round"/></g>`;
  }

  // dir = +1 si la pareja está a la derecha, -1 si está a la izquierda
  function person(p, cx, dir, hand, impreso = false) {
    const s = p.skin, h = p.hair, hd = shade(h, -0.25), o = p.outfitColor, od = shade(o, -0.25);
    const pants = p.pantsColor || shade(o, -0.45);
    const style = p.hairStyle || 'short';
    const isLong = style === 'long' || style === 'curlyLong' || style === 'longMiddle';
    let g = '';

    // Pelo con puntas más claras (degradado), si se configura hairEnds
    let hl = h, hb = hd;
    if (p.hairEnds) {
      const id = 'hg' + (++dibujos);       // único por dibujo: si se repite, al imprimir se pierde el pelo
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

    // El cuello continúa en los hombros bajo el escote.
    if (impreso && p.outfit === 'dress') {
      g += `<path transform="translate(${cx} 0)" d="M-27 158Q-25 149-14 148L-7 147V135H7V147L14 148Q25 149 27 158L19 166H-19Z" fill="${s}"/>`;
    }
    // Cuerpo
    if (p.outfit === 'dress') {
      if (impreso) g += `<path d="M${cx - 19} 152 Q${cx - 26} 185 ${cx - 46} 224 Q${cx} 236 ${cx + 46} 224 Q${cx + 26} 185 ${cx + 19} 152 Q${cx} 158 ${cx - 19} 152 Z" fill="${o}"/>`;
      else g += `<path d="M${cx - 20} 146 Q${cx - 26} 185 ${cx - 46} 224 Q${cx} 236 ${cx + 46} 224 Q${cx + 26} 185 ${cx + 20} 146 Z" fill="${o}"/>`;
      g += `<g transform="translate(${cx} 0)"><path d="M-11 176Q-15 201-31 221L-19 223ZM14 177Q16 202 31 221L20 224Z" fill="${od}" opacity=".38"/><path d="M-4 181L-9 225H1Z" fill="#fff" opacity=".14"/></g>`;
      if (impreso) g += `<path transform="translate(${cx} 0)" d="M-16 148L-14 158M16 148L14 158" stroke="${o}" stroke-width="5" fill="none"/>`;
      g += `<path d="M${cx - 41} 219 Q${cx} 230 ${cx + 41} 219" stroke="${od}" stroke-width="3" fill="none"/>`;
      g += `<path d="M${cx - 21} 170 Q${cx} 177 ${cx + 21} 170" stroke="${od}" stroke-width="4" fill="none"/>`;
      g += `<circle cx="${cx - 18}" cy="200" r="2.2" fill="#fff" opacity=".5"/><circle cx="${cx + 12}" cy="190" r="2" fill="#fff" opacity=".5"/><circle cx="${cx + 2}" cy="212" r="2.2" fill="#fff" opacity=".5"/>`;
    } else if (p.outfit === 'chaqueta') {
      // Blusa de cebra y chaqueta abierta
      g += `<g transform="translate(${cx} 0)"><path d="M-15 200H15V216Q8 219 4 217L0 212L-4 217Q-8 219 -15 216Z" fill="${pants}"/><path d="M-22 149L-20 209H20L22 149Q0 143 -22 149Z" fill="#fbf6ee"/>`;
      g += `<path d="M-14 152Q-8 156 -2 153M13 154Q7 160 1 158M-14 161Q-7 166 0 163M13 166Q6 171 0 169M-14 172Q-6 177 1 174M13 178Q6 183 -2 180M-14 185Q-6 189 1 186M13 191Q5 196 -2 193M-14 199Q-6 203 2 199" stroke="#332a33" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      for (const d of [-1, 1]) {
        g += `<g transform="scale(${d} 1)"><path d="M10 147Q24 146 28 153Q34 182 32 216Q22 220 11 217Q14 186 10 147Z" fill="${o}"/><path d="M10 147L20 150L18 163L23 167L13 182Q13 164 10 147Z" fill="${shade(o, .3)}" stroke="${od}" stroke-width="1.3" stroke-linejoin="round"/>`;
        g += `<path d="M19 201H28" stroke="${od}" stroke-width="2" stroke-linecap="round"/><circle cx="15.5" cy="208" r="1.7" fill="${od}"/></g>`;
      }
      g += '</g>';
    } else {
      if (impreso) g += `<path d="M${cx - 28} 158 Q${cx - 27} 149 ${cx - 19} 147 L${cx} 141 L${cx + 19} 147 Q${cx + 27} 149 ${cx + 28} 158 Q${cx + 30} 180 ${cx + 27} 210 L${cx - 27} 210 Q${cx - 30} 180 ${cx - 28} 158 Z" fill="${o}"/>`;
      else g += `<path d="M${cx - 26} 150 Q${cx - 32} 180 ${cx - 29} 210 L${cx + 29} 210 Q${cx + 32} 180 ${cx + 26} 150 Z" fill="${o}"/>`;
      g += `<path d="M${cx - 9} 147 L${cx} 166 L${cx + 9} 147 Z" fill="${p.shirtColor || '#fff8ec'}"/>`;
      g += `<path transform="translate(${cx} 0)" d="M-19 150L-11 163L-15 166L-2 190L-9 150ZM19 150L11 163L15 166L2 190L9 150Z" fill="#fff" opacity=".095"/>`;
      if (p.tie !== false) g += `<path d="M${cx - 3} 156 L${cx + 3} 156 L${cx + 4.5} 180 L${cx} 186 L${cx - 4.5} 180 Z" fill="${p.accentColor || '#c9405e'}"/>`;
      g += `<path d="M${cx - 9} 147 L${cx - 2} 190 M${cx + 9} 147 L${cx + 2} 190" stroke="${od}" stroke-width="2"/>`;
    }

    // Cuello
    if (!impreso || p.outfit !== "dress") g += `<rect x="${cx - 7}" y="134" width="14" height="18" rx="4" fill="${shade(s, -0.08)}"/>`;

    // Brazos
    if (p.ramo) return `<g class="person">${g}${conRamo(p, cx)}${drawHead(p, cx, dir, { hl, hd, impreso })}</g>`;
    const sleeve = p.outfit === 'dress' ? s : o;
    const outerX = cx - dir * 23, innerX = cx + dir * 21;
    g += `<path d="M${outerX} 156 Q${outerX - dir * 13} 180 ${outerX - dir * 9} 203" stroke="${sleeve}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    g += `<circle cx="${outerX - dir * 9}" cy="206" r="6.5" fill="${s}"/>`;
    g += `<path d="M${innerX} 156 Q${innerX + dir * 6} 186 ${hand[0]} ${hand[1]}" stroke="${sleeve}" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    g += `<circle cx="${hand[0]}" cy="${hand[1]}" r="6.5" fill="${s}"/>`;

    const cabeza = drawHead(p, cx, dir, { hl, hd, impreso });
    if (impreso && p.outfit === 'dress') {
      g += `<rect x="${cx - 7}" y="134" width="14" height="14" rx="2" fill="${shade(s,-.10)}"/>`;
      g += `<g transform="translate(0 -3)">${cabeza}</g>`;
    } else g += cabeza;

    return `<g class="person">${g}</g>`;
  }

  function couple(cfg, opts = {}) {
    const left = cfg.el, right = cfg.ella;
    const heart = opts.heart !== false;
    let s = `<svg class="couple" viewBox="0 0 400 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${left.name} y ${right.name} tomados de la mano">`;
    s += `<ellipse cx="200" cy="254" rx="130" ry="10" fill="#000" opacity=".12"/>`;
    s += `<g class="sway-l">${person(left, 140, 1, [195, 197], opts.impreso)}</g>`;
    s += `<g class="sway-r">${person(right, 260, -1, [205, 197], opts.impreso)}</g>`;
    s += `<path d="M195 195q6-6 11 1l-5 2" stroke="${right.skin}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M196 200l3 1m-2-4 3 1" stroke="${shade(left.skin,-.23)}" opacity=".52" stroke-linecap="round" fill="none"/>`;
    if (heart) s += `<g class="float-heart"><path d="M200 34 C200 24 186 18 180 28 C174 38 190 48 200 56 C210 48 226 38 220 28 C214 18 200 24 200 34Z" fill="#f2557d"/><circle cx="188" cy="30" r="3" fill="#fff" opacity=".6"/></g>`;
    return s + '</svg>';
  }

  function single(p, dir = 1, cara = false) {
    return `<svg class="single${cara ? ' cara' : ''}" viewBox="${cara ? '78 22 144 144' : '40 20 220 250'}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${p.name}">${person(p, 150, dir, [150 + dir * 34, 200])}</svg>`;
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
  // Jinete con el mismo estilo de los personajes del libro (cabeza grande, cuerpo pequeño)
  function seatedBody(p, o) {
    const top = o.top || p.outfitColor, pants = o.pants || p.pantsColor || '#2b2f3a';
    let g = '';
    g += `<path d="M${o.hip[0]} ${o.hip[1]} L${o.knee[0]} ${o.knee[1]} L${o.foot[0]} ${o.foot[1]}" stroke="${pants}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    g += `<ellipse cx="${o.foot[0] + 5}" cy="${o.foot[1] + 4}" rx="9" ry="5" fill="${o.shoe || '#3a2a2a'}"/>`;
    g += `<path d="M${o.hip[0]} ${o.hip[1]} L${o.shoulder[0]} ${o.shoulder[1]}" stroke="${top}" stroke-width="${o.torso || 24}" stroke-linecap="round"/>`;
    if (o.collar) g += `<path d="M${o.shoulder[0] - 2} ${o.shoulder[1] - 9} l6 9 l6 -9 Z" fill="${o.collar}"/>`;
    return g;
  }
  function arm(p, pts, color) {
    const [a, b, c] = pts;
    return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${c[0]} ${c[1]}" stroke="${color}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function headAt(p, x, y, scale, helmet, hl) {
    return `<g transform="translate(${x} ${(y - 104 * scale).toFixed(1)}) scale(${scale})">${drawHead(p, 0, 1, { helmet, hl })}</g>`;
  }

  // La escena completa; con solo=true devuelve únicamente la moto con los dos (para el juego)
  function motoScene(cfg, solo = false, vuelta = 0) {
    const m = cfg.moto || {};
    const white = m.color || '#f7f8fa', line = '#d3d7de', accent = m.accent || '#1f3a8a', accent2 = m.accent2 || '#c8102e';
    let s = `<svg class="moto-scene" viewBox="0 0 800 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${cfg.el.name} y ${cfg.ella.name} en la moto camino a ${m.destino || 'la finca'}">`;
    s += `<defs><linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fcbee"/><stop offset="1" stop-color="#fde9cc"/></linearGradient>
      <linearGradient id="mHairG" x1="0" y1="60" x2="0" y2="195" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${cfg.ella.hair}"/><stop offset=".4" stop-color="${cfg.ella.hair}"/><stop offset="1" stop-color="${cfg.ella.hairEnds || cfg.ella.hair}"/></linearGradient><linearGradient id="mHairW" x1="96" y1="0" x2="30" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${cfg.ella.hair}"/><stop offset="1" stop-color="${cfg.ella.hairEnds || cfg.ella.hair}"/></linearGradient><clipPath id="mClip"><rect width="800" height="380" rx="18"/></clipPath></defs>`;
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
    if (solo === 'sola') return `<svg viewBox="0 8 290 196">${b.replace(/<path class="m-beam"[^>]*>/, '').replace(/<ellipse cx="148" cy="190"[^>]*>/, '')}</svg>`;   // estacionada, sin nadie
    // Cata atrás, abrazando a Kenny, con el pelo al viento
    const E = cfg.ella, K = cfg.el;
    b += `<path class="m-hair" d="M94 26 C74 28 60 46 30 42 C44 58 66 66 96 60 Z" fill="url(#mHairW)"/>`;
    const falda = E.outfit === 'dress', vs = shade(E.outfitColor, -0.25);
    b += seatedBody(E, { hip: [96, 98], knee: [124, 108], foot: [116, 136], shoulder: [104, 68], top: E.outfitColor, pants: falda ? E.skin : '#3b5478', torso: 22, shoe: falda ? shade(E.outfitColor, -0.35) : '' });
    if (falda) {
      // La falda cae sobre las piernas y por detrás el viento le levanta el vuelo
      b += `<g class="m-falda"><path d="M90 91 C82 94 74 95 60 95 C64 101 60 106 57 112 C66 111 70 116 76 119 C84 116 92 118 102 116 Z" fill="${shade(E.outfitColor, -0.1)}"/><path d="M57 112 C66 111 70 116 76 119" stroke="${vs}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
      b += `<path d="M87 84 C82 98 80 108 76 119 Q86 127 96 122 Q106 129 115 122 Q124 125 132 117 C136 108 130 100 122 97 L112 86 Z" fill="${E.outfitColor}"/>`;
      b += `<path d="M77 117 Q86 124.500 96 119.500 Q106 126.500 115 119.500 Q124 122.500 131 115" stroke="${vs}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      b += `<path d="M87 86 Q98 92 112 87" stroke="${vs}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      b += `<circle cx="92" cy="104" r="1.5" fill="#fff" opacity=".55"/><circle cx="105" cy="111" r="1.5" fill="#fff" opacity=".55"/><circle cx="109" cy="98" r="1.4" fill="#fff" opacity=".55"/>`;
    }
    b += arm(E, [[108, 74], [128, 84], [146, 86]], falda ? E.skin : E.outfitColor);
    b += headAt(E, 101, 40, 0.47, m.cascoElla || '#f4f1ec', 'url(#mHairG)');
    // Kenny adelante, manejando la burrita
    b += seatedBody(K, { hip: [134, 98], knee: [164, 104], foot: [156, 136], shoulder: [146, 68], top: K.outfitColor, pants: K.pantsColor, collar: K.shirtColor });
    b += arm(K, [[148, 72], [176, 74], [192, 62]], K.outfitColor);
    b += `<circle cx="192" cy="62" r="5.5" fill="${K.skin}"/>`;
    b += headAt(K, 151, 36, 0.5, m.cascoEl || '#26272c');
    b += `<circle cx="148" cy="86" r="5.5" fill="${E.skin}"/>`;

    if (solo) {
      const defs = s.slice(s.indexOf('<defs>'), s.indexOf('</defs>') + 7);
      return `<svg viewBox="0 -28 290 232">${defs}${b.replace(/<g class="m-spin">(<circle cx="([\d.]+)" cy="([\d.]+)")/g, `<g transform="rotate(${vuelta} $2 $3)">$1`).replace(/<path class="m-beam"[^>]*>/, '').replace(/<ellipse cx="148" cy="190"[^>]*>/, '')}</svg>`;
    }
    s += `<g transform="translate(250 140)"><g class="m-bob">${b}</g></g>`;
    s += `<g class="m-hearts">${[[430, 143, .8], [398, 115, .55]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 11C-22-2-10-15 0-6C10-15 22-2 0 11Z" fill="#e7748c"/><circle cx="${x - 5 * k}" cy="${y - 4 * k}" r="${2 * k}" fill="#fff" opacity=".6"/>`).join('')}</g>`;
    s += `</g></svg>`;
    return s;
  }

  // La vaca del cuento. buena: con su flor y bien puesta; false: despeinada y con el pasto en la boca
  function vaca(buena) {
    const c = '#fffaf0', s = '#e9d9c6', n = '#3b3040', mala = buena === false;
    let g = `<path d="M46 92C24 96 18 122 22 150" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M22 146c-8 6-9 18-3 26 8-4 12-16 9-25Z" fill="${n}"/>`;
    for (const x of [62, 162]) g += `<path d="M${x} 140h20v44h-20Z" fill="${s}"/><path d="M${x} 180h20v12h-20Z" fill="${n}"/>`;
    g += `<path d="M112 150c0 16 26 16 28 0Z" fill="#f2b8c6"/>`;
    for (const x of [46, 144]) g += `<path d="M${x} 136h22v52h-22Z" fill="${c}"/><path d="M${x} 183h22v13h-22Z" fill="${n}"/>`;
    g += `<rect x="36" y="74" width="150" height="82" rx="36" fill="${c}"/><path d="M42 132q70 24 140-2-6 26-36 26H72q-24 0-30-24Z" fill="${s}"/><path d="M62 76c-14 10-16 40 4 46 18 4 34-8 32-26-2-14-12-22-24-22-4 0-9 0-12 2Z" fill="${n}"/><path d="M124 118c-12 8-6 28 10 30 14 0 22-10 18-22-4-12-18-14-28-8Z" fill="${n}"/>`;
    g += `<path d="M184 34c-8-6-10-16-6-22 6 2 14 10 16 18ZM232 34c8-6 10-16 6-22-6 2-14 10-16 18Z" fill="#d9c2a0"/><path d="M168 58c-18-8-30-2-34 6 8 12 24 14 36 6ZM248 58c14-10 26-6 30 0-6 12-20 16-32 10Z" transform="translate(-2 0)" fill="${n}"/>`;
    g += `<path d="M208 24c30 0 44 20 44 46 0 34-16 54-44 54s-44-20-44-54c0-26 14-46 44-46Z" fill="${c}"/><path d="M212 24c26 1 40 20 40 44-8 14-26 14-34 2-8-14-10-30-6-46Z" fill="${n}"/><ellipse cx="208" cy="106" rx="36" ry="23" fill="#f6c3cf"/><ellipse cx="196" cy="102" rx="4" ry="5" fill="#c97f92"/><ellipse cx="220" cy="102" rx="4" ry="5" fill="#c97f92"/>`;
    const ojo = (x, y) => mala ? `<path d="M${x - 7} ${y}q7 6 14 0" stroke="${x > 208 ? c : '#2a1a1f'}" stroke-width="3.200" fill="none" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="${y}" rx="${x > 208 ? 8.5 : 6}" ry="${x > 208 ? 10 : 7.8}" fill="${x > 208 ? c : '#2a1a1f'}"/><ellipse cx="${x}" cy="${y}" rx="6" ry="7.800" fill="#2a1a1f"/><circle cx="${x + 2}" cy="${y - 3}" r="2.300" fill="#fff"/>`;
    g += ojo(190, 72) + ojo(228, 72);
    if (buena) g += `<path d="M182 66l-5-4M184 63l-3-6M236 64l5-4M233 62l3-6" stroke="#2a1a1f" stroke-width="2.200" stroke-linecap="round"/><path d="M196 115q12 9 24 0" stroke="#8a4a5c" stroke-width="3" fill="none" stroke-linecap="round"/><g transform="translate(182 34) scale(1.5)">${flower(0, 0, '#f6a0b6')}</g>`;
    else if (mala) g += `<path d="M194 116q14 6 26-2" stroke="#8a4a5c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M218 114c12 2 20 10 34 6M218 115c10 8 18 16 26 16M217 116c4 8 6 14 14 22" stroke="#76b07e" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M200 26q-6-12-14-12M206 24q0-12-6-18M213 25q4-12 12-14" stroke="${n}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    else g += `<path d="M196 115q12 9 24 0" stroke="#8a4a5c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return `<svg viewBox="0 0 280 207">${g}</svg>`;
  }

  window.Characters = { couple, single, shade, motoScene, vaca };
})();
