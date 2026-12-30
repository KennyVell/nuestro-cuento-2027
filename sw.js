// 🌙 Modo sin internet: guarda el libro, las letras y el piano en el dispositivo.
const V = new URL(self.location.href).searchParams.get('v') || '0';
const LIBRO = 'cuento-libro-' + V, MEDIA = 'cuento-media-v1';
const ARCHIVOS = ['arte.js', 'escenas.js', 'styles.css', 'config.js', 'characters.js', 'audio.js', 'mundo3d.js', 'juegos.js', 'paseo.js', 'vuelo.jpg', 'paseo.jpg', 'fotos.js', 'recuerdo.js', 'offline.js', 'app.js', 'ensayo.js'].map(f => `${f}?v=${V}`)
  .concat(['pluma','page','carta','seal','candle','shutter'].map(n => 'sonidos/' + n + '.mp3'))
  .concat(['./', 'manifest.webmanifest', `icono-180.png?v=${V}`, 'icono-180.png', 'icono-512.png']);

const LETRAS = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;0,700;1,500;1,700&family=Nunito:wght@400;600;700&display=swap';
const NOTAS = [];
for (let m = 33; m <= 96; m += 3) NOTAS.push('https://tonejs.github.io/audio/salamander/' + { 0: 'C', 3: 'Ds', 6: 'Fs', 9: 'A' }[m % 12] + (Math.floor(m / 12) - 1) + '.mp3');

async function bajar(cache, url) {
  if (await cache.match(url, { ignoreVary: true })) return;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (!r.ok) throw new Error(url);
  await cache.put(url, r);
}

async function media() {
  const c = await caches.open(MEDIA);
  const letras = async () => {
    const r = await fetch(LETRAS, { mode: 'cors', credentials: 'omit' });
    if (!r.ok) throw new Error('letras');
    const css = await r.clone().text();
    const latinas = css.split('/*').filter(b => /^ latin(-ext)? \*\//.test(b)).join('');
    const urls = [...new Set([...(latinas || css).matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(x => x[1]))];
    await Promise.all(urls.map(u => bajar(c, u)));
    await c.put(LETRAS, r);                       // se guarda de último: si está, las letras están completas
  };
  await Promise.allSettled([letras(), ...NOTAS.map(u => bajar(c, u))]);
}

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(LIBRO);
  await c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })));
  await media();
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('cuento-') && k !== LIBRO && k !== MEDIA) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'media') e.waitUntil(media()); });

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const propio = u.origin === self.location.origin;
  if (r.mode === 'navigate') {
    if (u.pathname !== new URL('./', self.registration.scope).pathname) return;
    e.respondWith((async () => {                  // primero internet (por si hay versión nueva); si tarda, el guardado
      const c = await caches.open(LIBRO), guardado = await c.match('./');
      if (!guardado) return fetch(r);
      const red = fetch(r).then(x => (x.ok ? x : guardado)).catch(() => guardado);
      return Promise.race([red, new Promise(ok => setTimeout(() => ok(guardado), 3000))]);
    })().then(x => x.clone()));
    return;
  }
  if (propio || /^(fonts\.(googleapis|gstatic)\.com|tonejs\.github\.io)$/.test(u.hostname)) {
    e.respondWith(caches.match(r.url, { ignoreVary: true }).then(x => x || fetch(r)));
  }
});
