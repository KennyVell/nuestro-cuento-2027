(function () {
  const C = window.STORY_CONFIG;
  const N1 = C.el.name, N2 = C.ella.name;
  const KEY = 'nuestro-cuento-2027';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  // ---------- Estado (se guarda en este navegador) ----------
  // En modo ensayo (?ensayo) todo vive en memoria: no se lee ni se toca el libro de verdad.
  const ENSAYO = /[?&]ensayo\b/.test(location.search);
  const leerLibro = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const S = ENSAYO ? {} : leerLibro();
  S.f = S.f || {}; S.dreams = S.dreams || []; S.brillo = S.brillo || []; S.nubes = S.nubes || []; S.cap = S.cap || {};
  let avisado = false, persistir = false;
  function save() {
    pronto();
    if (ENSAYO) return;
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {
      if (!avisado) { avisado = true; decir('Este dispositivo no está dejando guardar. ¿Está en navegación privada? Ábranlo en una pestaña normal.'); }
      return;
    }
    if (document.activeElement?.matches('textarea[data-k],input[data-k],textarea[data-dream-id]')) avisoGuardado();
    if (!persistir && navigator.storage && navigator.storage.persist) { persistir = true; navigator.storage.persist().catch(() => {}); }
  }
  const hoy = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };

  const field = (k, ph = '', rows = 2) => `<textarea class="ink" data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(S.f[k])}</textarea>`;
  const line = (k, ph = '', type = 'text') => `<input class="ink-input" type="${type}" data-k="${k}" placeholder="${esc(ph)}" value="${esc(S.f[k])}">`;
  const flourish = `<svg class="flourish" viewBox="0 0 180 16"><path d="M2 8 Q45 -2 90 8 T178 8" stroke="#c9973a" fill="none" stroke-width="1.5"/><circle cx="90" cy="8" r="4" fill="#f28fad"/><circle cx="60" cy="5" r="2" fill="#c9973a"/><circle cx="120" cy="11" r="2" fill="#c9973a"/></svg>`;
  const head = (ch, title) => `<p class="chapter">${ch}</p><h2>${title}</h2>${flourish}`;
  const whoTag = (p, dir, cara) => `<span class="who ${p === C.el ? 'de-el' : 'de-ella'}">${Characters.single(p, dir, cara)} ${esc(p.name)}</span>`;   // cara: solo el rostro; si no, cuerpo completo

  function fechaBonita() {
    const f = C.fecha || S.fecha;                       // solo mes y año, a propósito: el día no se dice
    const d = f ? new Date(f + 'T12:00:00') : new Date();
    return d.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  }

  // ---------- El vestidor: los colores que escogen quedan en todo el libro ----------
  const ROPA = [
    { k: 'el.outfitColor', n: 'Chaqueta', c: { Negra: '#22242b', 'Azul noche': '#1f3566', Vino: '#6e2036', 'Verde bosque': '#2f4f3d', Café: '#6b4630', Gris: '#757c88' } },
    { k: 'el.shirtColor', n: 'Camisa', c: { Caqui: '#c2bf9f', Blanca: '#fbfaf5', 'Azul cielo': '#a9c8e8', Rosada: '#f3bccb', Mostaza: '#dba93f', Roja: '#c23a4b' } },
    { k: 'el.pantsColor', n: 'Pantalón', c: { Oscuro: '#2b2f3a', 'Azul jean': '#3f5f8f', Beige: '#b8a282', Gris: '#80858f', Café: '#5a3d2b', Blanco: '#efe9dc' } },
    { k: 'ella.flowerColor', n: 'Flor', c: { Rosada: '#ffd1dc', Roja: '#e0405a', Blanca: '#ffffff', Naranja: '#ff9a5c', Lila: '#c3a5ec', Azul: '#8fb8ee' } },
    { k: 'ella.outfitColor', n: 'Vestido', c: { 'Verde salvia': '#93a487', Rojo: '#bb2f45', Rosado: '#eaa0b5', 'Azul noche': '#2b3f78', Lila: '#a995d6', Amarillo: '#e8bf58' } }
  ];
  const deRopa = k => { const [quien, que] = k.split('.'); return [C[quien], que]; };
  const color = r => { const v = (S.estilo || {})[r.k]; return Object.values(r.c).includes(v) ? v : Object.values(r.c)[0]; };
  function vestir() { for (const r of ROPA) { const [p, que] = deRopa(r.k); p[que] = color(r); } }
  vestir();

  // Los juegos necesitan WebGL2; si el dispositivo no lo tiene, el cuento sale completo sin ellos
  const CON3D = !!window.Juegos && Juegos.disponible();
  const PASEO = CON3D && !!window.Paseo;
  const VER = (document.querySelector('script[src*="app.js"]')?.src.match(/v=(\d+)/) || [])[1] || '0';

  // ---------- Páginas ----------
  const pages = [
    {
      id: 'portada',
      cls: 'cover',
      html: () => `<div class="cover-inner">
        <p class="chapter" style="margin-top:6px">Un cuento de diciembre en Medellín</p>
        <h1>${esc(C.titulo)}</h1>
        ${flourish}
        ${Characters.couple(C)}
        <p class="dedica">Para ${esc(N2)}, con amor, ${esc(N1)}</p>
        <p class="narr">Érase una vez, en la ciudad de la eterna primavera, dos corazones que decidieron dejar de soñar por separado… y empezar a soñar en equipo.</p>
        <p class="center"><button class="btn gold" data-go="1">Abrir el libro 📖</button></p>
        <p class="center"><button class="btn ghost" data-vestir>${Arte.dibujito('vestido')}Cambiar nuestro estilo</button></p></div>`
    },
    {
      id: 'invitacion',
      html: () => `
        ${head('Prólogo', 'Una carta sellada')}
        <div class="envelope${S.f.abierta ? ' open' : ''}" id="envelope" role="button" tabindex="0" aria-label="Abrir la carta">
          <div class="env-back"></div><div class="env-flap"></div><div class="env-front"></div><div class="seal">${Arte.sello}</div>
        </div>
        <p class="hint" id="envhint" ${S.f.abierta ? 'hidden' : ''}>toca el sello…</p>
        <div class="letter${S.f.abierta ? ' show' : ''}" id="letter">
          <div class="letter-paper">
            Querida ${esc(N2)}:<br><br>
            Cuando las montañas de Medellín se visten de luces, quiero invitarte a una reunión muy especial: la más importante del año. Sin jefes, sin correos, sin afanes (y sin revisar el celular… bueno, solo este libro 😄). Solo tú, yo, y el mapa de todo lo que vamos a vivir en 2027.
            <div class="meta">
              📅 <b>En <span data-fecha>${esc(fechaBonita())}</span></b><br>
              📍 <b>Donde estemos los dos</b><br>
              🎒 <b>Solo trae ganas de soñar</b>
            </div>
            Este libro será nuestra guía. Cada capítulo es una parte de la reunión, y al final lo sellaremos juntos.<br><br>
            Con todo mi amor,<br>${esc(N1)}
          </div>
          <p class="center" style="margin-top:18px">
            <button class="btn" id="acepto">${S.f.acepto ? '¡Aceptado! 💖' : 'Acepto la aventura 💌'}</button>
          </p>
        </div>`
    },
    {
      id: 'primer-libro',
      onShow: () => escritorio && escritorio.mostrar(),
      html: () => {
        const L = C.primerLibro;
        if (!L) return '';
        return `
        ${head('Capítulo 0', 'El primer libro')}
        <p class="narr dropcap">${esc(L.inicio)}</p>
        ${CON3D ? `<section class="escenario juega no-print" data-juego="vuelo">
          <img src="vuelo.jpg?v=${VER}" alt="" draggable="false">
          <div class="es-pie"><h3>El vuelo de los pétalos</h3><p>Los recuerdos se quedaron dormidos en el valle. Llévales el viento.</p><button class="btn gold" data-jugar="vuelo">${trazo('jugar')}<span>${S.f['juego.vuelo'] ? 'Volar otra vez' : 'Volar'}</span></button></div>
        </section>
        <h3 class="center">El álbum de los recuerdos</h3>` : ''}
        <div class="escritorio no-print" id="escritorio"></div>
        <ul class="solo-impreso">${L.recuerdos.map(r => `<li><b>${esc(r.titulo)}</b> ${esc(r.texto)}</li>`).join('')}</ul>
        <p class="narr solo-impreso">${esc(L.final)}</p>
        <p class="narr lb-siguiente">Y ahora, ${esc(N2)}… viene la parte que todavía no está escrita.</p>`;
      }
    },
    {
      id: 'prelectura',
      html: () => `
        ${head('Capítulo I', 'Antes del viaje')}
        <p class="narr dropcap">Todo buen viaje empieza mirando hacia adentro. Estas preguntas se responden por separado (sin copiarse 😉) y luego se leen en voz alta para arrancar la reunión.</p>
        ${[
          ['pre.momento', '¿Qué momento de 2026 guardarías en un frasco para siempre?'],
          ['pre.aprendi', '¿Qué aprendí de mí este año?'],
          ['pre.necesito', '¿Qué necesito más de nosotros en 2027?'],
          ['pre.gracias', '¿Qué le agradezco al otro y quizá no le he dicho?']
        ].map(([k, q], i) => `
          <p class="q">${q}</p>
          <div class="duo">
            <div>${whoTag(C.el, 1, i > 0)}${field(k + '.el', 'Escribe aquí…')}</div>
            <div>${whoTag(C.ella, -1, i > 0)}${field(k + '.ella', 'Escribe aquí…')}</div>
          </div>`).join('')}
        <p class="tip">💡 Por turnos: mientras uno escribe, el otro mira para otro lado… sin espiar.</p>`
    },
    {
      id: 'velita',
      cls: 'candle-page' + (S.f.velita ? ' lit' : ''),
      html: () => `
        ${head('Capítulo II', 'Una velita para 2027')}
        <p class="narr dropcap">Este diciembre no pudimos prender velitas juntos. Pero en Antioquia cada velita lleva un deseo… y los deseos no tienen fecha de vencimiento. Así que esta noche prendemos la nuestra, un poquito tarde pero con todo el corazón, por el sueño que vamos a cumplir en 2027.</p>
        <div class="candle-stage">
          <svg class="rose" viewBox="0 0 100 210" aria-hidden="true">
            <path d="M50 208 C47 170 53 128 50 84" stroke="#3f7a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
            <path d="M50 146 C30 136 22 118 26 110 C40 114 48 128 50 146Z" fill="#4f9a45"/>
            <path d="M50 168 C70 160 80 144 76 136 C62 140 52 154 50 168Z" fill="#4f9a45"/>
            <path d="M49 120 l-6 -4 M51 180 l6 -3" stroke="#3f7a3a" stroke-width="2"/>
            <g transform="translate(50 62)">
              <ellipse rx="27" ry="23" fill="#a5102f"/>
              <path d="M-26 2 C-20 24 20 26 27 0 C18 15 -16 15 -26 2Z" fill="#8e0c2b"/>
              <path d="M-25 0 C-27 -27 0 -33 6 -19 C-10 -23 -18 -11 -25 0Z" fill="#d61f4c"/>
              <path d="M25 -2 C27 -27 -2 -31 -8 -17 C8 -21 18 -11 25 -2Z" fill="#c4163f"/>
              <path d="M-15 5 C-11 -17 15 -17 15 3 C7 -8 -7 -8 -15 5Z" fill="#e0335f"/>
              <path d="M-8 -3 C-4 -12 8 -10 6 -1" stroke="#8e0c2b" stroke-width="2" fill="none"/>
              <path d="M-4 -6 C0 -9 4 -7 3 -4" stroke="#8e0c2b" stroke-width="1.5" fill="none"/>
            </g>
          </svg>
          <button class="candle${S.f.velita ? ' lit' : ''}" id="candle" aria-label="Prender la velita">
            <span class="glow"></span><span class="flame"></span><span class="wick"></span><span class="cwax"></span>
          </button>
        </div>
        <div class="center" id="giftWrap" ${S.f.regalo ? 'hidden' : ''}><button class="btn" id="gift">Antes de prenderla… 🎁</button></div>
        <div id="giftMsg" class="gift-msg" ${S.f.regalo && !S.f.velita ? '' : 'hidden'}>
          Mira a ${esc(N1)} 👀<br><small>…tiene algo para ti, y esta vez no es de papel.</small>
          <p class="hint" style="margin:10px 0 0">luego toca la velita para prenderla 🕯️</p>
        </div>
        <div id="wishBox" ${S.f.velita ? '' : 'hidden'}>
          <p class="narr">Esta llama es para el sueño que más queremos cumplir juntos en 2027:</p>
          ${field('deseo', 'Nuestro deseo…', 2)}
          <p class="narr">Y la rosa, para recordar que lo más bonito se cuida un poquito todos los días. 🌹</p>
        </div>`
    },
    {
      id: 'suenos',
      html: () => `
        ${head('Capítulo III', 'El mapa de los sueños')}
        <p class="narr dropcap">Si 2027 fuera un cuento perfecto, ¿qué pasaría en él? Primero se sueña en grande. Después, se camina el mapa al revés: desde el final feliz hasta el primer pasito.</p>
        <div class="add">
          <input class="ink-input" id="dreamIn" placeholder="Un sueño para los dos…" maxlength="90">
          <button class="btn small" id="dreamAdd">Soñarlo ✨</button>
        </div>
        <div class="chips">
          ${['Viajar juntos a un lugar nuevo', 'Ahorrar para algo grande', 'Aprender algo los dos', 'Una noche de cita cada semana', 'Vivir juntos / mejorar nuestro hogar', 'Cuidar nuestra salud en equipo']
            .map(t => `<button class="chip" data-dream="${esc(t)}">${esc(t)}</button>`).join('')}
        </div>
        <div id="dreams"></div>`
    },
    {
      id: 'frascos',
      html: () => `
        ${head('Capítulo IV', 'Estrellas y nubes de 2026')}
        <p class="narr dropcap">Antes de escribir el próximo capítulo, miramos el que termina. Cuenta una vieja tradición que el recuerdo más feliz del año se escribe en un farolillo y se deja flotar en el agua, para que brille un ratico más. Lo que se nubló, en cambio, se guarda en un frasco… porque hasta las nubes enseñan algo.</p>
        <h3 class="center">🏮 Lo que brilló</h3>
        <section class="estanque" id="estanque" aria-label="Farolillos de lo que brilló en 2026">
          <div class="est-mano">
            <label class="farol-papel" title="Arrástralo hacia arriba para soltarlo"><span class="oculto">Recuerdo para el farolillo</span><input class="ink-input" id="inBrillo" placeholder="Algo que brilló en nuestro 2026…" maxlength="80" autocomplete="off"></label>
            <button class="btn gold" data-jar="brillo">Soltar al agua</button>
          </div>
        </section>
        <p class="hint center est-pista">toca un farolillo para leerlo · desliza para mirar el agua</p>
        <ul class="notes" id="notesBrillo"></ul>
        <div class="jars una">
          <div class="jar-wrap">
            <h3>☁️ Lo que se nubló</h3>
            <div class="jar clouds" id="jarNubes"></div>
            <div class="add"><input class="ink-input" id="inNubes" placeholder="Algo que no salió como queríamos…" maxlength="80"><button class="btn small" data-jar="nubes" aria-label="Guardar como nube">Guardar</button></div>
            <ul class="notes" id="notesNubes"></ul>
          </div>
        </div>
        <p class="q">Y de las nubes aprendimos que…</p>
        ${field('aprendizaje', 'La lección que nos llevamos…', 3)}`
    },
    {
      id: 'reinos',
      html: () => `
        ${head('Capítulo V', 'Los cinco reinos')}
        <p class="narr dropcap">Nuestro mundo tiene cinco reinos. Para cada uno: ¿cómo lo sentimos hoy (de 1 a 5 estrellas) y qué intención le ponemos para 2027?</p>
        ${CON3D ? '<section class="escenario isla no-print" id="isla" aria-label="La isla de los cinco reinos"></section>' : ''}
        <div class="realms${CON3D ? ' uno' : ''}" id="reinos">
          ${REALMS.map((r, i) => `
            <div class="realm" data-reino="${i}">
              <div class="icon">${Arte.reino(i)}</div>
              <h3>${r[1]}</h3>
              <p>${r[2]}</p>
              <div class="rate" data-rate="${i}">${[1, 2, 3, 4, 5].map(v => `<button data-v="${v}" class="${(S.f['rate.' + i] || 0) >= v ? 'on' : ''}" aria-label="${v} estrellas" aria-pressed="${S.f['rate.' + i] == v}">${Arte.dibujito("estrella")}</button>`).join('')}</div>
              ${field('reino.' + i, 'Nuestra intención…', 2)}
            </div>`).join('')}
        </div>
        ${CON3D ? '<p class="center no-print"><button class="btn ghost small" id="verReinos">Ver los cinco juntos</button></p>' : ''}`,
      onShow: () => setTimeout(() => { if (isla && $('#isla').closest('.active')) { isla.niveles(); isla.mostrar(); } }, 60)
    },
    {
      id: 'pactos',
      html: () => `
        ${head('Capítulo VI', 'Los pactos inquebrantables')}
        <p class="narr dropcap">Hay cosas que no se negocian, ni con dragones, ni con trancones, ni con trabajo. Cada uno escribe sus tres no negociables para 2027: lo que necesita para sentir amor, paz y espacio para seguir siendo quien es.</p>
        <div class="duo" style="gap:30px">
          ${[['el', C.el, 1], ['ella', C.ella, -1]].map(([k, p, d]) => `
            <div class="scroll">
              ${whoTag(p, d)}
              ${[1, 2, 3].map(n => line(`pacto.${k}.${n}`, `${n}. …`)).join('')}
            </div>`).join('')}
        </div>
        <p class="tip">💡 Escuchen sin discutir. Un no negociable no se debate: se cuida.</p>`
    },
    {
      id: 'aventuras',
      html: () => `
        ${head('Capítulo VII', 'Muchas aventuras más')}
        ${C.moto ? `<section class="escenario moto-wrap${CON3D ? ' juega' : ''}">${Characters.motoScene(C)}${CON3D ? `<div class="es-pie no-print"><h3>La burrita rumbo a ${esc(C.moto.destino || 'la finca')}</h3><p>Entre huecos, neblina y vacas, recojan todos los corazones que puedan.</p><button class="btn gold" data-jugar="burrita">${trazo('jugar')}<span>${S.f['juego.burrita'] !== undefined ? 'Otra vuelta' : 'Arrancar'}</span></button></div>` : ''}</section>
        <p class="narr dropcap">${esc(C.moto.texto)}</p>` : ''}
        <p class="narr${C.moto ? '' : ' dropcap'}">Los sueños sin fecha se quedan en el libro. Por eso, una aventura por cada estación del año, con día ya marcado en el calendario.</p>
        <div class="seasons">
          ${SEASONS.map((s, i) => `
            <div class="season s${i + 1}">
              <span class="big">${s.icon}</span>
              <span class="months">${s.months}</span>
              <h3>${s.name}</h3>
              ${line(`plan.${i}.fecha`, '', 'date')}
              ${field(`plan.${i}.que`, '¿Qué haremos?', 2)}
              <div class="chips">${s.ideas.map(t => `<button class="chip" data-fill="plan.${i}.que" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>
            </div>`).join('')}
        </div>`
    },
    {
      id: 'velada',
      html: () => `
        ${head('Capítulo VIII', 'La velada')}
        <p class="narr">El mapa de nuestra cita de <span data-fecha>${esc(fechaBonita())}</span>.</p>
        <div class="timeline">
          ${C.velada.map((m, i) => `
            <div class="moment${m.revela ? ' secreto' : ''}" style="animation-delay:${0.15 * i + 0.3}s">${momento(m)}</div>`).join('')}
        </div>
        <h3 class="center">Los ingredientes de la magia</h3>
        <ul class="checklist">
          ${['Este libro, abierto de par en par', 'Algo rico para compartir', 'Un bolígrafo de verdad, por si acaso', 'Ganas de soñar sin límites'].map((t, i) => `
            <li><label><input type="checkbox" data-k="check.${i}" ${S.f['check.' + i] ? 'checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}
        </ul>`
    },
    {
      id: 'album',
      html: () => `
        ${head('Capítulo IX', 'El álbum de esta cita')}
        <p class="narr dropcap">Dicen que los recuerdos se guardan en el corazón… pero una fotico de respaldo nunca sobra. ${PASEO ? `Primero sale ${esc(N2)} de papel con su cámara, y después les toca a ustedes.` : 'Escojan un encargo, pongan su mejor cara y escriban debajo lo que no quieren olvidar.'}</p>
        ${PASEO ? `<section class="escenario juega no-print" data-juego="paseo">
          <img src="paseo.jpg?v=${VER}" alt="" draggable="false">
          <div class="es-pie"><h3>${esc(N2)} y su cámara</h3><p>La finca está sin pintar y todos quieren foto. Cada una le devuelve un pedacito de color.</p><button class="btn gold" data-jugar="paseo">${trazo('jugar')}<span>${textoPaseo()}</span></button></div>
        </section>
        <h3 class="center">Ahora les toca a ustedes</h3>` : ''}
        <div class="tarjeta no-print" id="retos"></div>
        <p class="center alb-b">
          <button class="btn" id="tomar">${Arte.dibujito('foto')}Tomar una foto</button>
          <label class="btn ghost" for="galeria">${Arte.dibujito('galeria')}Traer de la galería</label>
          <input type="file" id="galeria" class="oculto" accept="image/*" multiple>
        </p>
        <div class="album" id="album"></div>
        <p class="center" id="collageWrap" hidden><button class="btn gold" id="collage">Hacer un recuerdo para compartir 💌</button></p>
        <p class="tip">🔒 Las fotos se quedan en este dispositivo. Nadie más las ve, a menos que ustedes las compartan.</p>`,
      onShow: renderAlbum
    },
    {
      id: 'capsula',
      html: () => `
        ${head('Capítulo X', 'La cápsula del tiempo')}
        <p class="narr dropcap">Este libro sabe guardar secretos. Cada uno le escribe una carta al otro, la sella sin dejarla ver… y el libro no la suelta hasta diciembre de 2027.</p>
        <div id="cap"></div>
        <p class="tip">💡 ¿Qué le quieres decir? Lo que más amas hoy, lo que le deseas para el año, una promesa, una apuesta o un chisme de los buenos.</p>`,
      onShow: renderCap
    },
    {
      id: 'epilogo',
      cls: 'epilogue',
      html: () => `
        ${head('Epílogo', 'Y vivieron…')}
        <div id="pact"></div>
        <div class="wax${S.f.sellado ? ' on' : ''}" id="wax">${Arte.sello}</div>
        <div class="lacre-zona no-print" ${S.f.sellado ? 'hidden' : ''}><div class="lacre-mano" tabindex="0" role="button" aria-label="Lacre: arrástralo hasta el pacto para sellarlo">${Arte.sello}</div><p class="hint">arrastra el lacre hasta el pacto 💋</p></div>
        <p class="center no-print" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn" id="sellar">${S.f.sellado ? 'Sellado con amor 💛' : 'Sellar con un beso 💋'}</button>
        </p>
        <section id="desenlace" ${S.f.sellado ? '' : 'hidden'} aria-label="El final de nuestro cuento">
          <div class="noche"><span class="luna" aria-hidden="true"></span><svg class="cieloFinal" viewBox="0 0 600 260" aria-hidden="true"><path d="M75 110l36-46 34 12 35-31" stroke="#fff0c6" stroke-opacity=".34" fill="none"/>${[[75,110],[111,64],[145,76],[180,45],[447,51],[420,110],[540,133],[373,38],[245,25],[154,146],[60,154],[481,142]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i<4?2.3:1.5}" fill="#fff2c8"/>`).join("")}</svg><i></i><i></i>${Characters.couple(C)}</div>
          <p class="fin">…felices para siempre,<br>un año a la vez.</p>
          <p class="narr">Y sin saber del todo qué les esperaba, decidieron seguir escribiendo juntos.</p>
          <p class="dedica">La parte más bonita de este cuento siempre ha sido contigo.</p>
          <strong>Continuará…</strong>
          <p class="firma">${esc(N1)} y ${esc(N2)} · <span data-fecha>${esc(fechaBonita())}</span></p>
        </section>
        <div class="guardar no-print">
          <p>Para que este cuento no se pierda nunca, guarden una copia con todo lo que escribieron y sus fotos.</p>
          <button class="btn gold" id="respaldar">${Arte.dibujito('libro')}Guardar nuestro recuerdo</button>
          <button class="btn ghost" id="imprimir">Imprimir</button>
        </div>
        <p class="center no-print alb-b" style="margin-top:24px"><label class="btn ghost" for="recuperar">Abrir un recuerdo guardado</label><input type="file" id="recuperar" class="oculto" accept=".html,text/html"></p><p class="center no-print"><button class="btn ghost" id="reset">Borrar todo y empezar de nuevo</button></p>`,
      onShow: renderPact
    }
  ];

  const REALMS = [
    ['💞', 'Nosotros', 'Tiempo de calidad, citas, comunicación, detalles.'],
    ['💰', 'El tesoro', 'Finanzas, ahorro, metas de dinero en pareja.'],
    ['🌿', 'Bienestar', 'Salud, ejercicio, descanso, paz mental.'],
    ['🚀', 'Sueños propios', 'Carrera, estudio, proyectos de cada uno.'],
    ['🏡', 'Hogar y tribu', 'Familia, amigos, casa, mascotas.']
  ];

  const SEASONS = [
    { icon: '🌱', months: 'Enero – Marzo', name: 'La aventura del comienzo', ideas: ['Volver a Entrerríos en la burrita', 'Paseo a Guatapé y subir La Piedra', 'Picnic en Parque Arví', 'Clase de cocina juntos'] },
    { icon: '🌧️', months: 'Abril – Junio', name: 'La aventura de la lluvia', ideas: ['Clase de baile juntos', 'Fin de semana en Jardín, Antioquia', 'Maratón de películas con fuerte', 'Taller de cerámica'] },
    { icon: '🌸', months: 'Julio – Septiembre', name: 'La aventura de las flores', ideas: ['Desfile de Silleteros en la Feria de las Flores', 'Viaje a la playa', 'Concierto juntos'] },
    { icon: '✨', months: 'Octubre – Diciembre', name: 'La aventura de las luces', ideas: ['Nuestra 2ª reunión de diciembre', 'Atardecer en Santa Fe de Antioquia', 'Ver alumbrados en un pueblo'] }
  ];

  // ---------- Misiones: doce estrellas repartidas por el cuento ----------
  const llenos = ks => ks.filter(k => String(S.f[k] || '').trim()).length;
  const PRE = ['momento', 'aprendi', 'necesito', 'gracias'].flatMap(k => ['pre.' + k + '.el', 'pre.' + k + '.ella']);
  const PACTOS = [1, 2, 3].flatMap(n => ['pacto.el.' + n, 'pacto.ella.' + n]);
  const MISIONES = [
    { id: 'carta', p: 'invitacion', i: 'carta', t: 'Abrir la carta sellada', v: () => +!!S.f.abierta },
    { id: 'vuelo', p: 'primer-libro', i: 'flor', t: CON3D ? 'Llevar los pétalos por el valle' : 'Volver a mirar el primer libro', v: () => +!!(S.f['juego.vuelo'] || !CON3D && S.f.album) },
    { id: 'pre', p: 'prelectura', i: 'pluma', t: 'Responder las cuatro preguntas', v: () => llenos(PRE), n: 8 },
    { id: 'velita', p: 'velita', i: 'vela', t: 'Prender la velita', v: () => +!!S.f.velita },
    { id: 'sueno', p: 'suenos', i: 'destello', t: 'Poner un sueño en el mapa', v: () => S.dreams.length },
    { id: 'farol', p: 'frascos', i: 'farol', t: 'Soltar un farolillo al agua', v: () => S.brillo.length },
    { id: 'reinos', p: 'reinos', i: 'corona', t: 'Visitar los cinco reinos y darles sus estrellas', v: () => [0, 1, 2, 3, 4].filter(i => S.f['rate.' + i]).length, n: 5 },
    { id: 'pactos', p: 'pactos', i: 'pergamino', t: 'Escribir los pactos de los dos', v: () => llenos(PACTOS), n: 6 },
    { id: 'burrita', p: 'aventuras', i: 'corazon', t: CON3D ? `Llevar la burrita hasta ${C.moto?.destino || 'la finca'}` : 'Planear una aventura', v: () => +!!(CON3D ? S.f['juego.burrita'] !== undefined : llenos([0, 1, 2, 3].map(i => 'plan.' + i + '.que'))) },
    { id: 'foto', p: 'album', i: 'foto', t: 'Tomarse una foto juntos', v: () => fotos.filter(f => !delPaseo(f)).length },
    { id: 'capsula', p: 'capsula', i: 'reloj', t: 'Sellar las dos cartas de la cápsula', v: () => +!!S.cap.el + +!!S.cap.ella, n: 2 },
    { id: 'sello', p: 'epilogo', i: 'beso', t: 'Sellar el pacto con un beso', v: () => +!!S.f.sellado }
  ];
  S.m = S.m || {}; S.vistas = S.vistas || {};
  const cumple = m => S.m[m.id] || m.v() >= (m.n || 1);
  const ganadas = () => MISIONES.filter(m => S.m[m.id]).length;
  let relojM, cola = [], mostrando = false, listas = false;
  function pronto() { if (listas) { clearTimeout(relojM); relojM = setTimeout(revisar, 500); } }
  function revisar(callado) {
    if (callado !== true && ($('.juego, .cam, dialog[open], .modal:not([hidden])') || document.activeElement?.matches('textarea, input:not([type=checkbox])') && !turning)) return pendienteM();
    const nuevas = MISIONES.filter(m => !S.m[m.id] && cumple(m));
    if (!nuevas.length) return pintarEstrellas();
    nuevas.forEach(m => { S.m[m.id] = 1; }); if (!ENSAYO) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) { /* nada */ } }
    pintarEstrellas(); if (callado === true) return;
    cola.push(...nuevas); anunciar();
  }
  const pendienteM = () => { clearTimeout(relojM); relojM = setTimeout(revisar, 1400); };
  function pintarEstrellas() {
    const b = $('#estrellas'), n = ganadas(); b.innerHTML = Arte.dibujito('estrella') + `<b>${n}</b>`;
    b.setAttribute('aria-label', `Diario de misiones: ${n} de ${MISIONES.length} estrellas`);
  }
  function anunciar() {
    if (mostrando || !cola.length) return; mostrando = true;
    const m = cola.shift(), n = ganadas(), todas = n === MISIONES.length && !cola.length, d = document.createElement('button');
    d.className = 'logro'; d.innerHTML = `<span class="lo-i">${Arte.dibujito(m.i)}</span><span><b>${todas ? '¡Las doce estrellas!' : 'Misión cumplida'}</b><small>${esc(m.t)}</small></span><span class="lo-e">${Arte.dibujito('estrella')}</span>`;
    d.onclick = () => { fin(); diario(); }; $('#avisos').append(d); Sound.acorde();
    if (!reduce) setTimeout(() => {                                   // la estrella vuela hasta el contador
      const a = d.querySelector('.lo-e')?.getBoundingClientRect(), z = $('#estrellas').getBoundingClientRect(); if (!a || !a.width) return;
      const e = document.createElement('span'); e.className = 'particle'; e.innerHTML = Arte.dibujito('estrella'); e.style.cssText = `left:${a.left + a.width / 2}px;top:${a.top + a.height / 2}px;font-size:30px`; fx.append(e); d.querySelector('.lo-e').style.opacity = 0;
      const X = z.left + z.width / 2 - a.left - a.width / 2, Y = z.top + z.height / 2 - a.top - a.height / 2;
      e.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${X * .3}px), calc(-50% + ${Y * .35 - 40}px)) scale(1.5) rotate(140deg)`, offset: .45 }, { transform: `translate(calc(-50% + ${X}px), calc(-50% + ${Y}px)) scale(.6) rotate(360deg)` }], { duration: 950, easing: 'cubic-bezier(.4,0,.5,1)' }).onfinish = () => { e.remove(); const b = $('#estrellas'); b.classList.remove('late'); void b.offsetWidth; b.classList.add('late'); };
    }, 1100);
    if (todas) setTimeout(() => sparkle(innerWidth / 2, innerHeight / 3, ['⭐', '✨', '💗'], 46), 500);
    let ido = false; const fin = () => { if (ido) return; ido = true; d.classList.add('sale'); setTimeout(() => { d.remove(); mostrando = false; anunciar(); }, 350); };
    setTimeout(fin, todas ? 5200 : 3400);
  }
  // El diario: las doce estrellas forman un corazón que se va encendiendo
  function diario() {
    const d = ventana('Diario de misiones', 'diario'), n = ganadas(), T = MISIONES.length;
    const pt = [0, .75, 1.25, 1.75, 2.15, 2.5, Math.PI, -2.5, -2.15, -1.75, -1.25, -.75].map(a => { return [150 + 5.6 * 16 * Math.sin(a) ** 3, 74 - 4.7 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
    d.innerHTML = `<h2>Nuestras misiones</h2><button class="redondo cierra" aria-label="Cerrar">${trazo('cerrar')}</button>
      <figure class="escenario di-cielo"><svg viewBox="0 0 300 168" role="img" aria-label="${n} de ${T} estrellas encendidas"><g stroke="#f5c96a" stroke-width="1.3" stroke-dasharray="2 5" stroke-linecap="round">${pt.map((p, i) => { const q = pt[(i + 1) % T], on = S.m[MISIONES[i].id] && S.m[MISIONES[(i + 1) % T].id]; return `<path d="M${p.join(' ')}L${q.join(' ')}" stroke-opacity="${on ? .95 : .22}"/>`; }).join('')}</g>
        ${pt.map(([x, y], i) => `<path class="${S.m[MISIONES[i].id] ? 'on' : ''}" style="--d:${i * .07}s" transform="translate(${x} ${y}) scale(${S.m[MISIONES[i].id] ? .95 : .55})" d="M0-13 3.8-4.3 13-3.6 6 2.6 8.1 11.6 0 6.7-8.1 11.6-6 2.6-13-3.6-3.8-4.3Z"/>`).join('')}
        <text x="150" y="84" text-anchor="middle">${n} de ${T}</text></svg></figure>
      <p class="di-frase">${n === T ? 'Todas encendidas. Este corazón ya es de los dos.' : n ? 'Cada misión enciende una estrella. Juntas forman algo.' : 'Cada misión del cuento enciende una estrella.'}</p>
      <ul>${MISIONES.map((m, i) => { const ok = S.m[m.id], v = Math.min(m.v(), m.n || 1); return `<li class="${ok ? 'ok' : ''}"><button data-m="${m.p}"><span class="di-i">${Arte.dibujito(m.i)}</span><span>${esc(m.t)}${!ok && m.n && v ? ` <small>${v} de ${m.n}</small>` : ''}</span><span class="di-e">${Arte.dibujito('estrella')}</span></button></li>`; }).join('')}</ul>`;
    $('.cierra', d).onclick = () => d.close();
    $$('[data-m]', d).forEach(b => { b.onclick = () => { d.close(); go(pages.findIndex(p => p.id === b.dataset.m)); }; });
    d.showModal(); $('.cierra', d).focus();
  }

  // La primera vez que llegan a un capítulo, su nombre aparece grande (no estorba: el dedo pasa derecho)
  function presentar(i) {
    const p = pages[i]; if (!i || S.vistas[p.id]) return;
    S.vistas[p.id] = 1; if (!ENSAYO) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) { /* nada */ } }
    if (reduce) return;
    $('.titular')?.remove(); const t = document.createElement('div'), m = MISIONES.find(x => x.p === p.id && !S.m[x.id]);
    t.className = 'titular no-print'; t.setAttribute('aria-hidden', 'true');
    t.innerHTML = `<div><span>${$('.chapter', els[i])?.innerHTML || ''}</span><b>${$('h2', els[i])?.innerHTML || ''}</b><i></i>${m ? `<small>${Arte.dibujito('estrella')}${esc(m.t)}</small>` : ''}</div>`;
    book.append(t); t.addEventListener('animationend', e => { if (e.target === t) t.remove(); }); setTimeout(() => t.remove(), 3600);
  }

  // ---------- Los juegos ----------
  const textoPaseo = () => { const n = +S.f['juego.paseo'] || 0; return !n ? 'Salir a tomar fotos' : n < 31 ? 'Seguir el paseo' : 'Volver a pasear'; };
  const delPaseo = f => f.reto.startsWith('paseo:');
  let colaPaseo = Promise.resolve();
  // Las fotos del paseo se pegan en el álbum apenas salen; si se repite el paseo, la nueva reemplaza a la vieja
  function pegarDelPaseo({ id, nota, blob }) {
    colaPaseo = colaPaseo.then(async () => {
      await fotosListas; const reto = 'paseo:' + id, vieja = fotos.find(f => f.reto === reto), f = await Fotos.agregar(blob, reto);
      f.nota = vieja && vieja.nota.trim() ? vieja.nota : nota; await Fotos.guardar(f); fotos.push(f);
      if (vieja) { fotos = fotos.filter(x => x !== vieja); await Fotos.borrar(vieja.id).catch(() => {}); }
      renderAlbum();
    }).catch(() => {});
  }
  function jugar(cual) {
    if (cual === 'paseo') Paseo.abrir({
      cfg: C, hechos: +S.f['juego.paseo'] || 0, alFoto: pegarDelPaseo, alCamara: () => tomarFoto(C.retos[0].texto), alAlbum: () => $('#album h4')?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' }),
      alSello: m => { S.f['juego.paseo'] = m; S.f['juego.paseo.sellos'] = m | S.f['juego.paseo.sellos']; save(); const b = $('[data-jugar="paseo"] span'); if (b) b.textContent = textoPaseo(); renderAlbum(); }
    });
    const listo = (k, v, texto) => { S.f['juego.' + k] = v; save(); const b = $(`[data-jugar="${k}"] span`); if (b) b.textContent = texto; };
    if (cual === 'vuelo') Juegos.vuelo({ recuerdos: C.primerLibro.recuerdos, final: C.primerLibro.final, flor: C.ella.flowerColor, nombre: N2, alTerminar: n => listo('vuelo', Math.max(n || 1, S.f['juego.vuelo'] || 0), 'Volar otra vez') });
    if (cual === 'burrita') Juegos.burrita({ cfg: C, alTerminar: n => listo('burrita', Math.max(n, S.f['juego.burrita'] || 0), 'Otra vuelta') });
  }

  // ---------- Construcción ----------
  const book = $('#book');
  book.innerHTML = pages.map((p, i) => `<section class="page ${p.cls || ''}" data-i="${i}" aria-label="Página ${i + 1}"><div class="page-content">${p.html()}</div><div class="shade"></div></section>`).join('');
  const els = $$('.page', book);
  let cielo = null;
  $("#mesa").innerHTML = Escenas.adornos;
  const escritorio = C.primerLibro ? Escenas.escritorio($('#escritorio'), {
    recuerdos: C.primerLibro.recuerdos, vineta: i => Arte.recuerdo(i), final: C.primerLibro.final,
    cierre: `Y ahora, ${N2}… viene la parte que todavía no está escrita.`, nombre: N1
  }) : null;
  const isla = CON3D ? Juegos.isla($('#isla'), {
    sitios: REALMS.map(r => r[1]), nivel: i => +S.f['rate.' + i] || 0,
    ropa: () => JSON.stringify(S.estilo || {}), pareja: () => Characters.couple(C, { heart: false }),
    alLlegar(i) {
      $$('.realm').forEach((x, k) => x.classList.toggle('elegido', k === i));
      const x = $$('.realm')[i]; setTimeout(() => x.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'nearest' }), 120);
      $$('textarea', x).forEach(crecer);
    }
  }) : null;
  const estanque = Escenas.estanque($('#estanque'), { textos: () => S.brillo, titulo: 'Lo que brilló' });
  const dots = $('#dots');
  dots.innerHTML = pages.map((_, i) => `<button aria-label="Ir a la página ${i + 1}" data-go="${i}"></button>`).join('');

  // ---------- Pasar páginas como en un libro de verdad ----------
  let started = false;
  let cur = ENSAYO ? 0 : Math.max(0, Math.min(+localStorage.getItem(KEY + ':p') || 0, pages.length - 1));
  let turning = null;     // giro de hoja en curso
  let suppressClick = false;

  function setPage(i) {
    started = true;
    cur = i;
    $('#indice').innerHTML = trazo('libro') + (i + 1) + ' de ' + pages.length;
    $('#indice').setAttribute('aria-label', 'Índice del cuento, página ' + (i+1) + ' de ' + pages.length);
    els.forEach((el, k) => {
      el.inert = k !== i;
      el.classList.toggle('active', k === i);
      el.classList.toggle('past', k < i);
      el.classList.toggle('future', k > i);
      el.style.transform = ''; el.style.transition = ''; el.style.zIndex = ''; el.style.opacity = '';
      el.style.setProperty('--shade', 0);
    });
    $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === i));
    $('#prev').disabled = i === 0;
    $('#next').disabled = i === pages.length - 1;
    if (!ENSAYO) { try { localStorage.setItem(KEY + ':p', i); } catch (_) { /* nada */ } }
    if (pages[i].onShow) pages[i].onShow();
    $$('textarea', els[i]).forEach(crecer);
    actualizarPista(); presentar(i);
  }

  // Hacia adelante la hoja actual gira sobre el lomo hacia la izquierda;
  // hacia atrás, la hoja anterior vuelve desde la izquierda.
  function beginTurn(target) {
    const dir = target > cur ? 1 : -1;
    if (pages[target].onShow) pages[target].onShow();   // que la hoja ya venga con su contenido
    const top = dir === 1 ? els[cur] : els[target];
    const under = dir === 1 ? els[target] : els[cur];
    (dir === 1 ? under : top).querySelector('.page-content').scrollTop = 0;
    els.forEach(el => { if (el !== top && el !== under) el.style.opacity = '0'; });
    under.style.transition = 'none'; under.style.transform = 'none'; under.style.opacity = '1'; under.style.zIndex = '1';
    top.style.transition = 'none'; top.style.opacity = '1'; top.style.zIndex = '3';
    turning = { dir, target, top, under, p: 0 };
    renderTurn(0);
    Sound.page();
  }

  function renderTurn(p) {
    const t = turning;
    t.p = p;
    const deg = t.dir === 1 ? -180 * p : -180 * (1 - p);
    t.top.style.transform = `rotateY(${deg}deg)`;
    const lift = Math.sin(Math.min(1, Math.abs(deg) / 180) * Math.PI);
    t.top.style.setProperty('--shade', (lift * 0.45).toFixed(3));
    t.under.style.setProperty('--shade', ((t.dir === 1 ? 1 - p : p) * 0.35).toFixed(3));
  }

  function finishTurn(complete, ms = 450) {
    const t = turning;
    t.top.style.transition = `transform ${ms}ms cubic-bezier(.3,.7,.4,1)`;
    renderTurn(complete ? 1 : 0);
    setTimeout(() => {
      turning = null;
      setPage(complete ? t.target : cur);
      if (complete && t.dir === 1) sparkle(window.innerWidth / 2, window.innerHeight / 2, ['✨', '⭐'], 8);
    }, ms + 20);
  }

  function go(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    if (!started) { setPage(i); return; }
    if (i === cur || turning) return;
    beginTurn(i);
    void turning.top.offsetWidth;
    finishTurn(true, 850);
  }

  $('#prev').onclick = () => go(cur - 1);
  $('#next').onclick = () => go(cur + 1);
  document.addEventListener('keydown', e => {
    if ($('dialog[open]')) return;
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || $('.modal:not([hidden]), .cam, .juego')) return;
    if (e.key === 'ArrowRight') go(cur + 1);
    if (e.key === 'ArrowLeft') go(cur - 1);
  });

  // Arrastrar con el dedo (o el mouse) desde cualquier parte del libro
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (turning || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const el = e.target;
    if (el.closest('input,textarea,select,button,label,summary,.libreta,.est-lienzo,.mu-lienzo,.lacre-mano,.farol-papel')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), active: false };
  });
  window.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.active) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }   // es scroll vertical
      const target = cur + (dx < 0 ? 1 : -1);
      if (target < 0 || target >= pages.length) { drag = null; return; }
      drag.active = true;
      try { book.setPointerCapture(e.pointerId); } catch (_) { /* nada */ }
      beginTurn(target);
    }
    e.preventDefault();
    const w = book.clientWidth * 0.9;
    const p = Math.max(0, Math.min(1, (turning.dir === 1 ? -dx : dx) / w));
    drag.lastX = e.clientX;
    renderTurn(p);
  }, { passive: false });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.active || !turning) return;
    suppressClick = true;
    setTimeout(() => { suppressClick = false; }, 80);
    const dt = Math.max(1, performance.now() - d.t);
    const v = ((d.lastX ?? d.x) - d.x) / dt;          // px por ms
    const fling = turning.dir === 1 ? v < -0.45 : v > 0.45;
    finishTurn(turning.p > 0.33 || fling);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  document.addEventListener('click', e => {
    if (suppressClick) { e.stopPropagation(); e.preventDefault(); suppressClick = false; }
  }, true);

  // ---------- Interacciones ----------
  // Mientras alguien escribe, su muñequito sonríe, da un saltico y suelta detallitos
  const DETALLES = ['💗', '⭐', '🌹', '✨'];
  let turno = 0;
  function alegrar(campo) {
    const muneco = campo.closest('.scroll, .carta, .duo > div')?.querySelector('.who .single');
    if (!muneco) return;
    muneco.classList.add('feliz');
    clearTimeout(muneco._calma);
    muneco._calma = setTimeout(() => muneco.classList.remove('feliz'), 1600);
    if (reduce || Date.now() - (muneco._salto || 0) < 2400) return;      // un saltico cada tanto, no en cada letra
    muneco._salto = Date.now();
    muneco.classList.add('salta', 'ojitos');
    setTimeout(() => muneco.classList.remove('ojitos'), 1200);           // cierra los ojitos y los vuelve a abrir
    setTimeout(() => muneco.classList.remove('salta'), 700);
    const m = muneco.getBoundingClientRect(), w = muneco.parentNode.getBoundingClientRect();
    for (const lado of [-1, 1]) {
      const d = document.createElement('span');
      d.className = 'detallito'; d.setAttribute('aria-hidden', 'true');
      d.textContent = DETALLES[turno++ % DETALLES.length];
      d.style.left = m.left - w.left + m.width * (.5 + lado * .4) + 'px';
      d.style.top = m.top - w.top + 8 + 'px';
      d.style.setProperty('--x', lado * 12 + 'px');
      d.style.animationDelay = lado > 0 ? '.18s' : '0s';
      muneco.parentNode.append(d);
      setTimeout(() => d.remove(), 2000);
    }
  }
  document.addEventListener('input', e => {
    const papel = e.target;
    if (papel.matches('.page textarea, .page input[type=text], .page input:not([type])') && !e.isComposing && e.inputType) {
      const borrar = e.inputType.startsWith('delete');
      if (borrar || e.inputType.startsWith('insert')) {
        Sound.escribir(borrar);
        clearTimeout(papel.secado);
        papel.classList.toggle('fresca', !borrar && !!papel.value);
        papel.secado = setTimeout(() => papel.classList.remove('fresca'), 230);
      }
    }
    if (e.target.matches('[data-k]') && e.target.value && !/^delete/.test(e.inputType || '')) alegrar(e.target);
    const t = e.target;
    if (t.tagName === 'TEXTAREA') crecer(t);
    if (t.dataset.nota) {
      const f = fotos.find(x => x.id === t.dataset.nota);
      if (f) { f.nota = t.value; clearTimeout(espera[f.id]); espera[f.id] = setTimeout(() => guardarNota(f), 500); }
    } else if (t.dataset.k) {
      S.f[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value;
      save();
    } else if (t.dataset.dreamId) {
      const d = S.dreams.find(x => x.id === t.dataset.dreamId);
      if (d) { d[t.dataset.field] = t.value; save(); }
    }
  });

  // Los cuadros de texto crecen con lo que se escribe
  function crecer(t) {
    t.style.height = 'auto';
    if (t.scrollHeight) t.style.height = Math.max(t.scrollHeight, t.rows * 34) + 'px';
  }

  document.addEventListener('click', e => {
    const t = e.target.closest('button, [data-go], #envelope, .token');
    if (!t || t.closest('.modal, .cam, .juego, dialog')) return;

    if (t.dataset.jugar) return jugar(t.dataset.jugar);
    if (t.id === 'verReinos') {
      const uno = $('#reinos').classList.toggle('uno'); t.textContent = uno ? 'Ver los cinco juntos' : 'Volver a uno por uno';
      $$('.realm textarea').forEach(crecer); return;
    }

    if ('vestir' in t.dataset) return abrirVestidor();
    if (t.id === 'tomar') return tomarFoto('');
    if (t.dataset.reto) return tomarFoto(C.retos[+t.dataset.reto].texto);
    if (t.dataset.ver) return verFoto(t.dataset.ver);
    if (t.dataset.delFoto) return quitarFoto(t.dataset.delFoto);
    if (t.id === 'collage') return hacerCollage(t);
    if (t.id === 'respaldar') return respaldar(t);
    if (t.dataset.sellar) return sellarCarta(t);
    if (t.dataset.reabrir) return reabrirCarta(t.dataset.reabrir);
    if (t.dataset.leer) { t.hidden = true; t.nextElementSibling.hidden = false; Sound.gift(); return; }
    if (t.dataset.okDream) {
      const d = S.dreams.find(x => x.id === t.dataset.okDream);
      d.ok = !d.ok; save(); renderDreams(d.id);
      if (d.ok) { Sound.seal(); sparkle(innerWidth / 2, innerHeight / 3, ['🌟', '✨', '⭐', '🎉'], 50); }
      return;
    }

    if (t.dataset.go !== undefined) return go(+t.dataset.go);

    if (t.id === 'envelope') return openLetter();
    if (t.id === 'acepto') {
      S.f.acepto = true; save(); Sound.chime();
      t.textContent = '¡Aceptado! 💖';
      const r = t.getBoundingClientRect();
      sparkle(r.left + r.width / 2, r.top, ['💖', '💕', '💗', '✨', '🌹'], 40);
      return;
    }

    if (t.id === 'gift') {
      S.f.regalo = true; save();
      $('#giftWrap').hidden = true;
      $('#giftMsg').hidden = false;
      Sound.gift();
      const r = t.getBoundingClientRect();
      sparkle(r.left + r.width / 2, r.top, ['🌹', '💝', '✨', '💕'], 30);
      return;
    }
    if (t.id === 'candle') return lightCandle(t);

    if (t.dataset.dream) return addDream(t.dataset.dream);
    if (t.id === 'dreamAdd') {
      const inp = $('#dreamIn');
      if (inp.value.trim()) { addDream(inp.value.trim()); inp.value = ''; }
      return;
    }
    if (t.dataset.delDream) {
      e.preventDefault();
      S.dreams = S.dreams.filter(d => d.id !== t.dataset.delDream); save(); renderDreams();
      return;
    }

    if (t.dataset.jar) return addToJar(t.dataset.jar);
    if (t.dataset.delNote) {
      const [jar, idx] = t.dataset.delNote.split(':');
      S[jar].splice(+idx, 1); save(); renderJars();
      return;
    }

    if (t.parentElement && t.parentElement.dataset.rate !== undefined) {
      const i = t.parentElement.dataset.rate, v = +t.dataset.v;
      S.f['rate.' + i] = v; save(); if (isla) isla.niveles();
      $$('button', t.parentElement).forEach(b => { b.classList.toggle('on', +b.dataset.v <= v); b.setAttribute('aria-pressed', +b.dataset.v === v); });
      const r = t.getBoundingClientRect();
      sparkle(r.left, r.top, ['⭐'], 4 + v); Sound.soft();
      return;
    }

    if (t.dataset.fill) {
      const ta = $(`[data-k="${t.dataset.fill}"]`);
      ta.value = t.dataset.v; S.f[t.dataset.fill] = t.dataset.v; save();
      return;
    }

    if (t.id === 'sellar') {
      if (S.f.sellado) return;
      S.f.sellado = true; save(); Sound.seal();
      const sec = C.velada.find(m => m.revela), el = $('.moment.secreto');
      if (sec && el) { el.innerHTML = momento(sec); el.classList.add('abierto'); }
      setTimeout(() => { const z = $('.lacre-zona'); if (z) z.hidden = true; }, 600);
      if (cielo) cielo.llenar();
      $('#wax').classList.add('on');
      $('.pact')?.classList.add('firmado');
      t.textContent = 'Sellado con amor 💛';
      const final = $('#desenlace');
      final.hidden = false;
      setTimeout(() => { if (final.closest('.active')) final.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' }); }, reduce ? 0 : 650);
      sparkle(innerWidth / 2, innerHeight / 3, ['✨','💗'], 14);
      return;
    }
    if (t.id === 'imprimir') return window.print();
    if (t.id === 'reset') {
      preguntar('¿Borrar todo lo escrito, las fotos y las cartas de la cápsula, y empezar de nuevo? No se puede deshacer.', 'Borrar todo', 'Mejor no').then(si => {
        if (!si) return;
        if (ENSAYO) { location.reload(); return; }
        localStorage.removeItem(KEY); localStorage.removeItem(KEY + ':p');
        Fotos.vaciar().catch(() => {}).then(() => location.reload());
      });
      return;
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    if (e.target.id === 'dreamIn') $('#dreamAdd').click();
    if (e.target.id === 'inBrillo') $('[data-jar="brillo"]').click();
    if (e.target.id === 'inNubes') $('[data-jar="nubes"]').click();
    if (e.target.id === 'envelope') openLetter();
  });

  function lightCandle(c) {
    if (c.classList.contains('lit')) return;
    c.classList.add('lit');
    c.closest('.page').classList.add('lit');
    S.f.velita = true; S.f.regalo = true; save();
    $('#giftWrap').hidden = true;
    $('#giftMsg').hidden = true;
    Sound.candle();
    const r = c.getBoundingClientRect();
    setTimeout(() => sparkle(r.left + r.width / 2, r.top + 30, ['✨', '⭐', '🌟', '💛'], 26), 400);
    setTimeout(() => { const w = $('#wishBox'); w.hidden = false; w.classList.add('fade-in'); }, 1400);
  }

  function openLetter() {
    const env = $('#envelope');
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    $('#envhint').hidden = true;
    S.f.abierta = true; S.fecha = hoy(); save(); Sound.carta();
    $$('[data-fecha]').forEach(x => { x.textContent = fechaBonita(); });
    const r = env.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height / 2, ['💌', '✨', '💗'], 24);
    setTimeout(() => $('#letter').classList.add('show'), 500);
  }

  // ---------- Sueños ----------
  function addDream(t) {
    S.dreams.push({ id: uid(), t, fin: '', mitad: '', paso: '' }); Sound.chime();
    save(); renderDreams(true);
  }
  // Cada sueño es una estrella de nuestra constelación; al cumplirse, se enciende
  function constelacion() {
    const n = S.dreams.length, W = 600, pts = S.dreams.map((d, i) => [n === 1 ? W / 2 : 50 + i * (W - 100) / (n - 1), 45 + Math.sin(i * 2.1 + 1) * 20]);
    const ok = S.dreams.filter(d => d.ok).length;
    return `<figure class="conste"><svg viewBox="0 0 ${W} 90" role="img" aria-label="${ok} de ${n} sueños cumplidos">
      <polyline points="${pts.map(p => p.join()).join(' ')}" fill="none" stroke="#f5c96a" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="3 6"/>
      ${pts.map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${S.dreams[i].ok ? 1.25 : .8})" class="${S.dreams[i].ok ? 'on' : ''}" d="M0 -13 L3.6 -4.2 L13 -3.6 L5.8 2.4 L8.1 11.6 L0 6.5 L-8.1 11.6 L-5.8 2.4 L-13 -3.6 L-3.6 -4.2Z"/>`).join('')}
    </svg><figcaption>${ok ? `${ok} de ${n} ${n === 1 ? 'sueño cumplido' : 'sueños cumplidos'} 🌟` : 'Nuestra constelación: cada sueño cumplido enciende su estrella'}</figcaption></figure>`;
  }
  function renderDreams(openLast) {
    const box = $('#dreams');
    if (!S.dreams.length) { box.innerHTML = `<p class="tip">Aún no hay sueños en el mapa. Escriban el primero o toquen una idea ☝️</p>`; return; }
    box.innerHTML = constelacion() + S.dreams.map((d, i) => `
      <details class="dream${d.ok ? ' ok' : ''}" ${openLast === d.id || (openLast === true && i === S.dreams.length - 1) ? 'open' : ''}>
        <summary><span>${d.ok ? '🌟' : '✨'} ${esc(d.t)}</span><button class="x" data-del-dream="${d.id}" aria-label="Quitar sueño">${trazo('cerrar')}</button></summary>
        <div class="steps">
          <div class="step"><i class="paso-i">${Arte.dibujito('bandera')}</i><label>En diciembre de 2027 lo logramos cuando…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="fin">${esc(d.fin)}</textarea></div>
          <div class="step"><i class="paso-i">${Arte.dibujito('luna')}</i><label>En junio, a mitad de camino, vamos por…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="mitad">${esc(d.mitad)}</textarea></div>
          <div class="step"><i class="paso-i">${Arte.dibujito('brote')}</i><label>En enero, el primer pasito es…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="paso">${esc(d.paso)}</textarea></div>
        </div>
        <p class="center" style="margin:10px 0 0"><button class="chip" data-ok-dream="${d.id}">${d.ok ? 'Todavía no, apagar la estrella' : '¡Lo cumplimos! Encender su estrella 🌟'}</button></p>
      </details>`).join('');
  }

  // ---------- Frascos ----------
  function addToJar(jar) {
    const inp = jar === 'brillo' ? $('#inBrillo') : $('#inNubes');
    const v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    S[jar].push(v); inp.value = ''; save(); renderJars(jar); Sound.soft();
  }
  function renderJars(fresh) {
    if (estanque) estanque.actualizar(S.brillo, fresh === 'brillo');
    $('#notesBrillo').innerHTML = S.brillo.map((t, i) => `<li><span>🏮 ${esc(t)}</span><button data-del-note="brillo:${i}" aria-label="Quitar">${trazo('cerrar')}</button></li>`).join('');
    [['nubes', '#jarNubes', '#notesNubes', ['☁️', '🌥️', '☁️']]].forEach(([k, jarSel, listSel, icons]) => {
      const jar = $(jarSel);
      jar.innerHTML = S[k].map((t, i) => {
        const f = Math.floor(i / 3) % 4, x = 14 + (i % 3) * 52 + (f % 2) * 10, y = 142 - f * 33 - (i * 13) % 11;
        const anim = fresh === k && i === S[k].length - 1 ? '' : `animation:mecer ${5 + i % 3}s ${-i * 1.3}s ease-in-out infinite alternate;`;
        return `<span class="token" title="${esc(t)}" style="left:${x}px;top:${y}px;${anim}">${icons[i % 3]}</span>`;
      }).join('');
      $(listSel).innerHTML = S[k].map((t, i) => `<li><span>${esc(t)}</span><button data-del-note="${k}:${i}" aria-label="Quitar">${trazo('cerrar')}</button></li>`).join('');
    });
  }

  // ---------- Epílogo ----------
  function pactoHtml(paraArchivo) {
    const list = (arr, de = '') => {
      const a = arr.filter(x => x && String(x).trim());
      return a.length ? `<ul class="${de}">${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="empty">(página por escribir)</p>`;
    };
    const fmt = f => { if (!f) return ''; const d = new Date(f + 'T12:00:00'); return isNaN(d) ? f : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }); };
    return `
      <div class="pact">
        <p class="narr" style="margin-bottom:6px">Nosotros, <b>${esc(N1)}</b> y <b>${esc(N2)}</b>, en ${esc(fechaBonita())}, prometimos escribir juntos este capítulo:</p>
        <h3>🕯️ El deseo de nuestra velita</h3>${list([S.f.deseo])}
        <h3>✨ Nuestros sueños</h3>${list(S.dreams.map(d => d.t + (d.paso ? ` — primer paso: ${d.paso}` : '')))}
        <h3>👑 Los cinco reinos</h3>${list(REALMS.map((r, i) => { const e = +S.f['rate.' + i] || 0, x = S.f['reino.' + i]; return e || x ? `${r[0]} ${r[1]}${e ? ' ' + '★'.repeat(e) + '☆'.repeat(5 - e) : ''}${x ? ': ' + x : ''}` : ''; }))}
        <h3>📜 Pactos de ${esc(N1)}</h3>${list([1, 2, 3].map(n => S.f[`pacto.el.${n}`]), 'de-el')}
        <h3>📜 Pactos de ${esc(N2)}</h3>${list([1, 2, 3].map(n => S.f[`pacto.ella.${n}`]), 'de-ella')}
        <h3>🗓️ Nuestras cuatro aventuras</h3>${list(SEASONS.map((s, i) => S.f[`plan.${i}.que`] ? `${s.icon} ${fmt(S.f[`plan.${i}.fecha`]) || s.months}: ${S.f[`plan.${i}.que`]}` : ''))}
        <h3>⭐ De 2026 nos llevamos</h3>${list(S.brillo)}
        ${S.cap.el || S.cap.ella ? `<h3>💌 La cápsula del tiempo</h3>${list([['el', N1, N2], ['ella', N2, N1]].map(([k, a, b]) => S.cap[k] ? `Carta de ${a} para ${b}: sellada hasta ${fechaCapsula()}` : ''))}` : ''}
        ${fotos.length && !paraArchivo ? `<h3>📸 Lo que vivimos juntos</h3><div class="mini">${fotos.map(f => `<figure><img src="${Fotos.url(f)}" alt="" draggable="false"><figcaption>${esc(f.nota)}</figcaption></figure>`).join('')}</div>` : ''}
      </div>`;
  }
  // El último paso de la velada se queda con candado hasta que sellan el pacto
  function momento(m) {
    const v = m.revela && S.f.sellado ? m.revela : m;
    return `<span class="dot">${v.icono}</span><h3>${esc(v.titulo)}</h3><p>${esc(v.texto)}</p>` +
      (m.revela && !S.f.sellado ? '<p class="hint">Se abre cuando sellen el pacto, al final del libro.</p>' : '');
  }
  function renderPact() { $('#pact').innerHTML = pactoHtml(); }

  // ---------- El álbum ----------
  let fotos = [];
  const espera = {};
  const REAL = 'nuestro-cuento-2027', PRUEBA = 'nuestro-cuento-ensayo';
  let fotosReales = 0;
  const fotosListas = (async () => {
    if (ENSAYO) {
      fotosReales = (await Fotos.todas()).length;
      Fotos.usar(PRUEBA); await Fotos.vaciar();
    } else fotos = await Fotos.todas();
  })().catch(() => {});

  const giro = id => ((parseInt(id.slice(-3), 36) % 50) / 10 - 2.5).toFixed(1);
  function renderAlbum(nueva) {
    const hechos = new Set(fotos.map(f => f.reto)), n = C.retos.filter(r => hechos.has(r.texto)).length, T = C.retos.length, paseo = +S.f['juego.paseo.sellos'] || 0, ultimo = nueva && fotos.find(f => f.id === nueva)?.reto;
    $('#retos').innerHTML = `<div class="tarjeta-t"><h4>Tarjeta de sellos</h4><span>${n} de ${T}</span></div>
      <div class="sellos">${C.retos.map((r, i) => { const si = hechos.has(r.texto); return `<button class="sello-r${si ? ' hecho' : ''}${si && r.texto === ultimo ? ' nuevo' : ''}" data-reto="${i}" style="--g:${[-9, 6, -4, 8, -7, 5][i % 6]}deg" aria-label="${esc(r.texto)}${si ? ', sello conseguido' : ''}"><i>${si ? Arte.retoSello(i) : Arte.reto(i)}</i>${esc(r.texto)}</button>`; }).join('')}</div>
      <p class="tarjeta-p">${n >= T ? '¡Tarjeta llena! El recuerdo para compartir ya sale con su marco dorado.' : 'Cada encargo es una foto de verdad. Con todos los sellos, el recuerdo para compartir estrena marco dorado.'}</p>
      ${PASEO && paseo ? `<div class="tarjeta-c"><span>Del paseo:</span>${Paseo.ENCARGOS.map((e, i) => `<i class="${paseo & 1 << i ? '' : 'no'}">${Arte.timbre(e.icono)}</i>`).join('')}</div>` : ''}`;
    const suyas = fotos.filter(f => !delPaseo(f)), dibujadas = fotos.filter(delPaseo); fotos = [...suyas, ...dibujadas];
    const pola = f => `
      <figure class="pola${delPaseo(f) ? ' paseo' : ''}${f.id === nueva ? ' nueva' : ''}" style="--r:${giro(f.id)}deg">
        <button class="p-img" data-ver="${esc(f.id)}" aria-label="Ver la foto en grande"><img src="${Fotos.url(f)}" width="${+f.w}" height="${+f.h}" alt="${esc(f.nota || !delPaseo(f) && f.reto || 'Foto de nuestra cita')}" draggable="false"></button>
        <textarea class="p-nota" rows="1" maxlength="140" data-nota="${esc(f.id)}" placeholder="Escribe una notica…" aria-label="Notica de la foto">${esc(f.nota)}</textarea>
        <button class="p-x" data-del-foto="${esc(f.id)}" aria-label="Quitar la foto">${Arte.icono("borrar")}</button>
      </figure>`;
    $('#album').innerHTML = (suyas.length ? suyas.map(pola).join('') : '<p class="vacio">Aquí van a quedar sus fotos… la primera siempre sale movida, y esa es la mejor 😄</p>')
      + (dibujadas.length ? `<h4>Del paseo de ${esc(N2)}</h4>` + dibujadas.map(pola).join('') : '');
    $('#collageWrap').hidden = !fotos.length;
    $$('#album textarea').forEach(crecer);
    if (nueva) { const el = $('#album .nueva'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  async function guardarNota(f) {
    delete espera[f.id];
    if (!fotos.includes(f)) return;
    try {
      await Fotos.guardar(f);
      if (ENSAYO || await Fotos.enDisco()) avisoGuardado();
      else avisar('La notica solo estará aquí hasta cerrar. Guarda una copia.', 6500);
    }
    catch { avisar('No se guardó la notica. Guarda una copia del cuento.', 6500); }
  }
  const guardarPendientes = () => Object.keys(espera).forEach(id => { clearTimeout(espera[id]); const f = fotos.find(x => x.id === id); if (f) guardarNota(f); });
  document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.nota) guardarPendientes(); });
  addEventListener('pagehide', guardarPendientes);

  async function sumarFotos(blobs, reto) {
    let ultima = null, fallas = 0;
    await fotosListas;
    for (const b of blobs) {
      try { const f = await Fotos.agregar(b, reto); fotos.push(f); ultima = f.id; } catch (_) { fallas++; }
    }
    if (ultima) { pronto(); renderAlbum(ultima); Sound.chime(); sparkle(innerWidth / 2, innerHeight / 2, ['📸', '💛', '✨'], 18); }
    if (fallas) decir(fallas === 1 ? 'Una foto no se pudo guardar. Puede que el dispositivo no tenga espacio o que el formato no sirva.' : `${fallas} fotos no se pudieron guardar. Puede que el dispositivo no tenga espacio o que el formato no sirva.`);
  }
  async function tomarFoto(reto) {
    const b = await Fotos.camara(reto || 'Una foto para el cuento');
    if (b) sumarFotos([b], reto);
  }
  async function quitarFoto(id) {
    if (!await preguntar('¿Quitar esta foto del álbum?', 'Quitarla', 'Dejarla')) return;
    clearTimeout(espera[id]); delete espera[id];
    fotos = fotos.filter(f => f.id !== id);
    await Fotos.borrar(id).catch(() => {});
    renderAlbum();
  }
  function verFoto(id) {
    let pos = fotos.findIndex(x => x.id === id), inicio;
    if (pos < 0) return;
    const visor = ventana('Foto en grande', 'visor');
    visor.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><div><button class="redondo" aria-label="Anterior">' + trazo('atras') + '</button><span aria-live="polite"></span><button class="redondo" aria-label="Siguiente">' + trazo('adelante') + '</button></div><button class="redondo cierra" aria-label="Cerrar">' + trazo('cerrar') + '</button>';
    const [prev, next, cerrar] = $$('button', visor);
    function mostrar(i) {
      if (!fotos[i]) return;
      pos = i;
      const f = fotos[i], img = $('img', visor);
      img.src = Fotos.url(f);
      img.alt = !delPaseo(f) && f.reto || f.nota || 'Foto de la cita';
      $('figcaption', visor).textContent = f.nota;
      $('span', visor).textContent = (i + 1) + ' de ' + fotos.length;
      prev.disabled = !i;
      next.disabled = i === fotos.length - 1;
    }
    prev.onclick = () => mostrar(pos - 1);
    next.onclick = () => mostrar(pos + 1);
    cerrar.onclick = () => visor.close();
    visor.onkeydown = e => {
      if (e.key === 'ArrowLeft') prev.click();
      if (e.key === 'ArrowRight') next.click();
    };
    visor.ontouchstart = e => { inicio = e.touches.length === 1 && e.touches[0]; };
    visor.ontouchend = e => {
      if (!inicio) return;
      const fin = e.changedTouches[0], dx = fin.clientX - inicio.clientX;
      if (Math.abs(dx) > Math.max(45, Math.abs(fin.clientY - inicio.clientY))) mostrar(pos + (dx < 0 ? 1 : -1));
      inicio = null;
    };
    mostrar(pos);
    visor.showModal();
  }
  async function ocupado(btn, texto, tarea) {
    const antes = [...btn.childNodes];
    btn.disabled = true; btn.textContent = texto;
    try { await tarea(); } catch (_) { decir('Algo no salió bien. Inténtenlo otra vez.'); }
    btn.disabled = false; btn.replaceChildren(...antes);
  }
  const hacerCollage = btn => ocupado(btn, 'Pegando las fotos… ✨', async () => {
    const suyas = fotos.filter(f => !delPaseo(f)), hechos = new Set(suyas.map(f => f.reto)), lleno = C.retos.every(r => hechos.has(r.texto));   // con fotos de verdad, del paseo solo va la de los dos
    const b = await Fotos.collage(suyas.length ? [...suyas, ...fotos.filter(f => f.reto === 'paseo:juntos')] : fotos, { titulo: C.titulo, fecha: fechaBonita(), firma: `${N1} y ${N2} 💛`, dibujo: Characters.couple(C), sellos: lleno ? C.retos.map((_, i) => Arte.retoSello(i)) : null });
    Recuerdo.entregar(new File([b], 'nuestro-album.jpg', { type: 'image/jpeg' }), { titulo: 'Nuestro álbum', texto: 'Listo para mandarlo por WhatsApp o guardarlo en las fotos.' });
  });
  $('#galeria').addEventListener('change', e => { const a = [...e.target.files]; e.target.value = ''; if (a.length) sumarFotos(a, ''); });

  // ---------- La cápsula del tiempo ----------
  const fechaCapsula = () => new Date(C.capsula + 'T12:00:00').toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
  function renderCap() {
    const abierta = hoy() >= C.capsula;
    $('#cap').innerHTML = `<div class="duo">${[['el', C.el, N2, 1], ['ella', C.ella, N1, -1]].map(([k, p, otro, d]) => {
      const c = S.cap[k];
      if (!c) return `<div class="carta">${whoTag(p, d, true)}${field('cap.' + k, `${k === 'el' ? 'Querida' : 'Querido'} ${otro} del futuro…`, 6)}
        <p class="center"><button class="btn small" data-sellar="${k}">Sellar mi carta 🔒</button></p></div>`;
      return `<div class="carta sellada"><div class="c-sello">${Arte.sello}</div><b>De ${esc(p.name)} para ${esc(otro)}</b>
        ${abierta ? `<button class="btn small gold" data-leer="${k}">Abrir la carta 💌</button><p class="c-texto de-${k}" hidden>${esc(c.t)}</p>`
          : `<small>Sellada. Se abre en ${esc(fechaCapsula())}.</small>${c.fecha === hoy() ? `<button class="btn ghost" data-reabrir="${k}">Soy ${esc(p.name)} y me faltó algo</button>` : ''}`}</div>`;
    }).join('')}</div>`;
    $$('#cap textarea').forEach(crecer);
  }
  function sellarCarta(btn) {
    const k = btn.dataset.sellar, t = (S.f['cap.' + k] || '').trim();
    if (!t) { $(`[data-k="cap.${k}"]`).focus(); return; }
    const r = btn.getBoundingClientRect();
    S.cap[k] = { t, fecha: hoy() }; delete S.f['cap.' + k]; save(); renderCap(); Sound.seal();
    sparkle(r.left + r.width / 2, r.top, ['💌', '🔒', '✨', '💛'], 26);
  }
  async function reabrirCarta(k) {
    if (!await preguntar(`¿De verdad eres ${k === 'el' ? N1 : N2}? Sin trampas…`, 'Sí, soy yo', 'Me pillaste')) return;
    S.f['cap.' + k] = S.cap[k].t; delete S.cap[k]; save(); renderCap();
  }

  // ---------- Guardar y recuperar el recuerdo completo ----------
  const respaldar = btn => ocupado(btn, 'Empacando el cuento… 💾', async () => {
    await fotosListas; guardarPendientes();
    const preguntas = [['pre.momento', 'El momento de 2026 que guardaríamos en un frasco'], ['pre.aprendi', 'Lo que aprendí de mí'], ['pre.necesito', 'Lo que necesito más de nosotros'], ['pre.gracias', 'Lo que te agradezco']];
    const pre = preguntas.map(([k, q]) => {
      const r = [[N1, S.f[k + '.el'], 'de-el'], [N2, S.f[k + '.ella'], 'de-ella']].filter(x => x[1] && x[1].trim());
      return r.length ? `<p class="q">${q}</p><ul>${r.map(([n, t, de]) => `<li class="${de}">${n}: ${esc(t)}</li>`).join('')}</ul>` : '';
    }).join('');
    const nubes = (S.nubes.length ? `<h3>☁️ Lo que se nubló</h3><ul>${S.nubes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '')
      + (S.f.aprendizaje ? `<h3>🌤️ Y de las nubes aprendimos</h3><ul><li>${esc(S.f.aprendizaje)}</li></ul>` : '');
    const html = await Recuerdo.crear(S, fotos, { titulo: C.titulo, nombres: `${N1} y ${N2}`, pareja: Characters.couple(C), cuerpo: pactoHtml(true) + nubes + (pre ? '<h2>Antes del viaje</h2>' + pre : '') });
    Recuerdo.entregar(new File([html], `nuestro-cuento-${hoy().slice(0, 7)}.html`, { type: 'text/html' }), { titulo: 'Nuestro recuerdo', texto: 'Un solo archivo con todo el cuento y las fotos. Guárdenlo en Archivos y mándenselo también por WhatsApp: así cada uno tiene su copia.' });
  });
  $('#recuperar').addEventListener('change', async e => {
    const a = e.target.files[0]; e.target.value = '';
    if (!a) return;
    if (ENSAYO) return decir('En el ensayo no se puede recuperar un recuerdo. Ábrelo en el libro de verdad.');
    let r;
    try { r = Recuerdo.leer(await a.text()); } catch (_) { return decir('Ese archivo no parece un recuerdo de este cuento.'); }
    if (!await preguntar('¿Reemplazar lo que hay en este libro por el recuerdo guardado?', 'Reemplazarlo', 'Dejarlo como está')) return;
    try {
      await Fotos.vaciar();
      for (const f of r.fotos) await Fotos.guardar(f);
      localStorage.setItem(KEY, JSON.stringify(r.S)); localStorage.setItem(KEY + ':p', 0);
      location.reload();
    } catch (_) { decir('No se pudo recuperar completo. Puede que falte espacio en el dispositivo.'); }
  });

  if (ENSAYO) {
    window.Ensayo = {
      cargar: () => fotosListas,
      usado() { const r = leerLibro(); return fotosReales > 0 || Object.values(r.f || {}).some(Boolean) || ['dreams', 'brillo', 'nubes'].some(k => (r[k] || []).length) || ['cap', 'estilo'].some(k => Object.keys(r[k] || {}).length > 0); },
      async limpiar() {
        localStorage.removeItem(KEY); localStorage.removeItem(KEY + ':p');
        Fotos.usar(REAL); await Fotos.vaciar().catch(() => {}); Fotos.usar(PRUEBA); fotosReales = 0;
      },
      portada() { localStorage.setItem(KEY + ':p', 0); }
    };
  }

  // Vuelve a dibujar a los dos, con la ropa de ahora, en todas las páginas
  function redibujar() {
    $$('.page .couple').forEach(x => { x.outerHTML = Characters.couple(C); });
    $$('.page .who .single').forEach(x => {
      const el = x.parentNode.classList.contains('de-el');
      x.outerHTML = Characters.single(el ? C.el : C.ella, el ? 1 : -1, x.classList.contains('cara'));
    });
    $$('.page .moto-scene').forEach(x => { x.outerHTML = Characters.motoScene(C); });
  }
  function celebrar(donde, quienes) {
    for (const q of quienes) {
      const g = donde.querySelector(q === 'el' ? '.sway-l' : '.sway-r');
      if (!g) continue;
      g.classList.add('feliz', 'ojitos', 'salta');
      setTimeout(() => g.classList.remove('ojitos', 'salta'), 1000);
      setTimeout(() => g.classList.remove('feliz'), 1600);
    }
  }
  function abrirVestidor() {
    const m = document.createElement('div'), volver = document.activeElement;
    const filas = q => ROPA.filter(r => r.k.startsWith(q + '.')).map(r => `<div class="prenda" role="group" aria-label="${r.n}"><b>${r.n}</b><div class="colores">${Object.entries(r.c).map(([n, v]) =>
      `<button class="color" data-ropa="${r.k}" data-c="${v}" style="--c:${v}" aria-label="${r.n}: ${n}" title="${n}"></button>`).join('')}</div></div>`).join('');
    m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Cambiar nuestro estilo');
    m.innerHTML = `<div class="modal-in vestidor"><h3>¿Cómo vamos vestidos en la cita?</h3><div class="espejo"></div>
      <div class="percheros"><section><h4 class="de-el">${esc(N1)}</h4>${filas('el')}</section><section><h4 class="de-ella">${esc(N2)}</h4>${filas('ella')}</section></div>
      <div class="modal-b"><button class="btn ghost" data-v="azar">${Arte.dibujito('dado')}Sorpréndenos</button><button class="btn ghost" data-v="antes">Como antes</button><button class="btn gold" data-v="listo">¡Listos! ✨</button></div></div>`;
    const espejo = m.querySelector('.espejo');
    const pintar = quienes => {
      vestir(); espejo.innerHTML = Characters.couple(C); celebrar(espejo, quienes);
      m.querySelectorAll('.color').forEach(b => b.setAttribute('aria-pressed', color(ROPA.find(r => r.k === b.dataset.ropa)) === b.dataset.c));
    };
    const cerrar = () => {
      document.removeEventListener('keydown', tecla); m.remove(); redibujar(); volver && volver.focus({ preventScroll: true });
      const p = $('.cover .couple'); if (!p) return;
      celebrar(p, ['el', 'ella']); Sound.chime();
      const r = p.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height / 3, ['✨', '💗', '🌸', '⭐'], 16);
    };
    const tecla = e => { if (e.key === 'Escape') cerrar(); };
    m.addEventListener('click', e => {
      const b = e.target.closest('button'), v = b && b.dataset.v;
      if (e.target === m || v === 'listo') return cerrar();
      if (!b) return;
      S.estilo = S.estilo || {};
      if (b.dataset.ropa) S.estilo[b.dataset.ropa] = b.dataset.c;
      else if (v === 'azar') {
        for (const r of ROPA) { const otros = Object.values(r.c).filter(c => c !== color(r)); S.estilo[r.k] = otros[Math.floor(Math.random() * otros.length)]; }
      } else if (v === 'antes') delete S.estilo;
      save(); Sound.soft(); pintar(b.dataset.ropa ? [b.dataset.ropa.split('.')[0]] : ['el', 'ella']);
    });
    document.addEventListener('keydown', tecla);
    pintar([]); document.body.append(m); m.querySelector('[data-v="listo"]').focus({ preventScroll: true });
  }

  // La pantalla no se apaga mientras leen (así la velita no se queda a oscuras)
  let luz = null;
  async function despierta() {
    if (luz || document.hidden || !navigator.wakeLock) return;
    try { luz = await navigator.wakeLock.request('screen'); luz.addEventListener('release', () => { luz = null; }); } catch (_) { luz = null; }
  }
  document.addEventListener('pointerup', despierta);
  document.addEventListener('visibilitychange', despierta);

  // ---------- Efectos ----------
  const fx = $('#fx');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sparkle(x, y, icons, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'particle';
      const ic = icons[i % icons.length], dib = Arte.deEmoji(ic);
      if (dib) s.innerHTML = dib; else s.textContent = ic;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.fontSize = 14 + Math.random() * 20 + 'px';
      fx.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 220;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 60}px) scale(1) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: .6 },
        { transform: `translate(${Math.cos(a) * d * 1.2}px, ${Math.sin(a) * d + 120}px) scale(.6)`, opacity: 0 }
      ], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => s.remove();
    }
  }

  // Todo lo que se toca responde igual: un anillo dorado, unas chispitas y una notica muy suave
  document.addEventListener('click', e => {
    const b = e.target.closest?.('button, .btn, .chip, summary, .checklist label, #envelope'); if (!b || b.disabled) return;
    if (!b.matches('#prev, #next, [data-go], .disparo, #sound') && Sound.toque) Sound.toque();
    if (reduce) return;
    const r = b.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2, t = document.createElement('span');
    t.className = 'toque'; t.style.left = x + 'px'; t.style.top = y + 'px';
    t.innerHTML = '<i></i>' + [0, 1, 2, 3, 4].map(k => `<u style="--a:${k * 72 + Math.random() * 40}deg"></u>`).join('');
    ($('dialog[open]') || fx).append(t); setTimeout(() => t.remove(), 620);
  }, true);

  // Silueta de Medellín: montañas, lucecitas de las laderas y el metrocable
  const ciudad = (() => {
    const W = 1600, H = 260;
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">`;
    s += `<path d="M0 120 Q160 26 280 82L346 67Q439 50 512 84L602 60L680 93L758 83L826 118Q914 111 1000 71L1066 82Q1190 19 1320 77L1390 59L1600 110 V260 H0Z" fill="#2a2160"/>`;
    s += `<path d="M0 165 Q160 110 340 155 T700 145 T1080 135 T1600 155 V260 H0Z" fill="#1f1850"/>`;
    for (let i = 0; i < 125; i++) {
      const x = (i * 193) % W, y = Math.round(158 + 24 * Math.sin(x / 127) + i % 27);
      s += `<path fill="#241948" d="M${x} ${y}h13v40h-13Z"/><path stroke="#ffca78" stroke-width="2" opacity=".8" d="M${x+2} ${y+5}h3m3 0h2m-7 5h2"/>`;
    }
    const cols = ['#ffd27a', '#ffb85c', '#fff1c1', '#ff9fb8'];
    for (let i = 0; i < 320; i++) {
      const x = Math.random() * W, y = 165 + Math.random() * 90;
      s += `<circle class="light" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + Math.random() * 1.4).toFixed(1)}" fill="${cols[i % 4]}" style="animation-delay:${(Math.random() * 3).toFixed(2)}s"/>`;
    }
    s += `<path id="cable" d="M890 210 Q1070 207 1280 83" stroke="#8c86c8" stroke-width="1.4" fill="none"/>`;
    for (let i = 0; i < 4; i++) {
      s += `<g><rect x="-11" y="9" width="22" height="16" rx="5" fill="#f8bb5a"/><path d="M-8 12h7v7h-7zM1 12h7v7H1z" fill="#413262"/><path d="M0 0v9m-6 0H6" stroke="#d5badd" stroke-width="2"/>
        <animateMotion dur="48s" repeatCount="indefinite" begin="-${i * 12}s"><mpath href="#cable"/></animateMotion></g>`;
    }
    s += `<path d="M0 228 Q300 196 620 222 T1250 212 T1600 228 V260 H0Z" fill="#140f33"/>`;
    return s + '</svg>';
  })();

  function trazo(tipo) {
    const rutas = {
      galeria: 'M2 4h20v16H2ZM3 17l6-6 4 4 3-3 6 6M16 8h.5',
      ropa: 'M9 6a3 3 0 1 1 3 3v2L2 17v2h20v-2l-10-6',
      foto: 'M2 7h5l2-3h6l2 3h5v13H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
      dado: 'M3 3h18v18H3ZM8 8h.5M16 8h.5M12 12h.5M8 16h.5M16 16h.5',
      atras: 'M15 4l-8 8 8 8', adelante: 'M9 4l8 8-8 8', abajo: 'M4 9l8 8 8-8', cerrar: 'M6 6l12 12M18 6 6 18', jugar: 'M8 5l11 7-11 7Z',
      libro: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15',
      musica: 'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
      silencio: 'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6'
    };
    return `<svg class="trazo" aria-hidden="true" viewBox="0 0 24 24"><path d="${rutas[tipo]}"/></svg>`;
  }
  // Avisos y preguntas con la misma cara del cuento (en vez de las ventanitas grises del navegador)
  function preguntar(texto, si = 'Entendido', no = '') {
    return new Promise(ok => {
      const d = ventana(texto, 'pregunta'); let r = false;
      d.innerHTML = `<div class="pr-sello">${Arte.sello}</div><p>${esc(texto)}</p><div class="modal-b">${no ? `<button class="btn ghost" data-r="">${esc(no)}</button>` : ''}<button class="btn" data-r="si">${esc(si)}</button></div>`;
      $$('button', d).forEach(b => { b.onclick = () => { r = !!b.dataset.r; d.close(); }; });
      d.addEventListener('close', () => ok(r));
      d.showModal(); $('button', d).focus({ preventScroll: true });
    });
  }
  const decir = texto => preguntar(texto);
  window.Cuento = { preguntar, decir };

  function ventana(nombre, clase) {
    const d = document.createElement('dialog');
    d.className = clase;
    d.setAttribute('aria-label', nombre);
    d.onclose = () => d.remove();
    d.onclick = e => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close();
    };
    document.body.append(d);
    return d;
  }
  $('#indice').onclick = () => {
    const d = ventana('Índice del cuento', 'sumario');
    d.innerHTML = '<h2>Nuestro cuento</h2><button class="redondo cierra" aria-label="Cerrar">' + trazo('cerrar') + '</button><div></div>';
    $('button', d).onclick = () => d.close();
    els.forEach((el, i) => {
      const b = document.createElement('button');
      b.textContent = (i + 1) + '.  ' + (i ? $('h2', el)?.textContent || pages[i].id : 'Portada');
      if (i === cur) b.setAttribute('aria-current', 'page');
      b.onclick = () => { d.close(); go(i); };
      $('div', d).append(b);
    });
    d.showModal();
    $('[aria-current]', d).focus();
  };
  const pista = document.createElement('button');
  pista.id = 'pista';
  pista.className = 'redondo no-print';
  pista.innerHTML = trazo('abajo');
  pista.setAttribute('aria-label', 'Seguir leyendo esta página');
  book.append(pista);
  const lectura = () => $('.page-content', els[cur]);
  function actualizarPista() {
    const c = lectura();
    pista.hidden = !!turning || c.scrollHeight - c.clientHeight - c.scrollTop < 28;
  }
  pista.onclick = () => lectura().scrollBy({ top: lectura().clientHeight * .75, behavior: reduce ? 'instant' : 'smooth' });
  book.addEventListener('scroll', actualizarPista, true);
  const cambios = new ResizeObserver(actualizarPista);
  $$('.page-content, .page-content > *', book).forEach(x => cambios.observe(x));
  let pendiente, ocultar, teclado;
  function avisar(mensaje, tiempo = 1800) {
    clearTimeout(ocultar);
    $('#estado').textContent = mensaje;
    ocultar = setTimeout(() => { $('#estado').textContent = ''; }, tiempo);
  }
  function avisoGuardado() {
    clearTimeout(pendiente);
    pendiente = setTimeout(() => avisar(ENSAYO ? 'Ensayo · sin guardar' : '✓ Guardado'), 750);
  }
  function acomodar() {
    clearTimeout(teclado);
    teclado = setTimeout(() => {
      const t = document.activeElement;
      if (!t.matches('textarea,input:not([type=checkbox])') || !book.contains(t)) return;
      const r = t.getBoundingClientRect(), v = window.visualViewport;
      const y = v?.offsetTop || 0, h = v?.height || innerHeight;
      if (r.bottom > y+h-36 || r.top < y+16) lectura().scrollBy({top:r.top-y-Math.max(20,(h-r.height)/2),behavior:reduce?'instant':'smooth'});
    }, 180);
  }
  book.addEventListener('focusin', acomodar);
  window.visualViewport?.addEventListener('resize', acomodar);
  $('.noche').insertAdjacentHTML('afterbegin', ciudad.replaceAll('cable', 'cableFinal'));
  cielo = Escenas.cieloFinal($('.noche'), () => S.brillo.length);
  Escenas.lacre($('.lacre-mano'), { destino: () => $('.pact'), alSellar: () => $('#sellar').click() });
  // El farolillo de papel también se suelta deslizándolo hacia arriba
  (() => {
    const papel = $('.farol-papel'); let y0 = null;
    papel.addEventListener('pointerdown', e => { if (e.target.tagName !== 'INPUT') y0 = e.clientY; });
    papel.addEventListener('pointermove', e => { if (y0 !== null) papel.style.translate = `0 ${Math.min(0, e.clientY - y0)}px`; });
    const fin = e => {
      if (y0 === null) return;
      const subio = y0 - e.clientY > 50; y0 = null; papel.style.translate = '';
      if (subio && $('#inBrillo').value.trim()) $('[data-jar="brillo"]').click();
    };
    papel.addEventListener('pointerup', fin); papel.addEventListener('pointercancel', fin);
  })();
  const soundBtn = $('#sound');
  const paintSound = () => { soundBtn.innerHTML = trazo(Sound.isOn() ? 'musica' : 'silencio'); soundBtn.setAttribute('aria-label', Sound.isOn() ? 'Silenciar música' : 'Activar música'); };
  paintSound();
  soundBtn.addEventListener('click', e => { e.stopPropagation(); Sound.toggle(); paintSound(); });
  // Safari (iPad) solo deja sonar audio al soltar el dedo (touchend/click), no al apoyarlo
  ['pointerdown', 'touchend', 'click'].forEach(tipo =>
    document.addEventListener(tipo, e => { if (!soundBtn.contains(e.target)) Sound.start(); }, { capture: true, passive: true }));
  document.addEventListener('keydown', () => Sound.start(), { capture: true });

  // ⛶ Pantalla completa (en iPad Safari funciona; en iPhone no existe, así que el botón no aparece)
  const fsBtn = $('#fullscreen'), raiz = document.documentElement;
  const pedirFS = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  const salirFS = document.exitFullscreen || document.webkitExitFullscreen;
  const enFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (pedirFS && !instalada) {
    const paintFS = () => {
      fsBtn.innerHTML = `<svg class="trazo" aria-hidden="true" viewBox="0 0 24 24"><path d="${enFS()
        ? 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' : 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6'}"/></svg>`;
      fsBtn.setAttribute('aria-label', enFS() ? 'Salir de pantalla completa' : 'Pantalla completa');
    };
    fsBtn.hidden = false; paintFS();
    fsBtn.addEventListener('click', e => {
      e.stopPropagation();
      try {
        const p = enFS() ? salirFS.call(document) : pedirFS.call(raiz);
        if (p && p.catch) p.catch(() => {});
      } catch (err) {}
    });
    document.addEventListener('fullscreenchange', paintFS);
    document.addEventListener('webkitfullscreenchange', paintFS);
  }

  $('#prev').innerHTML = trazo('atras'); $('#next').innerHTML = trazo('adelante');
  $('#estrellas').onclick = diario;
  pintarEstrellas();
  renderDreams();
  renderJars();
  Arte.sinEmojis(document.body);
  new MutationObserver(cambios => {
    for (const c of cambios) for (const n of c.addedNodes) {
      if (n.nodeType === 1 && !n.classList.contains('particle')) Arte.sinEmojis(n);
      else if (n.nodeType === 3 && n.parentElement) Arte.sinEmojis(n.parentElement);
    }
  }).observe(document.body, { childList: true, subtree: true });
  go(cur);
  fotosListas.then(() => { if (pages[cur].onShow) pages[cur].onShow(); revisar(true); listas = true; });
})();
