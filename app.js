(function () {
  const C = window.STORY_CONFIG;
  const N1 = C.el.name, N2 = C.ella.name;
  const KEY = 'nuestro-cuento-2027';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  // ---------- Estado (se guarda en este navegador) ----------
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
  S.f = S.f || {}; S.dreams = S.dreams || []; S.brillo = S.brillo || []; S.nubes = S.nubes || [];
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  const field = (k, ph = '', rows = 2) => `<textarea class="ink" data-k="${k}" rows="${rows}" placeholder="${esc(ph)}">${esc(S.f[k])}</textarea>`;
  const line = (k, ph = '', type = 'text') => `<input class="ink-input" type="${type}" data-k="${k}" placeholder="${esc(ph)}" value="${esc(S.f[k])}">`;
  const flourish = `<svg class="flourish" viewBox="0 0 180 16"><path d="M2 8 Q45 -2 90 8 T178 8" stroke="#c9973a" fill="none" stroke-width="1.5"/><circle cx="90" cy="8" r="4" fill="#f28fad"/><circle cx="60" cy="5" r="2" fill="#c9973a"/><circle cx="120" cy="11" r="2" fill="#c9973a"/></svg>`;
  const head = (ch, title) => `<p class="chapter">${ch}</p><h2>${title}</h2>${flourish}`;
  const whoTag = (p, dir) => `<span class="who">${Characters.single(p, dir)} ${esc(p.name)}</span>`;

  function fechaBonita() {
    const d = new Date(C.fecha + 'T12:00:00');
    if (isNaN(d)) return C.fecha;
    return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  // ---------- Páginas ----------
  const pages = [
    {
      id: 'portada',
      cls: 'cover',
      html: () => `<div class="cover-inner">
        <p class="chapter" style="margin-top:6px">Un cuento de diciembre · Medellín</p>
        <h1>${esc(C.titulo)}</h1>
        ${flourish}
        ${Characters.couple(C)}
        <p class="narr">Érase una vez, en la ciudad de la eterna primavera, dos corazones que decidieron dejar de soñar por separado… y empezar a soñar en equipo.</p>
        <p class="center"><button class="btn gold" data-go="1">Abrir el libro ✨</button></p></div>`
    },
    {
      id: 'invitacion',
      html: () => `
        ${head('Prólogo', 'Una carta sellada')}
        <div class="envelope${S.f.abierta ? ' open' : ''}" id="envelope" role="button" tabindex="0" aria-label="Abrir la carta">
          <div class="env-back"></div><div class="env-flap"></div><div class="env-front"></div><div class="seal">♥</div>
        </div>
        <p class="hint" id="envhint" ${S.f.abierta ? 'hidden' : ''}>toca el sello…</p>
        <div class="letter${S.f.abierta ? ' show' : ''}" id="letter">
          <div class="letter-paper">
            Querida ${esc(N2)}:<br><br>
            Cuando las montañas de Medellín se visten de luces, quiero invitarte a una reunión muy especial: la más importante del año. Sin jefes, sin correos, sin afanes (y sin revisar el celular… bueno, solo este libro 😄). Solo tú, yo, y el mapa de todo lo que vamos a vivir en 2027.
            <div class="meta">
              📅 <b>${esc(fechaBonita())}</b><br>
              🕰️ <b>${esc(C.hora)}</b><br>
              📍 <b>${esc(C.lugar)}</b>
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
      html: () => {
        const L = C.primerLibro;
        if (!L) return '';
        return `
        ${head('Capítulo 0', 'El primer libro')}
        <p class="narr dropcap">${esc(L.inicio)}</p>
        <p class="center hint" style="font-size:1.2rem">toca cada recuerdo ✨</p>
        <div class="memories">
          ${L.recuerdos.map((r, i) => `
            <button class="memory" style="--d:${i * 0.06}s" aria-label="${esc(r.titulo)}">
              <span class="m-in">
                <span class="m-front"><span class="m-icon">${r.icono}</span><span class="m-title">${esc(r.titulo)}</span></span>
                <span class="m-back">${esc(r.texto)}</span>
              </span>
            </button>`).join('')}
        </div>
        <p class="narr" style="margin-top:22px">${esc(L.final)}</p>
        <p class="narr" style="font-style:normal;font-weight:700">Y ahora, ${esc(N2)}… viene la parte que todavía no está escrita.</p>`;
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
        ].map(([k, q]) => `
          <p class="q">${q}</p>
          <div class="duo">
            <div>${whoTag(C.el, 1)}${field(k + '.el', 'Escribe aquí…')}</div>
            <div>${whoTag(C.ella, -1)}${field(k + '.ella', 'Escribe aquí…')}</div>
          </div>`).join('')}
        <p class="tip">💡 Por turnos: mientras uno escribe, el otro mira el paisaje… sin espiar.</p>`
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
          Mira a ${esc(N1)} 👀<br><small>…tiene algo para ti.</small>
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
        <p class="narr dropcap">Antes de escribir el próximo capítulo, miramos el que termina. Lo que brilló se guarda como estrella; lo que se nubló, como nube… porque hasta las nubes enseñan algo.</p>
        <div class="jars">
          <div class="jar-wrap">
            <h3>⭐ Lo que brilló</h3>
            <div class="jar stars" id="jarBrillo"></div>
            <div class="add"><input class="ink-input" id="inBrillo" placeholder="Algo que salió bonito…" maxlength="80"><button class="btn small gold" data-jar="brillo">+</button></div>
            <ul class="notes" id="notesBrillo"></ul>
          </div>
          <div class="jar-wrap">
            <h3>☁️ Lo que se nubló</h3>
            <div class="jar clouds" id="jarNubes"></div>
            <div class="add"><input class="ink-input" id="inNubes" placeholder="Algo que no salió como queríamos…" maxlength="80"><button class="btn small" data-jar="nubes">+</button></div>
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
        <div class="realms">
          ${REALMS.map((r, i) => `
            <div class="realm">
              <div class="icon">${r[0]}</div>
              <h3>${r[1]}</h3>
              <p>${r[2]}</p>
              <div class="rate" data-rate="${i}">${[1, 2, 3, 4, 5].map(v => `<button data-v="${v}" class="${(S.f['rate.' + i] || 0) >= v ? 'on' : ''}" aria-label="${v} estrellas">⭐</button>`).join('')}</div>
              ${field('reino.' + i, 'Nuestra intención…', 2)}
            </div>`).join('')}
        </div>`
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
        ${C.moto ? `<div class="moto-wrap">${Characters.motoScene(C)}</div>
        <p class="narr">${esc(C.moto.texto)}</p>` : ''}
        <p class="narr dropcap">Los sueños sin fecha se quedan en el libro. Por eso, una aventura por cada estación del año, con día ya marcado en el calendario.</p>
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
        <p class="narr">El mapa de esta noche, ${esc(fechaBonita())}.</p>
        <div class="timeline">
          ${C.velada.map((m, i) => `
            <div class="moment" style="animation-delay:${0.15 * i + 0.3}s">
              <span class="dot">${m.icono}</span>
              <span class="time">${esc(m.hora)}</span>
              <h3>${esc(m.titulo)}</h3>
              <p>${esc(m.texto)}</p>
              ${m.mapa ? `<a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(m.mapa)}" target="_blank" rel="noopener">📍 Ver en el mapa</a>` : ''}
            </div>`).join('')}
        </div>
        <h3 class="center">Para llevar en la mochila del viaje</h3>
        <ul class="checklist">
          ${['Chaqueta y guantes para la burrita (en Las Palmas hace fresquito)', 'El iPad cargado, con este libro abierto', 'Un bolígrafo de verdad, por si acaso', 'Ganas de soñar sin límites'].map((t, i) => `
            <li><label><input type="checkbox" data-k="check.${i}" ${S.f['check.' + i] ? 'checked' : ''}><span>${esc(t)}</span></label></li>`).join('')}
        </ul>`
    },
    {
      id: 'epilogo',
      cls: 'epilogue',
      html: () => `
        ${head('Epílogo', 'Y vivieron…')}
        <div id="pact"></div>
        <div class="wax${S.f.sellado ? ' on' : ''}" id="wax">♥</div>
        <p class="center no-print" style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn" id="sellar">${S.f.sellado ? 'Sellado con amor 💋' : 'Sellar con un beso 💋'}</button>
          <button class="btn gold" id="imprimir">Guardar / imprimir 📜</button>
        </p>
        <p class="fin">…felices para siempre,<br>un año a la vez.</p>
        ${Characters.couple(C)}
        <p class="center no-print" style="margin-top:24px"><button class="btn ghost" id="reset">Empezar un cuento nuevo</button></p>`,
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

  // ---------- Construcción ----------
  const book = $('#book');
  book.innerHTML = pages.map((p, i) => `<section class="page ${p.cls || ''}" data-i="${i}" aria-label="Página ${i + 1}"><div class="page-content">${p.html()}</div><div class="shade"></div></section>`).join('');
  const els = $$('.page', book);
  const dots = $('#dots');
  dots.innerHTML = pages.map((_, i) => `<button aria-label="Ir a la página ${i + 1}" data-go="${i}"></button>`).join('');

  // ---------- Pasar páginas como en un libro de verdad ----------
  let started = false;
  let cur = Math.min(+(localStorage.getItem(KEY + ':p') || 0), pages.length - 1);
  let turning = null;     // giro de hoja en curso
  let suppressClick = false;

  function setPage(i) {
    started = true;
    cur = i;
    els.forEach((el, k) => {
      el.classList.toggle('active', k === i);
      el.classList.toggle('past', k < i);
      el.classList.toggle('future', k > i);
      el.style.transform = ''; el.style.transition = ''; el.style.zIndex = ''; el.style.opacity = '';
      el.style.setProperty('--shade', 0);
    });
    $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === i));
    $('#prev').disabled = i === 0;
    $('#next').disabled = i === pages.length - 1;
    localStorage.setItem(KEY + ':p', i);
    if (pages[i].onShow) pages[i].onShow();
  }

  // Hacia adelante la hoja actual gira sobre el lomo hacia la izquierda;
  // hacia atrás, la hoja anterior vuelve desde la izquierda.
  function beginTurn(target) {
    const dir = target > cur ? 1 : -1;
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
    if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') go(cur + 1);
    if (e.key === 'ArrowLeft') go(cur - 1);
  });

  // Arrastrar con el dedo (o el mouse) desde cualquier parte del libro
  let drag = null;
  book.addEventListener('pointerdown', e => {
    if (turning || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const el = e.target;
    if (/INPUT|TEXTAREA|SELECT/.test(el.tagName) && document.activeElement === el) return;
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
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.k) {
      S.f[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value;
      save();
    } else if (t.dataset.dreamId) {
      const d = S.dreams.find(x => x.id === t.dataset.dreamId);
      if (d) { d[t.dataset.field] = t.value; save(); }
    }
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('button, [data-go], #envelope, .token');
    if (!t) return;

    if (t.classList.contains('memory')) {
      t.classList.toggle('flipped');
      Sound.soft();
      if (t.classList.contains('flipped')) {
        const r = t.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2, ['💕', '✨'], 6);
      }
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
      S.f['rate.' + i] = v; save();
      $$('button', t.parentElement).forEach(b => b.classList.toggle('on', +b.dataset.v <= v));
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
      S.f.sellado = true; save(); Sound.seal();
      $('#wax').classList.add('on');
      t.textContent = 'Sellado con amor 💋';
      sparkle(window.innerWidth / 2, window.innerHeight / 2, ['💋', '💖', '✨', '⭐', '💕', '🎆'], 70);
      return;
    }
    if (t.id === 'imprimir') return window.print();
    if (t.id === 'reset') {
      if (confirm('¿Borrar todo lo escrito en este libro y empezar de nuevo?')) {
        localStorage.removeItem(KEY); localStorage.removeItem(KEY + ':p'); location.reload();
      }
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
    S.f.abierta = true; save(); Sound.chime();
    const r = env.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height / 2, ['💌', '✨', '💗'], 24);
    setTimeout(() => $('#letter').classList.add('show'), 500);
  }

  // ---------- Sueños ----------
  function addDream(t) {
    S.dreams.push({ id: uid(), t, fin: '', mitad: '', paso: '' }); Sound.chime();
    save(); renderDreams(true);
  }
  function renderDreams(openLast) {
    const box = $('#dreams');
    if (!S.dreams.length) { box.innerHTML = `<p class="tip">Aún no hay sueños en el mapa. Escriban el primero o toquen una idea ☝️</p>`; return; }
    box.innerHTML = S.dreams.map((d, i) => `
      <details class="dream" ${openLast && i === S.dreams.length - 1 ? 'open' : ''}>
        <summary><span>✨ ${esc(d.t)}</span><button class="x" data-del-dream="${d.id}" aria-label="Quitar sueño">✕</button></summary>
        <div class="steps">
          <div class="step" data-i="🏁"><label>Diciembre 2027 — lo logramos cuando…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="fin">${esc(d.fin)}</textarea></div>
          <div class="step" data-i="🌗"><label>Junio 2027 — a mitad de camino vamos por…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="mitad">${esc(d.mitad)}</textarea></div>
          <div class="step" data-i="🌱"><label>Enero 2027 — el primer pasito es…</label>
            <textarea class="ink" rows="1" data-dream-id="${d.id}" data-field="paso">${esc(d.paso)}</textarea></div>
        </div>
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
    [['brillo', '#jarBrillo', '#notesBrillo', ['⭐', '🌟', '✨']], ['nubes', '#jarNubes', '#notesNubes', ['☁️', '🌥️', '☁️']]].forEach(([k, jarSel, listSel, icons]) => {
      const jar = $(jarSel);
      jar.innerHTML = S[k].map((t, i) => {
        const x = 12 + ((i * 47) % 130), y = 190 - Math.floor(i / 4) * 28 - ((i * 13) % 14);
        const anim = fresh === k && i === S[k].length - 1 ? '' : 'animation:none;';
        return `<span class="token" title="${esc(t)}" style="left:${x}px;top:${Math.max(24, y)}px;${anim}">${icons[i % 3]}</span>`;
      }).join('');
      $(listSel).innerHTML = S[k].map((t, i) => `<li><span>${esc(t)}</span><button data-del-note="${k}:${i}" aria-label="Quitar">✕</button></li>`).join('');
    });
  }

  // ---------- Epílogo ----------
  function renderPact() {
    const list = arr => {
      const a = arr.filter(x => x && String(x).trim());
      return a.length ? `<ul>${a.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p class="empty">(página por escribir)</p>`;
    };
    const fmt = f => { if (!f) return ''; const d = new Date(f + 'T12:00:00'); return isNaN(d) ? f : d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' }); };
    $('#pact').innerHTML = `
      <div class="pact">
        <p class="narr" style="margin-bottom:6px">Nosotros, <b>${esc(N1)}</b> y <b>${esc(N2)}</b>, en Medellín, el ${esc(fechaBonita())}, prometimos escribir juntos este capítulo:</p>
        <h3>🕯️ El deseo de nuestra velita</h3>${list([S.f.deseo])}
        <h3>✨ Nuestros sueños</h3>${list(S.dreams.map(d => d.t + (d.paso ? ` — primer paso: ${d.paso}` : '')))}
        <h3>👑 Los cinco reinos</h3>${list(REALMS.map((r, i) => S.f['reino.' + i] ? `${r[0]} ${r[1]}: ${S.f['reino.' + i]}` : ''))}
        <h3>📜 Pactos de ${esc(N1)}</h3>${list([1, 2, 3].map(n => S.f[`pacto.el.${n}`]))}
        <h3>📜 Pactos de ${esc(N2)}</h3>${list([1, 2, 3].map(n => S.f[`pacto.ella.${n}`]))}
        <h3>🗓️ Nuestras cuatro aventuras</h3>${list(SEASONS.map((s, i) => S.f[`plan.${i}.que`] ? `${s.icon} ${fmt(S.f[`plan.${i}.fecha`]) || s.months}: ${S.f[`plan.${i}.que`]}` : ''))}
        <h3>⭐ De 2026 nos llevamos</h3>${list(S.brillo)}
      </div>`;
  }

  // ---------- Efectos ----------
  const fx = $('#fx');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sparkle(x, y, icons, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'particle';
      s.textContent = icons[i % icons.length];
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

  // Cielo estrellado con estrellas fugaces
  (function sky() {
    const cv = $('#sky'), ctx = cv.getContext('2d');
    let W, H, stars = [], shoot = null;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      stars = Array.from({ length: Math.round(innerWidth * innerHeight / 5000) }, () => ({
        x: Math.random() * W, y: Math.random() * H * .8, r: (Math.random() * 1.3 + .3) * dpr, p: Math.random() * 6, s: .5 + Math.random() * 1.5
      }));
    }
    resize(); addEventListener('resize', resize);
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        ctx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t / 1000 * s.s + s.p));
        ctx.fillStyle = '#fff6dd';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
      }
      if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .7, y: Math.random() * H * .3, l: 0 };
      if (shoot) {
        shoot.l += 1;
        const len = 120, x = shoot.x + shoot.l * 14, y = shoot.y + shoot.l * 6;
        const g = ctx.createLinearGradient(x, y, x - len, y - len * .43);
        g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.globalAlpha = Math.max(0, 1 - shoot.l / 50);
        ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y - len * .43); ctx.stroke();
        if (shoot.l > 50) shoot = null;
      }
      ctx.globalAlpha = 1;
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  // Silueta de Medellín: montañas, lucecitas de las laderas y el metrocable
  (function city() {
    const W = 1600, H = 260;
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">`;
    s += `<path d="M0 120 Q200 40 380 110 T760 90 T1150 70 T1600 110 V260 H0Z" fill="#2a2160"/>`;
    s += `<path d="M0 165 Q160 110 340 155 T700 145 T1080 135 T1600 155 V260 H0Z" fill="#1f1850"/>`;
    const cols = ['#ffd27a', '#ffb85c', '#fff1c1', '#ff9fb8'];
    for (let i = 0; i < 320; i++) {
      const x = Math.random() * W, y = 165 + Math.random() * 90;
      s += `<circle class="light" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + Math.random() * 1.4).toFixed(1)}" fill="${cols[i % 4]}" style="animation-delay:${(Math.random() * 3).toFixed(2)}s"/>`;
    }
    s += `<path id="cable" d="M930 200 L1500 80" stroke="#8c86c8" stroke-width="1.4" fill="none"/>`;
    for (let i = 0; i < 4; i++) {
      s += `<g><rect x="-7" y="2" width="14" height="10" rx="2" fill="#f5c96a"/><line x1="0" y1="0" x2="0" y2="2" stroke="#8c86c8"/>
        <animateMotion dur="48s" repeatCount="indefinite" begin="-${i * 12}s"><mpath href="#cable"/></animateMotion></g>`;
    }
    s += `<path d="M0 228 Q300 196 620 222 T1250 212 T1600 228 V260 H0Z" fill="#140f33"/>`;
    $('#city').innerHTML = s + '</svg>';
  })();

  const soundBtn = $('#sound');
  const paintSound = () => { soundBtn.textContent = Sound.isOn() ? '🎵' : '🔇'; soundBtn.setAttribute('aria-label', Sound.isOn() ? 'Silenciar música' : 'Activar música'); };
  paintSound();
  soundBtn.addEventListener('click', e => { e.stopPropagation(); Sound.toggle(); paintSound(); });
  document.addEventListener('pointerdown', e => { if (e.target !== soundBtn) Sound.start(); }, { capture: true });
  document.addEventListener('keydown', () => Sound.start(), { capture: true });

  renderDreams();
  renderJars();
  go(cur);
})();
