// Activa el modo sin internet y avisa qué tan listo está. Al desarrollar en localhost queda apagado (usa ?sw para probarlo).
(function () {
  const V = new URL(document.currentScript.src).searchParams.get('v') || '0';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sw\b/.test(location.search);
  const puede = 'serviceWorker' in navigator && 'caches' in window && !local;
  if (puede) navigator.serviceWorker.register('sw.js?v=' + V).catch(() => {});

  const TOTAL = 24;   // libro + letras + 22 notas de piano
  window.Offline = {
    async estado() {
      if (!puede) return { puede: false, n: 0, total: TOTAL };
      let n = 0;
      try {
        if (await (await caches.open('cuento-libro-' + V)).match('./')) n++;
        const k = (await (await caches.open('cuento-media-v1')).keys()).map(r => r.url);
        n += k.filter(u => u.endsWith('.mp3')).length + (k.some(u => u.includes('fonts.googleapis')) ? 1 : 0);
      } catch (_) { /* sin caché */ }
      const listo = !!(navigator.serviceWorker.controller || (await navigator.serviceWorker.getRegistration())?.active);
      return { puede: true, n, total: TOTAL, listo: listo && n >= TOTAL };
    },
    async reintentar() {
      const r = puede && await navigator.serviceWorker.getRegistration();
      if (r && r.active) r.active.postMessage('media');
    }
  };
})();
