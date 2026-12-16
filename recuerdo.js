// 💾 El recuerdo: un solo archivo HTML con todo lo escrito y las fotos. Se abre en cualquier
// celular o computador, y también sirve de respaldo para recuperar el libro completo.
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const aB64 = s => { let o = ''; new TextEncoder().encode(s).forEach(b => { o += String.fromCharCode(b); }); return btoa(o); };
  const deB64 = s => new TextDecoder().decode(Uint8Array.from(atob(s), c => c.charCodeAt(0)));

  async function crear(S, fotos, { titulo, nombres, cuerpo, pareja }) {
    const figs = [];
    for (const f of fotos) {
      figs.push(`<figure><img data-foto="${esc(f.id)}" alt="${esc(f.nota || f.reto || 'Foto de nuestra cita')}" src="${await Fotos.aTexto(f)}"><figcaption>${esc(f.nota)}</figcaption></figure>`);
    }
    const datos = { v: 1, s: aB64(JSON.stringify(S)), fotos: fotos.map(({ buf, ...m }) => m) };
    return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)} · ${esc(nombres)}</title>
<link href="https://fonts.googleapis.com/css2?family=Alegreya:ital,wght@0,400;0,700;1,400&family=Mynerve&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;padding:24px 14px;background:#141a33;color:#f4f1ea;font:1.12rem/1.5 Alegreya,Georgia,serif}
main{max-width:760px;margin:auto;background:#2b2a2f;border-radius:5px;padding:34px clamp(18px,6vw,58px)}
h1,h2,h3{font-family:Mynerve,cursive;font-weight:400;line-height:1.15}h1{font-size:2.9rem;margin:.5em 0}h2{font-size:2rem;margin:1.4em 0 .5em}h3{font-size:1.3rem;margin:1.3em 0 .2em}
ul{margin:.2em 0;padding-left:22px}li,figcaption,.r{font-family:Mynerve,cursive;font-size:1.12rem;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}
.empty{opacity:.6;font-style:italic}svg{display:block;width:100%;max-height:300px;background:#3a5490;padding-top:18px}.q{font-weight:700;margin:1em 0 .1em}
.album{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px;align-items:start}
figure{margin:0;break-inside:avoid}img{width:100%;display:block}figcaption{text-align:center;min-height:1.2em;margin-top:8px}
@media print{body{background:#fff;padding:0}main{background:none;padding:0}body{color:#222}}
</style></head><body><main>
${pareja}
<h1>${esc(titulo)}</h1>
${cuerpo}
${figs.length ? `<h2>El álbum</h2><div class="album">${figs.join('\n')}</div>` : ''}
</main>
<script type="application/json" id="respaldo">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>
</body></html>`;
  }

  // Lee un recuerdo guardado y devuelve { S, fotos }
  function leer(texto) {
    const doc = new DOMParser().parseFromString(texto, 'text/html');
    const d = JSON.parse(doc.getElementById('respaldo').textContent);
    const s = JSON.parse(deB64(d.s)), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    const textos = a => (Array.isArray(a) ? a.map(String) : []);
    const S = { f: obj(s.f), brillo: textos(s.brillo), nubes: textos(s.nubes), cap: {}, dreams: [] };
    if (/^\d{4}-\d\d-\d\d$/.test(s.fecha)) S.fecha = s.fecha;
    for (const k of ['el', 'ella']) if (obj(s.cap)[k]) S.cap[k] = { t: String(s.cap[k].t), fecha: String(s.cap[k].fecha) };
    S.dreams = (Array.isArray(s.dreams) ? s.dreams : []).map(x => ({
      id: String(x.id).replace(/\W/g, ''), t: String(x.t), fin: String(x.fin || ''), mitad: String(x.mitad || ''), paso: String(x.paso || ''), ok: !!x.ok
    }));
    const srcs = {};
    doc.querySelectorAll('img[data-foto]').forEach(i => { srcs[i.dataset.foto] = i.getAttribute('src'); });
    const fotos = (d.fotos || []).map(m => Fotos.deTexto({ ...m, data: srcs[m.id] }));
    return { S, fotos };
  }

  // Ventanita para compartir o guardar un archivo (el toque en el botón es lo que exige el iPad)
  function entregar(file, { titulo, texto }) {
    const u = URL.createObjectURL(file), img = file.type.startsWith('image/');
    const m = document.createElement('div');
    m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', titulo);
    m.innerHTML = `<div class="modal-in"><h3>${esc(titulo)}</h3><p>${esc(texto)}</p>${img ? `<img src="${u}" alt="Vista previa del recuerdo">` : ''}
      <div class="modal-b"><button class="btn" data-m="compartir">Compartir 💌</button><a class="btn gold" download="${esc(file.name)}" href="${u}">Guardar 💾</a><button class="btn ghost" data-m="cerrar">Cerrar</button></div></div>`;
    let puede = false;
    try { puede = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (_) { /* no */ }
    if (!puede) m.querySelector('[data-m="compartir"]').remove();
    m.addEventListener('click', e => {
      const a = e.target.dataset.m;
      if (a === 'compartir') navigator.share({ files: [file] }).catch(() => {});
      if (a === 'cerrar' || e.target === m) { m.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
    });
    document.body.appendChild(m);
  }

  window.Recuerdo = { crear, leer, entregar };
})();
