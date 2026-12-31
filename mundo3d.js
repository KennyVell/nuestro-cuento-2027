// 🌄 Motor 3D del cuento, hecho a mano (WebGL2, sin librerías): escenarios en 3D con luz de acuarela
// y muñequitos de papel en 2D parados adentro. Lo usan los juegos de juegos.js.
window.Mundo = (() => {
  // ---------- Matemáticas ----------
  const mezcla = (a, b, t) => a + (b - a) * t;
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const mezclaCol = (a, b, t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t), mezcla(a[2], b[2], t)];
  const azar = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function ruido(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return mezcla(mezcla(azar(xi, yi), azar(xi + 1, yi), u), mezcla(azar(xi, yi + 1), azar(xi + 1, yi + 1), u), v);
  }
  const nudos = (x, y) => ruido(x, y) * .55 + ruido(x * 2.1 + 7, y * 2.1) * .28 + ruido(x * 4.3, y * 4.3 + 3) * .17;
  const norm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function porMat(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  const IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  // mover + girar en Y + (opcional) girar en Z + escala
  function pose(x, y, z, ry = 0, s = 1, rz = 0) {
    const c = Math.cos(ry), n = Math.sin(ry), a = Math.cos(rz), b = Math.sin(rz);
    return new Float32Array([c * a * s, b * s, -n * a * s, 0, -c * b * s, a * s, n * b * s, 0, n * s, 0, c * s, 0, x, y, z, 1]);
  }

  // ---------- Modelador: todo se arma con piezas sencillas ----------
  function modelo() {
    const v = [];
    let T = null;                                    // transformación local {x,y,z,c,s,k}
    const pt = p => T ? [T.x + (p[0] * T.c + p[2] * T.s) * T.k, T.y + p[1] * T.k, T.z + (-p[0] * T.s + p[2] * T.c) * T.k] : p;
    const di = n => T ? [n[0] * T.c + n[2] * T.s, n[1], -n[0] * T.s + n[2] * T.c] : n;
    const poner = (p, n, c, e) => { p = pt(p); n = di(n); v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], e); };
    const m = {
      v,
      en(x, y, z, ry, k, fn) {
        const antes = T, o = pt([x, y, z]), base = antes ? Math.atan2(antes.s, antes.c) : 0, r = base + ry;
        T = { x: o[0], y: o[1], z: o[2], c: Math.cos(r), s: Math.sin(r), k: k * (antes ? antes.k : 1) };
        fn(m); T = antes; return m;
      },
      tri(a, b, c, col, e = 0) {
        const n = norm(cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));
        poner(a, n, col, e); poner(b, n, col, e); poner(c, n, col, e);
      },
      cuad(a, b, c, d, col, e) { m.tri(a, b, c, col, e); m.tri(a, c, d, col, e); },
      suaveTri(a, na, ca, b, nb, cb, c, nc, cc, e = 0) { poner(a, na, ca, e); poner(b, nb, cb, e); poner(c, nc, cc, e); },
      caja(x, y, z, w, h, d, color, e = 0) {              // apoyada en y
        const c = typeof color === 'string' ? rgb(color) : color, X = w / 2, Z = d / 2;
        const q = [[x - X, y, z + Z], [x + X, y, z + Z], [x + X, y + h, z + Z], [x - X, y + h, z + Z], [x - X, y, z - Z], [x + X, y, z - Z], [x + X, y + h, z - Z], [x - X, y + h, z - Z]];
        m.cuad(q[0], q[1], q[2], q[3], c, e); m.cuad(q[5], q[4], q[7], q[6], c, e); m.cuad(q[1], q[5], q[6], q[2], c, e);
        m.cuad(q[4], q[0], q[3], q[7], c, e); m.cuad(q[3], q[2], q[6], q[7], c, e); m.cuad(q[4], q[5], q[1], q[0], c, e);
        return m;
      },
      tubo(x, y, z, r0, r1, h, n, color, e = 0) {         // cilindro o cono con normales suaves
        const c = typeof color === 'string' ? rgb(color) : color, inc = (r0 - r1) / h;
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.28319, b = (i + 1) / n * 6.28319, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
          const A = [x + ca * r0, y, z + sa * r0], B = [x + cb * r0, y, z + sb * r0], C = [x + cb * r1, y + h, z + sb * r1], D = [x + ca * r1, y + h, z + sa * r1];
          const na = norm([ca, inc, sa]), nb = norm([cb, inc, sb]);
          m.suaveTri(A, na, c, D, na, c, C, nb, c, e); m.suaveTri(A, na, c, C, nb, c, B, nb, c, e);
          if (r1 > .001) m.suaveTri([x, y + h, z], [0, 1, 0], c, C, [0, 1, 0], c, D, [0, 1, 0], c, e);
        }
        return m;
      },
      bola(x, y, z, r, color, ry = r, color2, e = 0) {    // esfera achatable, con otro color por debajo
        const c = typeof color === 'string' ? rgb(color) : color, d = color2 ? (typeof color2 === 'string' ? rgb(color2) : color2) : c;
        const N = r > 1.2 ? 10 : 8, M = r > 1.2 ? 7 : 5;
        const P = (i, j) => { const t = j / M * Math.PI, f = i / N * 6.28319; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; };
        const W = q => [x + q[0] * r, y + q[1] * ry, z + q[2] * r], K = q => mezclaCol(d, c, suave(-.6, .4, q[1]));
        for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) {
          const a = P(i, j), b = P(i + 1, j), g = P(i + 1, j + 1), h = P(i, j + 1);
          if (j) m.suaveTri(W(a), a, K(a), W(b), b, K(b), W(g), g, K(g), e);
          if (j < M - 1) m.suaveTri(W(a), a, K(a), W(g), g, K(g), W(h), h, K(h), e);
        }
        return m;
      },
      techo(x, y, z, w, h, d, color) {                    // dos aguas, cumbrera a lo largo de x
        const c = typeof color === 'string' ? rgb(color) : color, X = w / 2, Z = d / 2, o = mezclaCol(c, [0, 0, 0], .18);
        const a = [x - X, y, z + Z], b = [x + X, y, z + Z], g = [x + X, y, z - Z], h2 = [x - X, y, z - Z], t = [x - X, y + h, z], u = [x + X, y + h, z];
        m.cuad(a, b, u, t, c); m.cuad(g, h2, t, u, c); m.tri(b, g, u, o); m.tri(h2, a, t, o); m.cuad(h2, g, b, a, o);
        return m;
      },
      aro(R, r, n, color, e = 0) {                        // aro de pie (plano xy)
        const c = typeof color === 'string' ? rgb(color) : color, S = 6;
        const P = (i, j) => { const a = i / n * 6.28319, b = j / S * 6.28319, q = R + Math.cos(b) * r; return [[Math.cos(a) * q, Math.sin(a) * q, Math.sin(b) * r], [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]]; };
        for (let i = 0; i < n; i++) for (let j = 0; j < S; j++) {
          const a = P(i, j), b = P(i + 1, j), g = P(i + 1, j + 1), h = P(i, j + 1);
          m.suaveTri(a[0], a[1], c, b[0], b[1], c, g[0], g[1], c, e); m.suaveTri(a[0], a[1], c, g[0], g[1], c, h[0], h[1], c, e);
        }
        return m;
      },
      // terreno: xs y zs son las líneas de la cuadrícula; alt(x,z) la altura y col(x,z,y) el color
      terreno(xs, zs, alt, col) {
        const nx = xs.length, nz = zs.length, P = [], Nn = [], Cc = [];
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
          const x = xs[i], z = zs[j], y = alt(x, z), h = .8;
          P.push([x, y, z]); Nn.push(norm([alt(x - h, z) - alt(x + h, z), 2 * h, alt(x, z - h) - alt(x, z + h)])); Cc.push(col(x, z, y));
        }
        for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
          const a = j * nx + i, b = a + 1, g = a + nx + 1, h = a + nx;
          m.suaveTri(P[a], Nn[a], Cc[a], P[h], Nn[h], Cc[h], P[g], Nn[g], Cc[g]); m.suaveTri(P[a], Nn[a], Cc[a], P[g], Nn[g], Cc[g], P[b], Nn[b], Cc[b]);
        }
        return m;
      },
      // --- cositas de Antioquia ---
      // el pastico al pie de un árbol: cada punta del borde se entierra en la loma, así no queda en el aire
      pasto(x, y, z, k, R, r, color) {
        const g = !T && m.piso, c = rgb(color);
        if (!g) return m.tubo(x, y - .3 * k, z, R * k, r * k, .46 * k, 6, c);
        const P = i => { const a = i / 7 * 6.28319 + x, C = Math.cos(a), S = Math.sin(a), X = x + C * R * k, Z = z + S * R * k, u = x + C * r * k, w = z + S * r * k; return [[X, bajo(g, X, Z, R * .45 * k) - .1 * k, Z], [u, Math.max(g(u, w), y) + .16 * k, w], norm([C, 1.28, S])]; };
        for (let i = 0; i < 7; i++) { const [A, D, n] = P(i), [B, C, q] = P(i + 1); m.suaveTri(A, n, c, D, n, c, C, q, c); m.suaveTri(A, n, c, C, q, c, B, q, c); }
        return m;
      },
      pino(x, y, z, k, tono = 0) {
        m.pasto(x, y, z, k, .74, .15, '#74a56c');
        return m.en(x, y, z, tono * 6, k, () => {
          m.tubo(0, -.2, 0, .19, .12, 1, 5, '#7a4f38');
          const c = mezclaCol(rgb('#4f9072'), rgb('#76b07e'), tono);
          m.tubo(0, .6, 0, 1.05, .35, 1.2, 7, mezclaCol(c, [.16, .2, .4], .18)); m.tubo(0, 1.4, 0, .82, .2, 1.1, 7, c); m.tubo(0, 2.2, 0, .55, 0, 1.2, 7, mezclaCol(c, [1, .95, .7], .14));
        });
      },
      arbol(x, y, z, k, color, sombra) {                   // copa redonda: guayacán, cámbulo o verde
        m.pasto(x, y, z, k, .8, .19, '#7aab70');
        return m.en(x, y, z, x * 3, k, () => {
          m.tubo(0, -.2, 0, .24, .12, 1.7, 6, '#7a4f38');
          m.bola(0, 2.2, 0, 1.05, color, .85, sombra); m.bola(.72, 1.85, .25, .7, color, .55, sombra); m.bola(-.65, 1.9, -.2, .74, color, .58, sombra); m.bola(.1, 2.75, -.25, .62, color, .5, sombra);
        });
      },
      finca(x, y, z, ry, k, puerta = '#5f9a86') {
        return m.en(x, y, z, ry, k, () => {
          m.caja(0, -1.5, .35, 4.6, 1.5, 2.9, '#cbb58f');                       // el cimiento, para las lomas
          m.caja(0, 0, 0, 4, 1.7, 2.2, '#fff4dc'); m.caja(0, 0, 0, 4.06, .42, 2.26, puerta);
          m.techo(0, 1.65, .1, 4.9, 1.15, 3.3, '#cf6a50');
          m.caja(-.1, 0, 1.12, .62, 1.2, .06, puerta);
          m.caja(-1.25, .72, 1.12, .62, .56, .06, '#ffd889', .85); m.caja(1.15, .72, 1.12, .62, .56, .06, '#ffd889', .85);
          m.caja(-1.62, .7, 1.14, .14, .62, .06, '#e7748c'); m.caja(-.88, .7, 1.14, .14, .62, .06, '#e7748c'); m.caja(.78, .7, 1.14, .14, .62, .06, '#e7748c'); m.caja(1.52, .7, 1.14, .14, .62, .06, '#e7748c');
          for (const px of [-2.2, -.75, .75, 2.2]) m.caja(px, 0, 1.62, .1, 1.62, .1, '#a8704e');
          m.caja(0, .55, 1.62, 1.35, .07, .07, '#a8704e'); m.caja(1.4, 2, -.4, .36, .95, .36, '#e9c58f');
        });
      }
    };
    return m;
  }

  const bajo = (f, x, z, r) => { let m = f(x, z); for (let k = 0; k < 8; k++) m = Math.min(m, f(x + Math.cos(k * .7854) * r, z + Math.sin(k * .7854) * r)); return m; };
  // La altura del terreno tal como queda dibujado (con sus triángulos, no con la fórmula): así nada queda flotando.
  // corre(z): cuánto se desplaza cada fila. piso.base(x, z, r): el punto más bajo alrededor de un tronco de radio r
  function piso(xs, zs, alt, corre = () => 0) {
    const nx = xs.length, nz = zs.length, H = new Float32Array(nx * nz).fill(NaN), baja = zs[0] > zs[nz - 1];
    const h = (i, j) => { const k = j * nx + i; return H[k] === H[k] ? H[k] : (H[k] = alt(xs[i], zs[j])); };
    const celda = (L, v, inv) => { let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (inv ? L[m] >= v : L[m] <= v) a = m; else b = m; } return a; };
    const f = (x, z) => {
      const j = celda(zs, z, baja), v = limitar((z - zs[j]) / (zs[j + 1] - zs[j]), 0, 1), X = x - mezcla(corre(zs[j]), corre(zs[j + 1]), v), i = celda(xs, X), u = limitar((X - xs[i]) / (xs[i + 1] - xs[i]), 0, 1);
      const a = h(i, j), g = h(i + 1, j + 1); return v >= u ? a + v * (h(i, j + 1) - a) + u * (g - h(i, j + 1)) : a + u * (h(i + 1, j) - a) + v * (g - h(i + 1, j));
    };
    f.base = (x, z, r) => bajo(f, x, z, r);
    return f;
  }

  // ---------- Dibujos 2D → textura ----------
  function imagen(svg, w, h) {
    return new Promise((ok, no) => {
      const s = svg.replace(/ xmlns="[^"]*"/, '').replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);
      const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('dibujo')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }
  // piezas: { nombre: { svg, w, h } | { pinta(g,w,h), w, h } }
  async function laminas(piezas, lado = 2048) {
    const cv = document.createElement('canvas'); cv.width = cv.height = lado;
    const g = cv.getContext('2d'), uv = {}; let x = 4, y = 4, alto = 0;
    const lista = Object.entries(piezas).sort((a, b) => b[1].h - a[1].h);
    const imgs = await Promise.all(lista.map(([, p]) => p.svg ? imagen(p.svg, p.w, p.h) : null));
    lista.forEach(([n, p], i) => {
      if (x + p.w + 4 > lado) { x = 4; y += alto + 8; alto = 0; }
      g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, p.w, p.h); g.clip();
      if (p.pinta) p.pinta(g, p.w, p.h, imgs[i]); else g.drawImage(imgs[i], 0, 0, p.w, p.h);
      g.restore();
      uv[n] = { u0: x / lado, v0: y / lado, u1: (x + p.w) / lado, v1: (y + p.h) / lado, r: p.w / p.h };
      x += p.w + 8; alto = Math.max(alto, p.h);
    });
    return { cv, uv };
  }

  // ---------- Pintores (shaders) ----------
  const COMUN = `
    uniform vec3 uOjo, uSol, uFoco, uLuz, uSombra, uNiebla, uSolCol; uniform float uDens;
    vec3 bruma(vec3 c, vec3 w){ vec3 d = w - uOjo; float l = length(d); float f = 1. - exp(-pow(l * uDens, 1.6));
      vec3 n = mix(uNiebla, uSolCol, pow(max(dot(d / max(l, .001), uSol), 0.), 7.) * .45); return mix(c, n, clamp(f, 0., 1.)); }
    // El mundo a pluma: todo en tinta y papel, menos alrededor de lo que ya se retrató (uPinta: x, z, radio)
    uniform float uTinta; uniform vec3 uPinta[12];
    vec3 aPluma(vec3 c, float filo){ float l = dot(c, vec3(.3, .56, .14)); float q = mix(l, (floor(l * 6.) + .5) / 6., .32);
      vec3 g = mix(vec3(.27, .2, .24), vec3(.992, .962, .89), smoothstep(.2, .84, q));
      float r = sin((gl_FragCoord.x + gl_FragCoord.y) * .78); g = mix(g, vec3(.36, .28, .32), smoothstep(.35, .95, r) * smoothstep(.6, .34, l) * .4);
      return mix(g, vec3(.25, .18, .22), filo); }
    float color(vec3 w){ float k = 0.;
      for (int i = 0; i < 12; i++) { float r = uPinta[i].z; if (r < .01) continue; vec2 d = w.xz - uPinta[i].xy; float l = length(d); if (l > r * 1.09) continue; if (l < r * .76) return 1.; float a = atan(d.y, d.x), b = r * (1. + sin(a * 5. + float(i)) * .05 + sin(a * 11. + r) * .03); k = max(k, smoothstep(b, b * .84, l)); }
      return k; }
    vec3 tinta(vec3 c, vec3 w, float filo){ return uTinta < .004 ? c : mix(c, aPluma(c, filo), uTinta * (1. - color(w))); }
    vec3 tintaSuave(vec3 c, vec3 w){ if (uTinta < .004) return c; float l = dot(c, vec3(.3, .56, .14)); return mix(c, mix(vec3(.25, .18, .22), vec3(.995, .968, .9), smoothstep(.06, .93, l)), uTinta * (1. - color(w))); }`;
  const CURVA = `uniform mat4 uVP; uniform float uCurva; uniform vec3 uCentro;
    vec4 mundo(vec3 w){ vec2 d = w.xz - uCentro.xz; w.y -= uCurva * dot(d, d); return uVP * vec4(w, 1.); }`;
  const FUENTES = {
    malla: [`#version 300 es
      layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; uniform mat4 uM; ${CURVA}
      out vec3 vN, vW; out vec4 vC; void main(){ vec4 w = uM * vec4(p, 1.); vW = w.xyz; vN = mat3(uM) * n; vC = c; gl_Position = mundo(w.xyz); }`,
    `#version 300 es
      precision highp float; in vec3 vN, vW; in vec4 vC; out vec4 o; uniform float uNoche; ${COMUN}
      void main(){ vec3 N = normalize(vN); float d = dot(N, uFoco);
        float t = smoothstep(-.15, .12, d) * .64 + smoothstep(.4, .62, d) * .36;             // luz en escalones, como acuarela
        vec3 col = vC.rgb * mix(uSombra, uLuz, t);
        vec3 V = normalize(uOjo - vW); float borde = pow(1. - max(dot(N, V), 0.), 3.); col += uSolCol * borde * .16;
        col = mix(col, vC.rgb * 1.08, vC.a * uNoche);
        float filo = smoothstep(.66, .84, 1. - abs(dot(N, V))) * (1. - smoothstep(.55, .85, N.y)) * .75; o = vec4(tinta(bruma(col, vW), vW, filo), 1.); }`],
    lamina: [`#version 300 es
      layout(location=0) in vec2 q; layout(location=1) in vec3 ip; layout(location=2) in vec2 it; layout(location=3) in vec4 iuv; layout(location=4) in vec4 ie;
      uniform vec3 uDer, uArr; ${CURVA} out vec2 vT; out vec3 vW; out vec2 vA;
      void main(){ float c = cos(ie.x), s = sin(ie.x); vec2 b = q * it; vec3 w = ip;
        if (ie.y < .5) { b.y += it.y * .5; b = vec2(c*b.x - s*b.y, s*b.x + c*b.y); w += normalize(vec3(uDer.x, 0., uDer.z)) * b.x + vec3(0., b.y, 0.); }
        else { b = vec2(c*b.x - s*b.y, s*b.x + c*b.y); if (ie.y < 1.5) w += vec3(b.x, 0., -b.y); else w += uDer * b.x + uArr * b.y; }
        vT = vec2(mix(iuv.x, iuv.z, q.x + .5), mix(iuv.w, iuv.y, q.y + .5)); vA = ie.zw; vW = w; gl_Position = mundo(w); }`,
    `#version 300 es
      precision highp float; in vec2 vT; in vec3 vW; in vec2 vA; out vec4 o; uniform sampler2D uT; uniform vec3 uTinte; ${COMUN}
      void main(){ vec4 t = texture(uT, vT); if (t.a * vA.x < .012) discard; vec3 c = t.rgb / max(t.a, .001);
        if (vA.y < .5 && vA.x < 1.5) c = tintaSuave(bruma(c * uTinte, vW), vW); float a = t.a * min(vA.x, 1.); o = vec4(c * a, a * (1. - vA.y)); }`],
    petalo: [`#version 300 es
      layout(location=0) in vec3 q; layout(location=1) in vec3 ip; layout(location=2) in vec4 ir; layout(location=3) in vec4 ic; ${CURVA}
      out vec3 vN, vW; out vec4 vC; out float vH;
      mat3 rot(vec3 a){ vec3 s = sin(a), c = cos(a); return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.) * mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y) * mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x); }
      void main(){ mat3 R = rot(ir.xyz); vec3 w = ip + R * (q * ir.w); vN = R * normalize(vec3(-q.x * .9, .25 - q.y * .5, 1.)); vW = w; vC = ic; vH = q.y; gl_Position = mundo(w); }`,
    `#version 300 es
      precision highp float; in vec3 vN, vW; in vec4 vC; in float vH; out vec4 o; ${COMUN}
      void main(){ vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; float d = dot(N, uFoco);
        float t = smoothstep(-.35, .1, d) * .7 + smoothstep(.35, .7, d) * .3; vec3 base = mix(vC.rgb * vec3(.86, .74, .82), vC.rgb, smoothstep(0., .7, vH));
        vec3 col = base * mix(mix(uSombra, vec3(1.), .35), uLuz, t); col = mix(col, base * 1.12, vC.a); o = vec4(tinta(bruma(col, vW), vW, 0.), 1.); }`],
    cielo: [`#version 300 es
      const vec2 P[3] = vec2[3](vec2(-1., -1.), vec2(3., -1.), vec2(-1., 3.)); out vec2 vP; void main(){ vP = P[gl_VertexID]; gl_Position = vec4(vP, .9999, 1.); }`,
    `#version 300 es
      precision highp float; in vec2 vP; out vec4 o; uniform vec3 uDer, uArr, uFre, uAlto, uMedio, uBajo, uNube, uFondo; uniform vec2 uTan; uniform float uEstrellas, uNubes, uT, uLuna, uTintaC; ${COMUN}
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float n(vec2 p){ return r(p)*.52 + r(p*2.1+3.)*.27 + r(p*4.4+9.)*.14 + r(p*9.)*.07; }
      void main(){ vec3 d = normalize(uFre + uDer * vP.x * uTan.x + uArr * vP.y * uTan.y); float y = d.y;
        vec3 c = y < .22 ? mix(uBajo, uMedio, smoothstep(-.02, .22, y)) : mix(uMedio, uAlto, smoothstep(.22, .85, y));
        c = mix(c, uFondo, smoothstep(-.12, -.75, y));
        float s = max(dot(d, uSol), 0.); c += uSolCol * (pow(s, 7.) * .28 + pow(s, 60.) * .3);
        float disco = smoothstep(.9975, .9982, s); c = mix(c, mix(vec3(1., .97, .86), vec3(1., .95, .8), uLuna), disco);
        if (uEstrellas > .01 && y > 0.) { vec2 g = vec2(atan(d.x, d.z) * 34., y * 46.); vec2 k = floor(g); float e = h(k); vec2 f = fract(g) - .5 - (vec2(h(k+3.), h(k+7.)) - .5) * .7;
          float b = smoothstep(.13 * e, 0., length(f)) * step(.72, e) * (.55 + .45 * sin(uT * (1. + e * 2.) + e * 40.)); c += vec3(1., .94, .8) * b * uEstrellas * smoothstep(0., .18, y); }
        if (uNubes > .01 && y > .015) { vec2 q = d.xz / (y + .16) * 1.25 + vec2(uT * .008, 0.); float m = n(q); float cu = smoothstep(.5, .56, m), br = smoothstep(.53, .68, n(q + uSol.xz * .12));
          c = mix(c, mix(uNube, mix(uNube, uMedio, .55), br), cu * uNubes * smoothstep(.015, .16, y) * .88); }
        if (uTintaC > .004) { float l = dot(c, vec3(.3, .56, .14)); c = mix(c, mix(vec3(.8, .75, .7), vec3(.99, .955, .87), smoothstep(.5, .92, l)), uTintaC); }
        o = vec4(c, 1.); }`]
  };
  const PETALO = (() => {                                 // pétalo curvo de 3×4 puntos
    const f = [[.05, 0], [.26, .2], [.4, .46], [.43, .7], [.31, .89], [.1, .99]], q = [];
    const P = (k, s) => [f[k][0] * s, f[k][1], Math.pow(f[k][1] - .45, 2) * .55 + Math.abs(s) * f[k][0] * .22];
    for (let k = 0; k < 5; k++) for (const [a, b] of [[-1, 0], [0, 1]]) { const A = P(k, a), B = P(k, b), C = P(k + 1, b), D = P(k + 1, a); q.push(...A, ...B, ...C, ...A, ...C, ...D); }
    return new Float32Array(q);
  })();

  function crear(canvas, { maxDpr = 2 } = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const progs = {};
    for (const [n, [vs, fs]] of Object.entries(FUENTES)) {
      const p = gl.createProgram();
      for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(n + ': ' + gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(n + ': ' + gl.getProgramInfoLog(p));
      const u = {}, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < k; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
      progs[n] = { p, u };
    }
    const buf = datos => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); return b; };
    function atrib(i, n, paso, desde, por = 0) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, paso * 4, desde * 4); if (por) gl.vertexAttribDivisor(i, por); }
    // láminas
    const MAXL = 1400, datosL = new Float32Array(MAXL * 13), vaoL = gl.createVertexArray(), bufL = gl.createBuffer();
    gl.bindVertexArray(vaoL); buf(new Float32Array([-.5, -.5, .5, -.5, -.5, .5, .5, .5])); atrib(0, 2, 2, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufL); gl.bufferData(gl.ARRAY_BUFFER, datosL.byteLength, gl.DYNAMIC_DRAW);
    atrib(1, 3, 13, 0, 1); atrib(2, 2, 13, 3, 1); atrib(3, 4, 13, 5, 1); atrib(4, 4, 13, 9, 1);
    // pétalos
    const MAXP = 900, datosP = new Float32Array(MAXP * 11), vaoP = gl.createVertexArray(), bufP = gl.createBuffer();
    gl.bindVertexArray(vaoP); buf(PETALO); atrib(0, 3, 3, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, datosP.byteLength, gl.DYNAMIC_DRAW);
    atrib(1, 3, 11, 0, 1); atrib(2, 4, 11, 3, 1); atrib(3, 4, 11, 7, 1);
    const vaoC = gl.createVertexArray();
    gl.bindVertexArray(null);

    let tex = null, uv = {}, nP = 0, laminasHoy = [], escala = 1, W = 0, H = 0, lento = 0, cuadros = 0;
    const cam = { ojo: [0, 0, 0], VP: IDENT, der: [1, 0, 0], arr: [0, 1, 0], fre: [0, 0, -1], tan: [1, 1] };
    function medir() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(maxDpr, devicePixelRatio || 1) * escala;
      const w = Math.max(2, Math.round(r.width * dpr)), h = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      W = r.width; H = r.height;
    }
    const pon = (P, n, v) => { const l = P.u[n]; if (l === undefined) return; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform3fv(l, v); };
    function usar(n) {
      const P = progs[n], A = R.aire; gl.useProgram(P.p);
      pon(P, 'uOjo', cam.ojo); pon(P, 'uSol', A.sol); pon(P, 'uFoco', A.foco || A.sol); pon(P, 'uLuz', A.luz); pon(P, 'uSombra', A.sombra); pon(P, 'uNiebla', A.niebla); pon(P, 'uSolCol', A.solCol); pon(P, 'uDens', A.dens); pon(P, 'uTinta', R.tinta); if (R.tinta && P.u['uPinta[0]']) gl.uniform3fv(P.u['uPinta[0]'], R.pinta);
      pon(P, 'uCurva', R.curva); pon(P, 'uCentro', R.centro || cam.ojo); if (P.u.uVP) gl.uniformMatrix4fv(P.u.uVP, false, cam.VP);
      return P;
    }
    const R = {
      gl, cam, tinta: 0, tintaCielo: 0, pinta: new Float32Array(36), curva: 0, centro: null, aire: null,
      get W() { return W; }, get H() { return H; },
      malla(m) {
        const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = buf(new Float32Array(m.v));
        atrib(0, 3, 10, 0); atrib(1, 3, 10, 3); atrib(2, 4, 10, 6); gl.bindVertexArray(null);
        return { vao, n: m.v.length / 10, b };
      },
      textura(l) {
        uv = l.uv; if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.cv); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      },
      camara(ojo, mira, fovV, lejos = 400) {
        medir(); const asp = W / Math.max(1, H), f = Math.tan(fovV / 2), n = .3;
        let fre = norm([mira[0] - ojo[0], mira[1] - ojo[1], mira[2] - ojo[2]]); const der = norm(cruz(fre, [0, 1, 0])); let arr = cruz(der, fre);
        // R.inclina: baja la mirada para que lo importante quede en la parte de arriba de la pantalla (0 = centro, 1 = borde)
        if (R.inclina) { const g = Math.atan(R.inclina * f), c = Math.cos(g), s = Math.sin(g), a = fre, b = arr; fre = a.map((v, i) => v * c - b[i] * s); arr = b.map((v, i) => v * c + a[i] * s); }
        const P = new Float32Array([1 / (f * asp), 0, 0, 0, 0, 1 / f, 0, 0, 0, 0, (lejos + n) / (n - lejos), -1, 0, 0, 2 * lejos * n / (n - lejos), 0]);
        const L = new Float32Array([der[0], arr[0], -fre[0], 0, der[1], arr[1], -fre[1], 0, der[2], arr[2], -fre[2], 0, -punto(der, ojo), -punto(arr, ojo), punto(fre, ojo), 1]);
        Object.assign(cam, { ojo, der, arr, fre, tan: [f * asp, f], VP: porMat(P, L) });
      },
      // dónde cae en la pantalla un punto del mundo
      pantalla(p) {
        const c = R.centro || cam.ojo, y = p[1] - R.curva * ((p[0] - c[0]) ** 2 + (p[2] - c[2]) ** 2), m = cam.VP;
        const w = m[3] * p[0] + m[7] * y + m[11] * p[2] + m[15];
        return { x: ((m[0] * p[0] + m[4] * y + m[8] * p[2] + m[12]) / w * .5 + .5) * W, y: (.5 - (m[1] * p[0] + m[5] * y + m[9] * p[2] + m[13]) / w * .5) * H, w };
      },
      rayo(x, y) { const a = (x / W * 2 - 1) * cam.tan[0], b = (1 - y / H * 2) * cam.tan[1]; return norm([0, 1, 2].map(i => cam.fre[i] + cam.der[i] * a + cam.arr[i] * b)); },
      cielo(t) {
        const A = R.aire, P = progs.cielo; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
        gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthMask(false);
        usar('cielo'); pon(P, 'uDer', cam.der); pon(P, 'uArr', cam.arr); pon(P, 'uFre', cam.fre); pon(P, 'uTan', cam.tan); pon(P, 'uAlto', A.alto); pon(P, 'uMedio', A.medio); pon(P, 'uBajo', A.niebla); pon(P, 'uFondo', A.fondo || A.niebla); pon(P, 'uNube', A.nube);
        pon(P, 'uEstrellas', A.estrellas); pon(P, 'uNubes', A.nubes); pon(P, 'uT', t); pon(P, 'uLuna', A.noche); pon(P, 'uTintaC', R.tintaCielo);
        gl.bindVertexArray(vaoC); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); laminasHoy = []; nP = 0;
      },
      dibujar(lista) {                                      // [[malla, pose?], …]
        const P = usar('malla'); pon(P, 'uNoche', R.aire.noche);
        gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
        for (const [m, M] of lista) { gl.uniformMatrix4fv(P.u.uM, false, M || IDENT); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); }
      },
      // modo: 0 de pie (apoyada abajo) · 1 acostada en el piso · 2 de frente a la cámara
      lamina(n, x, y, z, alto, { giro = 0, modo = 0, alfa = 1, luz = 0, espejo = false, ancho = 0 } = {}) { laminasHoy.push([n, x, y, z, ancho || alto * uv[n].r, alto, giro, modo, alfa, luz, espejo]); },
      petalo(x, y, z, rx, ry, rz, s, c, brillo = 0) {
        if (nP >= MAXP) return; const i = nP++ * 11, d = datosP;
        d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = rx; d[i + 4] = ry; d[i + 5] = rz; d[i + 6] = s; d[i + 7] = c[0]; d[i + 8] = c[1]; d[i + 9] = c[2]; d[i + 10] = brillo;
      },
      terminar() {
        if (nP) {
          usar('petalo'); gl.disable(gl.BLEND); gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, bufP);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, datosP, 0, nP * 11); gl.drawArraysInstanced(gl.TRIANGLES, 0, PETALO.length / 3, nP);
        }
        if (laminasHoy.length && tex) {
          const o = cam.ojo, L = laminasHoy;
          for (const l of L) l.d = l[7] === 1 ? 1e9 : (l[1] - o[0]) * cam.fre[0] + (l[2] - o[1]) * cam.fre[1] + (l[3] - o[2]) * cam.fre[2];
          L.sort((a, b) => b.d - a.d);
          const n = Math.min(MAXL, L.length), d = datosL;
          for (let k = 0, i = 0; k < n; k++, i += 13) {
            const l = L[k], q = uv[l[0]];
            d[i] = l[1]; d[i + 1] = l[2]; d[i + 2] = l[3]; d[i + 3] = l[4]; d[i + 4] = l[5]; d[i + 5] = l[10] ? q.u1 : q.u0; d[i + 6] = q.v0; d[i + 7] = l[10] ? q.u0 : q.u1; d[i + 8] = q.v1; d[i + 9] = l[6]; d[i + 10] = l[7]; d[i + 11] = l[8]; d[i + 12] = l[9];
          }
          const P = usar('lamina'); pon(P, 'uDer', cam.der); pon(P, 'uArr', cam.arr); pon(P, 'uTinte', R.aire.tinte);
          gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
          gl.bindTexture(gl.TEXTURE_2D, tex); gl.bindVertexArray(vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, bufL);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, n * 13); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.depthMask(true);
        }
        gl.bindVertexArray(null);
      },
      // si la tablet se está esforzando, baja un poquito la resolución (nadie lo nota, y va fluido)
      ritmo(ms) {
        cuadros++; if (cuadros < 20) return; lento = lento * .95 + ms * .05;
        if (lento > 24 && escala > .55 && cuadros > 70) { escala *= .82; cuadros = 0; lento = 16; }
      },
      soltar() { const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
    };
    return R;
  }

  // ---------- El aire: cielo, luz y bruma para cada hora ----------
  const hora = o => { const a = {}; for (const [k, v] of Object.entries(o)) a[k] = typeof v === 'string' ? rgb(v) : v; a.sol = norm(a.sol); a.foco = norm(a.foco || [-.45, .72, .5]); return a; };
  const AIRES = {
    manana: hora({ alto: '#6fb2dd', medio: '#b9ddeb', niebla: '#f3ead0', nube: '#fffaf0', solCol: '#ffe0a0', luz: '#fff6e2', sombra: '#8f96c0', tinte: '#ffffff', sol: [.35, .5, -.8], dens: .0066, estrellas: 0, nubes: 1, noche: 0 }),
    dorada: hora({ alto: '#7f9fd0', medio: '#f3c9a6', niebla: '#ffd9a0', nube: '#fff0d8', solCol: '#ffc070', luz: '#ffeccb', sombra: '#8d7fb2', tinte: '#fff6ea', sol: [.25, .3, -.92], dens: .0072, estrellas: 0, nubes: 1, noche: .15 }),
    rosada: hora({ alto: '#5b5a9e', medio: '#e88f9f', niebla: '#ffb98a', nube: '#ffd0b4', solCol: '#ff9a68', luz: '#ffd8bd', sombra: '#6f5f9e', tinte: '#ffe9de', sol: [.12, .13, -.98], dens: .008, estrellas: .15, nubes: .95, noche: .55 }),
    noche: hora({ alto: '#1b1440', medio: '#3a2f78', niebla: '#6a5596', nube: '#5a4a90', solCol: '#c9b2ee', luz: '#b9b2ea', sombra: '#4a4486', tinte: '#cfc6f2', sol: [-.3, .48, -.82], dens: .0085, estrellas: 1, nubes: .5, noche: 1 })
  };
  function entre(a, b, t) {
    const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? mezclaCol(a[k], b[k], t) : mezcla(a[k], b[k], t);
    o.sol = norm(o.sol); if (o.foco) o.foco = norm(o.foco); return o;
  }
  const disponible = (() => { let r; return () => r ?? (r = (() => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return true; } catch (_) { return false; } })()); })();

  return { crear, modelo, piso, laminas, imagen, pose, AIRES, entre, disponible, mezcla, limitar, suave, rgb, mezclaCol, azar, ruido, nudos };
})();
