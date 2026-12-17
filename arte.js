// Viñetas de la edición de Kenny y Cata. SVG sin dependencias ni identificadores compartidos.
window.Arte = (() => {
  const tinta='#49354b', oro='#f5bf62', rosa='#e7748c', claro='#fff7df', verde='#91bf9f', azul='#85b4d6', noche='#393461';
  const p=(d,f='none')=>`<path d="${d}" fill="${f}"/>`;
  const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const caja=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const g=(t,s)=>`<g transform="${t}">${s}</g>`;
  const cor=(x,y,k,f=rosa)=>g(`translate(${x} ${y}) scale(${k})`,p('M0 13C-23-1-9-15 0-6C9-15 23-1 0 13Z',f));
  const brilla=p('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',oro);
  const destellos=g('translate(8 10) scale(.82)',brilla)+g('translate(90 49) scale(.72)',brilla);
  const camiseta=f=>p('M-8-15Q0-7 8-15L21-8L15 3L11 1V19H-11V1L-15 3L-21-8Z',f)+cor(3,0,.33,claro);
  const galleta=f=>c(0,0,18,f)+c(-6,0,1,tinta)+c(6,0,1,tinta)+p('M-4 5Q0 10 4 5M-12-7l2-2M6-11l3 1M-11 10l2 1');
  const recuerdos=[
    p('M14 30Q48 11 82 30L76 51Q48 60 20 51Z',verde)+p('M20 30V13m-6 0h12v6H14zM75 30V13m-6 0h12v6H69zM16 37q32-12 64 0',oro)+g('rotate(-14 34 45)',caja(17,39,27,13,2,claro)+p('M24 39v13m4-7h11'))+c(59,43,15,claro)+p('M53 41l6-5 6 5-2 7h-8z',noche)+p('M59 36v-8M53 41l-8-3m20 3 8-3M55 48l-4 6m12-6 4 6'),
    p('M36 24V15H51V24')+caja(16,23,56,33,6,oro)+p('M26 24v31M62 24v31')+cor(42,39,.65)+g('rotate(-18 65 19)',p('M47 16h14L55 5h6l11 11h10q7 3 0 6H72L60 33h-5l6-11H47Z',azul)),
    c(24,48,12,noche)+c(72,48,12,noche)+c(24,48,6,claro)+c(72,48,6,claro)+p('M24 48l13-18 17 18H24M55 17h7l10 31M62 26L49 48',oro)+p('M12 23l27 5q10-13 25-2L52 43H36L23 31Z',claro)+p('M15 23l23 5 7-5M40 33l18-5')+p('M45 35l13-5-7 9H40Z',azul)+c(66,22,4,oro)+cor(32,14,.55),
    g('translate(30 34) rotate(-12)',camiseta(verde))+g('translate(64 34) rotate(12)',camiseta(verde)),
    p('M38 6l10 10 12-10M30 53l-4 7m39-7 4 7')+caja(15,16,66,39,7,oro)+caja(21,21,45,29,5,claro)+c(73,29,3,rosa)+c(73,40,3,verde)+c(34,36,9,'#bd8262')+c(53,36,10,'#f2bc96')+p('M25 35q-3-13 9-10 10-2 9 10l-6-4-5 2zM43 41q-4-17 10-17t10 18l-4-9-6-5-7 6z',tinta)+p('M31 39q3 4 6 0m13 0q3 4 6 0')+c(61,28,3,rosa),
    p('M10 54Q38 42 86 49M68 48l10-8')+p('M33 31l4-10 5 6 5-10 5 9 6-9 3 11',oro)+p('M59 26q10-18 19-3 10 16-13 13Q53 48 38 39C16 28 15 51 24 46Q8 52 15 35Q21 21 59 26Z',verde)+c(70,24,2,tinta)+p('M67 31q6 3 10-1M36 36l-4 8h7m16-8 4 9h6'),
    p('M28 24v13q20 11 40 0V24',azul)+p('M11 21L48 7l37 14-37 14Z',noche)+p('M48 20l29 2v17')+c(77,40,3,oro)+g('rotate(-12 48 50)',caja(25,44,46,12,5,claro)+p('M45 44v12h7V44Z',rosa)),
    p('M37 24V15H59V24')+caja(18,22,60,34,5,'#bd815f')+p('M18 26l5 12h50l5-12',oro)+caja(43,34,10,10,2,claro)+cor(64,46,.38),
    p('M26 10v16q-9-3-10 4t12-1V15l11-4V6Z',rosa)+g('rotate(36 50 34)',p('M43 28l3 28h8l3-28',azul)+c(50,20,13,noche)+p('M38 20h24',claro)+p('M50 57q22 3 20-14'))+g('translate(74 18)',brilla),
    g('translate(32 36) rotate(-12)',galleta('#c78f62')+p('M-15-10q2-11 10-7 5-5 10 0 10-2 10 8',tinta))+g('translate(64 32) rotate(12)',galleta('#f1bd7d')+c(12,-12,5,rosa)+c(12,-12,1,oro)),
    [36,53,70].map((x,i)=>g('translate('+x+' '+(i===1?7:13)+')',p('M-5 9Q-7-1 0 0T5 9Q3 15 8 25Q13 36 6 43H-6Q-13 36-8 25Q-3 15-5 9Z',claro)+p('M-5 13h10v5H-5Z',rosa))).join('')+c(27,44,15,azul)+c(24,39,1,tinta)+c(30,38,1,tinta)+c(28,44,1,tinta),
    caja(16,6,64,53,14,noche)+[oro,rosa,verde].map((f,i)=>g('translate('+(32+i*16)+' '+[26,41,21][i]+')',Array.from({length:8},(_,j)=>g('rotate('+j*45+')','<path stroke="'+f+'" d="M0 5v6"/>')).join('')+c(0,0,3,f))).join(''),
    p('M22 56V30l26-16 26 16v26Z',claro)+p('M15 32L48 8l33 24-4 5-29-20-29 20Z',rosa)+p('M40 56V44a8 8 0 0 1 16 0v12Z',azul)+cor(48,28,.48),
    p('M46 46h4v10l10 3H36l10-3Z',azul)+p('M56 24L66 6l8 4-10 18Z',oro)+c(35,29,11,'#935941')+c(59,29,11,'#bc7950')+c(47,21,12,'#e4ac74')+p('M22 32h52Q69 50 48 49T22 32Z',claro)+p('M32 38h32')+c(46,9,5,rosa),
    g('rotate(-10 48 33)',caja(18,15,60,40,4,claro)+p('M19 53l29-23 29 23M18 17l30 23 30-23', '#ffdecf')+p('M33 34q10-10 15-6 6-4 15 6-14 16-30 0Z',rosa)+p('M35 34q13 3 26 0'))
  ];
  const reinos=[
    g('rotate(-15 35 33)',cor(35,32,1.65))+g('rotate(12 61 32)',cor(61,33,1.54,oro)),
    caja(19,14,58,41,10,'#c08057')+caja(18,31,60,25,3,oro)+p('M28 16v39m39-39v39M19 29h58')+caja(42,28,12,12,2,claro)+c(48,33,2,tinta)+c(75,51,8,oro),
    p('M48 44V24Q21 30 21 9Q45 8 48 24M48 34Q49 13 74 15Q73 36 48 34Z',verde)+p('M31 37h34l-6 20H37Z','#e68d74')+caja(28,36,40,6,3,oro),
    p('M46 34L31 58m15-24 16 24M46 36v20')+g('rotate(-25 48 28)',caja(21,24,32,10,2,oro)+caja(38,20,32,17,2,azul)+caja(65,16,8,24,2,oro))+g('translate(78 11)',brilla),
    p('M25 29L48 11l23 18v27H25Z',claro)+p('M17 30L48 6l31 24-5 6-26-20-26 20Z',rosa)+caja(34,35,13,21,2,verde)+caja(53,34,12,12,1,oro)+p('M59 34v12m-6-6h12')+cor(48,26,.4)
  ];
  const escena = dibujo => `<svg class="vineta" viewBox="0 0 96 66" aria-hidden="true" stroke="${tinta}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="48" cy="59" rx="31" ry="3" fill="#573748" opacity=".09" stroke="none"/>${destellos}${dibujo}</svg>`;
  const sello = `<svg viewBox="0 0 100 100" aria-hidden="true" class="monograma">
    <circle cx="50" cy="50" r="41" fill="none" stroke="#7e1935" stroke-width="3"/>
    <circle cx="50" cy="51" r="39" fill="none" stroke="#ffb398" stroke-width="1.3"/>
    <g fill="#ffe2b5" font-family="Georgia,serif" text-anchor="middle" font-style="italic">
      <text x="33" y="55" font-size="39">K</text><text x="67" y="67" font-size="40">C</text>
      <text x="47" y="67" font-size="20">&amp;</text>
      <path d="M50 26Q37 16 46 15L50 18Q60 11 56 20Z"/>
    </g>
    <path d="M26 68q8 10 23 11m-16-4-1-8m7 10-1-6m-5 2-8-1m16 6-7 2" stroke="#ffcb9c" stroke-width="2" stroke-linecap="round" fill="none"/>
  </svg>`;
  const lineas = {
    tiempo:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 6V2M9 2h6m-3 12 3-4m3-2 2-2',
    girar:'M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6',
    repetir:'M4 9h10a6 6 0 0 1 0 12h-3M9 4 4 9l5 5',
    amor:'M12 21C-6 10 5-2 12 6c7-8 18 4 0 15Z',
    borrar:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    ok:'M4 12l5 5L20 6',
    estrella:'M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z',
    selfie:'M5 2h14v20H5zM10 19h4M9 9a3 3 0 1 1 6 0 3 3 0 1 1-6 0M8 16q4-7 8 0',
    vela:'M8 11h8v10H8zM5 21h14M12 2q-6 7 0 7t0-7Z',
    manos:'M2 11l6-6 4 2 4-2 6 6-8 9-5-1zM12 7l-4 5 3 1 3-3 5 5M7 16l3 3',
    rosa:'M12 22v-9M5 4q11-4 11 5Q10 0 19 4q0 10-7 10T5 4M12 21q-8 0-9-6 7 0 9 6Zm0-3 7-3',
    risa:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M6 10q2-4 4 0m4 0q2-4 4 0M7 14q5 8 10 0Z',
    beso:'M2 12q7-9 10-5 4-4 10 5Q12 25 2 12Zm0 0q10 3 20 0'
  };
  const icono = nombre => `<svg class="trazo" viewBox="0 0 24 24" aria-hidden="true"><path d="${lineas[nombre]}"/></svg>`;
  return { sello, icono, recuerdo:i=>escena(recuerdos[i]), reino:i=>escena(reinos[i]), reto:i=>icono(['selfie','vela','manos','rosa','risa','beso'][i]) };
})();
