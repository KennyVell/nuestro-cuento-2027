// 🎭 Modo ensayo (?ensayo): probar el libro completo sin dejar rastro, y revisar que el iPad esté listo.
(function () {
  const E = window.Ensayo;
  if (!E) return;
  const m = document.createElement('div');
  m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Modo ensayo');
  m.innerHTML = `<div class="modal-in ensayo">
    <h3>🎭 Ensayo secreto</h3>
    <p>Prueba todo con confianza: nada de lo que hagas aquí queda guardado en el libro de verdad.</p>
    <ul>
      <li><span id="eNet">⏳</span><div><b>Sin internet</b><small id="eNetT">Guardando el libro y el piano…</small></div></li>
      <li><span id="eDisco">⏳</span><div><b>Guardado de fotos</b><small id="eDiscoT">Revisando…</small></div></li>
      <li><span id="eSon">🎵</span><div><b>Música</b><small>Si no suena, revisa el volumen del iPad.</small></div><button class="btn small" data-e="son">Probar</button></li>
      <li><span id="eCam">📷</span><div><b>Cámara</b><small id="eCamT">Te va a pedir permiso: dile que sí.</small></div><button class="btn small" data-e="cam">Probar</button></li>
      <li><span id="eLib">📖</span><div><b>El libro de verdad</b><small id="eLibT"></small></div><button class="btn small" data-e="blanco" hidden>Dejar en blanco</button></li>
    </ul>
    <div class="modal-b"><button class="btn ghost" data-e="ensayar">Ensayar el libro</button><button class="btn gold" data-e="listo">Todo listo: ir al libro 📖</button></div>
  </div>`;
  document.body.appendChild(m);
  if (new URLSearchParams(location.search).has('pluma')) {
    const boton = m.querySelector('[data-e="ensayar"]');
    boton.textContent = 'Probar la pluma 🪶';
    boton.addEventListener('click', () => {
      if (!Sound.isOn()) document.getElementById('sound').click();
      Sound.start();
      document.querySelector('#dots [data-go="3"]').click();
    });
  }
  const pill = document.createElement('button');
  pill.id = 'pillEnsayo'; pill.textContent = '🎭 Ensayo'; pill.hidden = true;
  document.body.appendChild(pill);
  const $ = s => m.querySelector(s);

  function libro() {
    const usado = E.usado();
    $('#eLib').textContent = usado ? '✍️' : '✅';
    $('#eLibT').textContent = usado ? 'Ya tiene cosas escritas o fotos.' : 'En blanco, listo para ella.';
    $('[data-e="blanco"]').hidden = !usado;
  }
  E.cargar().then(libro);

  let n = 0;
  (async function red() {
    const s = await Offline.estado();
    if (!s.puede) { $('#eNet').textContent = '➖'; $('#eNetT').textContent = 'Este navegador no lo permite: necesitarán internet.'; return; }
    if (s.listo) { $('#eNet').textContent = '✅'; $('#eNetT').textContent = 'Listo: funciona aunque no haya señal.'; return; }
    $('#eNetT').textContent = `Guardando el libro y el piano… ${s.n} de ${s.total}`;
    if (++n % 15 === 0) Offline.reintentar();
    setTimeout(red, 1000);
  })();
  Fotos.enDisco().then(ok => {
    $('#eDisco').textContent = ok ? '✅' : '⚠️';
    $('#eDiscoT').textContent = ok ? 'Las fotos quedan guardadas en este dispositivo.' : 'Aquí no se guardan (¿está en navegación privada?). Ábrelo en una pestaña normal.';
  });

  pill.onclick = () => { m.hidden = false; pill.hidden = true; libro(); };
  m.addEventListener('click', async e => {
    const b = e.target.closest('[data-e]');
    if (!b) return;
    const a = b.dataset.e;
    if (a === 'son') { if (!Sound.isOn()) document.getElementById('sound').click(); Sound.start(); setTimeout(() => Sound.chime(), 300); $('#eSon').textContent = '✅'; }
    if (a === 'cam') {
      const f = await Fotos.camara('Prueba de cámara');
      $('#eCam').textContent = f ? '✅' : '📷';
      $('#eCamT').textContent = f ? 'Funciona perfecto.' : 'Toma una foto de prueba para confirmar (no se guarda).';
    }
    if (a === 'blanco' && await Cuento.preguntar('¿Borrar TODO lo que hay en el libro de verdad de este dispositivo (textos y fotos)?', 'Borrar todo', 'Mejor no')) { await E.limpiar(); libro(); }
    if (a === 'ensayar') { m.hidden = true; pill.hidden = false; }
    if (a === 'listo') { E.portada(); location.replace('./'); }
  });
})();
